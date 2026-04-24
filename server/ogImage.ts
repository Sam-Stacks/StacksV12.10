import type { Request, Response } from "express";
import { Resvg } from "@resvg/resvg-js";
import { storage } from "./storage";
import type { BriefPayload } from "@shared/schema";

const WIDTH = 1200;
const HEIGHT = 630;

// Hot in-process cache to avoid hitting the database on every unfurl from
// the same instance. The DURABLE store is the public_briefs.og_image_png
// column, which survives restarts and is shared across instances. This map
// is just a small LRU on top.
const HOT_CACHE_TTL_MS = 10 * 60 * 1000;
const HOT_CACHE_MAX_ENTRIES = 256;

interface HotCacheEntry {
  png: Buffer;
  expires: number;
}
const hotCache = new Map<string, HotCacheEntry>();

function hotCacheGet(key: string, now: number): Buffer | null {
  const entry = hotCache.get(key);
  if (!entry) return null;
  if (entry.expires <= now) {
    hotCache.delete(key);
    return null;
  }
  hotCache.delete(key);
  hotCache.set(key, entry);
  return entry.png;
}

function hotCacheSet(key: string, png: Buffer, now: number): void {
  hotCache.set(key, { png, expires: now + HOT_CACHE_TTL_MS });
  while (hotCache.size > HOT_CACHE_MAX_ENTRIES) {
    const oldest = hotCache.keys().next().value;
    if (oldest === undefined) break;
    hotCache.delete(oldest);
  }
}

