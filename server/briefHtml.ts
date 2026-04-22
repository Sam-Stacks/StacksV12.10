import type { Request, Response, NextFunction, RequestHandler } from "express";
import { storage } from "./storage";
import type { BriefPayload, AgentFindings } from "@shared/schema";

function makeBriefSlug(repoFullName: string): string {
  return repoFullName.toLowerCase().replace(/[^a-z0-9/-]/g, "").replace(/\//g, "-");
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildNoscriptBody(repoFullName: string, payload: BriefPayload): string {
  const agent: AgentFindings | null = payload.agent ?? null;
  const summary = agent?.executive_summary ||
    payload.summary?.criticalIssues?.join(" ") ||
    `Acquisition readiness brief for ${repoFullName}.`;
  const strengths = agent?.strengths ?? [];
  const risks = agent?.risks ?? payload.summary?.criticalIssues ?? [];
  const score = payload.acquisitionScore ?? 0;

  return `
<noscript>
  <article>
    <h1>${escapeHtml(repoFullName)} — Acquisition Readiness Brief</h1>
    <p><strong>Acquisition Readiness Score:</strong> ${score}/100</p>
    <h2>Executive summary</h2>
    <p>${escapeHtml(summary)}</p>
    ${strengths.length ? `<h2>Strengths</h2><ul>${strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>` : ""}
    ${risks.length ? `<h2>Risks</h2><ul>${risks.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>` : ""}
    <p><a href="https://github.com/${escapeHtml(repoFullName)}">View ${escapeHtml(repoFullName)} on GitHub</a></p>
  </article>
</noscript>`;
}

function injectMeta(html: string, repoFullName: string, payload: BriefPayload, url: string): string {
  const agent = payload.agent;
  const score = payload.acquisitionScore ?? 0;
  const desc = (agent?.executive_summary || payload.repoMeta?.description || `Acquisition readiness brief for ${repoFullName}.`)
    .slice(0, 240);
  const title = `${repoFullName} — Acquisition Readiness ${score}/100 | STACKS`;
  const escTitle = escapeHtml(title);
  const escDesc = escapeHtml(desc);
  const escUrl = escapeHtml(url);
  // Build absolute URL to the OG image endpoint based on the request URL.
  const origin = url.replace(/\/r\/.*$/, "");
  const [owner, repo] = repoFullName.split("/");
  const escImage = escapeHtml(`${origin}/og/r/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}.png`);

  // Replace the existing <title> if present, else inject one.
  let out = html.replace(/<title>[^<]*<\/title>/i, `<title>${escTitle}</title>`);
  if (!/<title>/i.test(out)) {
    out = out.replace(/<head>/i, `<head>\n    <title>${escTitle}</title>`);
  }

  // Strip any existing description / og / twitter meta we manage.
  out = out.replace(/\s*<meta\s+(?:name|property)=["'](?:description|og:[^"']+|twitter:[^"']+)["'][^>]*>/gi, "");

  const metaBlock = `
    <meta name="description" content="${escDesc}" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escTitle}" />
    <meta property="og:description" content="${escDesc}" />
    <meta property="og:url" content="${escUrl}" />
    <meta property="og:image" content="${escImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:alt" content="${escTitle}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escTitle}" />
    <meta name="twitter:description" content="${escDesc}" />
    <meta name="twitter:image" content="${escImage}" />`;

  out = out.replace(/<\/head>/i, `${metaBlock}\n  </head>`);

  // Inject a <noscript> body fallback so crawlers without JS see real content.
  const noscript = buildNoscriptBody(repoFullName, payload);
  out = out.replace(/<div id="root">/i, `<div id="root">${noscript}`);

  return out;
}

const BRIEF_PATH_RE = /^\/r\/([^/]+)\/([^/?#]+)\/?$/;

export function briefHtmlMiddleware(): RequestHandler {
  return async function (req: Request, res: Response, next: NextFunction) {
    if (req.method !== "GET") return next();
    const match = req.path.match(BRIEF_PATH_RE);
    if (!match) return next();

    const accept = (req.headers.accept || "").toString();
    if (accept && !accept.includes("text/html") && !accept.includes("*/*")) return next();

    const [, owner, repo] = match;
    const repoFullName = `${owner}/${repo}`;
    const slug = makeBriefSlug(repoFullName);

    let brief: Awaited<ReturnType<typeof storage.getPublicBriefBySlug>>;
    try {
      brief = await storage.getPublicBriefBySlug(slug);
    } catch (e) {
      console.error("[briefHtml] failed to look up brief:", e);
      return next();
    }
    if (!brief) return next();

    // Intercept the HTML response from the downstream handler (vite or static)
    // and inject our meta + noscript block.
    const originalEnd = res.end.bind(res);
    const originalWrite = res.write.bind(res);
    const chunks: Buffer[] = [];
    let intercepted = false;

    function shouldIntercept(): boolean {
      const ct = (res.getHeader("content-type") || "").toString();
      return ct.includes("text/html");
    }

    res.write = function (chunk: unknown, ...rest: unknown[]): boolean {
      if (shouldIntercept()) {
        intercepted = true;
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        return true;
      }
      return (originalWrite as (chunk: unknown, ...rest: unknown[]) => boolean)(chunk, ...rest);
    } as typeof res.write;

    res.end = function (chunk?: unknown, ...rest: unknown[]): Response {
      if (shouldIntercept()) {
        intercepted = true;
        if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        const html = Buffer.concat(chunks).toString("utf8");
        const url = `${req.protocol}://${req.get("host")}${req.originalUrl}`;
        const enriched = injectMeta(html, repoFullName, brief!.brief as BriefPayload, url);
        res.setHeader("Content-Length", Buffer.byteLength(enriched));
        return originalEnd(enriched);
      }
      if (intercepted) {
        // Mid-stream content-type changed; flush what we buffered.
        const html = Buffer.concat(chunks).toString("utf8");
        originalWrite(html);
      }
      return (originalEnd as (chunk?: unknown, ...rest: unknown[]) => Response)(chunk, ...rest);
    } as typeof res.end;

    next();
  };
}
