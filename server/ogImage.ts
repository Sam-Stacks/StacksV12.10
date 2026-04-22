import type { Request, Response } from "express";
import { Resvg } from "@resvg/resvg-js";
import { storage } from "./storage";
import type { BriefPayload } from "@shared/schema";

const WIDTH = 1200;
const HEIGHT = 630;
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 256;

interface CacheEntry {
  png: Buffer;
  expires: number;
}
// Insertion-ordered Map used as a small LRU: on hit we re-insert to refresh
// recency, and on insert we evict the oldest entry once we exceed the cap.
const cache = new Map<string, CacheEntry>();

function cacheGet(slug: string, now: number): Buffer | null {
  const entry = cache.get(slug);
  if (!entry) return null;
  if (entry.expires <= now) {
    cache.delete(slug);
    return null;
  }
  cache.delete(slug);
  cache.set(slug, entry);
  return entry.png;
}

function cacheSet(slug: string, png: Buffer, now: number): void {
  cache.set(slug, { png, expires: now + CACHE_TTL_MS });
  while (cache.size > CACHE_MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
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

  // Word-wrap the summary into up to 3 lines of ~52 chars each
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

export async function ogImageHandler(req: Request, res: Response): Promise<void> {
  const { owner, repo } = req.params as { owner: string; repo: string };
  const repoFullName = `${owner}/${repo}`;
  const slug = makeBriefSlug(repoFullName);

  const now = Date.now();
  const cachedPng = cacheGet(slug, now);
  if (cachedPng) {
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=600, s-maxage=600");
    res.send(cachedPng);
    return;
  }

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

  cache.set(slug, { png, expires: now + CACHE_TTL_MS });
  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "public, max-age=600, s-maxage=600");
  res.send(png);
}