function makeBriefSlug(repoFullName: string): string {
  return repoFullName.toLowerCase().replace(/[^a-z0-9/-]/g, "").replace(/\//g, "-");
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncate(s: string, max: number): string {
  if (s.length <= max) return s;
  return s.slice(0, Math.max(0, max - 1)).trimEnd() + "…";
}

function scoreColor(score: number): string {
  if (score >= 80) return "#22c55e";
  if (score >= 60) return "#84cc16";
  if (score >= 40) return "#eab308";
  if (score >= 20) return "#f97316";
  return "#ef4444";
}

function buildSvg(repoFullName: string, score: number, license: string | null, summary: string): string {
  const safeName = escapeXml(truncate(repoFullName, 42));
  const safeLicense = escapeXml(license ? truncate(license, 32) : "No license");
  const safeSummary = escapeXml(truncate(summary, 180));
  const ring = scoreColor(score);
  const scoreStr = String(Math.max(0, Math.min(100, Math.round(score))));

  const cx = 980;
  const cy = 315;
  const r = 130;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  const words = safeSummary.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > 52) {
      if (line) lines.push(line);
      line = w;
      if (lines.length === 2) break;
    } else {
      line = (line + " " + w).trim();
    }
  }
  if (line && lines.length < 3) lines.push(line);
  if (lines.length === 0) lines.push("");

  const summaryTspans = lines
    .map((l, i) => `<tspan x="80" dy="${i === 0 ? 0 : 44}">${l}</tspan>`)
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1120"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <rect x="0" y="0" width="${WIDTH}" height="6" fill="${ring}"/>

  <text x="80" y="110" font-family="Helvetica, Arial, sans-serif" font-size="28" font-weight="700" fill="#94a3b8" letter-spacing="6">STACKS · ACQUISITION READINESS</text>

  <text x="80" y="200" font-family="Helvetica, Arial, sans-serif" font-size="64" font-weight="800" fill="#f8fafc">${safeName}</text>

  <text x="80" y="270" font-family="Helvetica, Arial, sans-serif" font-size="26" font-weight="500" fill="#cbd5e1">License: ${safeLicense}</text>

  <text x="80" y="370" font-family="Helvetica, Arial, sans-serif" font-size="30" font-weight="400" fill="#e2e8f0">${summaryTspans}</text>

  <text x="80" y="570" font-family="Helvetica, Arial, sans-serif" font-size="24" font-weight="600" fill="#64748b">github.com/${safeName}</text>

  <g transform="translate(0,0)">
    <circle cx="${cx}" cy="${cy}" r="${r}" stroke="#1f2937" stroke-width="22" fill="none"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" stroke="${ring}" stroke-width="22" fill="none"
      stroke-dasharray="${dash} ${circ}" stroke-linecap="round"
      transform="rotate(-90 ${cx} ${cy})"/>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="96" font-weight="800" fill="#f8fafc">${scoreStr}</text>
    <text x="${cx}" y="${cy + 70}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="22" font-weight="600" fill="#94a3b8">/ 100</text>
  </g>
</svg>`;
}

function renderPng(svg: string): Buffer {
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: WIDTH },
    font: { loadSystemFonts: true },
  });
  return resvg.render().asPng();
}

function sendPng(res: Response, png: Buffer): void {
  res.setHeader("Content-Type", "image/png");
  // The /og/r/:owner/:repo.png URL is mutable: re-analyzing a repo inserts a
  // new brief row (and a fresh PNG) under the same slug. Use a short TTL so
  // browsers/CDNs/crawlers pick up the new preview soon after regeneration,
  // while stale-while-revalidate keeps repeat hits cheap. NEVER mark the
  // response immutable here.
  res.setHeader(
    "Cache-Control",
    "public, max-age=300, s-maxage=300, stale-while-revalidate=3600",
  );
  res.send(png);
}

// Drop the in-process hot cache entry for a slug. Called immediately after a
// new brief row is persisted so the next unfurl re-renders against the new
// brief instead of returning the previous run's PNG from memory.
export function invalidateOgImageCache(slug: string): void {
  hotCache.delete(slug);
}

export async function ogImageHandler(req: Request, res: Response): Promise<void> {
  const { owner, repo } = req.params as { owner: string; repo: string };
  const repoFullName = `${owner}/${repo}`;
  const slug = makeBriefSlug(repoFullName);
  const now = Date.now();

  // 1) Hot in-process cache (fastest path).
  const hot = hotCacheGet(slug, now);
  if (hot) {
    sendPng(res, hot);
    return;
  }

  // 2) Look up the latest brief for this slug. The PNG, if previously
  //    rendered, lives in the og_image_png column of that row.
  let brief: Awaited<ReturnType<typeof storage.getPublicBriefBySlug>>;
  try {
    brief = await storage.getPublicBriefBySlug(slug);
  } catch (e) {
    console.error("[ogImage] failed to look up brief:", e);
    res.status(500).end();
    return;
  }
  if (!brief) {
    res.status(404).end();
    return;
  }

  // 3) Persisted PNG hit — serve straight from the database.
  if (brief.ogImagePng && Buffer.isBuffer(brief.ogImagePng) && brief.ogImagePng.length > 0) {
    hotCacheSet(slug, brief.ogImagePng, now);
    sendPng(res, brief.ogImagePng);
    return;
  }

  // 4) Cache miss — render now, persist for next time, then serve.
  const payload = brief.brief as BriefPayload;
  const score = payload.acquisitionScore ?? 0;
  const license = payload.repoMeta?.license ?? payload.acquisitionReadiness?.license ?? null;
  const summary =
    payload.agent?.executive_summary ||
    payload.repoMeta?.description ||
    `Acquisition readiness brief for ${repoFullName}.`;

  let png: Buffer;
  try {
    const svg = buildSvg(repoFullName, score, license, summary);
    png = renderPng(svg);
  } catch (e) {
    console.error("[ogImage] failed to render PNG:", e);
    res.status(500).end();
    return;
  }

  // Best-effort persistence: a write failure should never block the unfurl.
  storage
    .setPublicBriefOgImage(brief.id, png)
    .catch((e) => console.error("[ogImage] failed to persist PNG:", e));

  hotCacheSet(slug, png, now);
  sendPng(res, png);
}
