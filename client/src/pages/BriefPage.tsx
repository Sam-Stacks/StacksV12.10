import React, { useEffect, useState } from 'react';
import { useRoute, Link } from 'wouter';
import { Zap, ExternalLink, Download, ArrowLeft, Loader2, Image as ImageIcon, Copy, Check } from 'lucide-react';
import AcquisitionReadiness from '../components/AcquisitionReadiness';
import AgentTrace from '../components/AgentTrace';
import FollowUpChat from '../components/FollowUpChat';
import { printBrief } from '../lib/printBrief';
import type { BriefPayload, AgentTraceStep } from '@shared/schema';

interface BriefApiResponse {
  id: string;
  slug: string;
  brief: BriefPayload;
  agentTrace: AgentTraceStep[];
  repoDescription?: string | null;
}

const BriefPage: React.FC = () => {
  const [match, params] = useRoute('/r/:owner/:repo');
  const [briefId, setBriefId] = useState<string | null>(null);
  const [brief, setBrief] = useState<BriefPayload | null>(null);
  const [trace, setTrace] = useState<AgentTraceStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareImageCopied, setShareImageCopied] = useState(false);

  const owner = params?.owner;
  const repo = params?.repo;
  const ownerRepo = owner && repo ? `${owner}/${repo}` : null;
  // Path served by GET /og/r/:owner/:repo.png (see server/ogImage.ts).
  // Built lazily so the URL is empty until the route params resolve.
  const shareImagePath = owner && repo ? `/og/r/${owner}/${repo}.png` : null;
  const shareImageAbsoluteUrl =
    shareImagePath && typeof window !== 'undefined'
      ? `${window.location.origin}${shareImagePath}`
      : shareImagePath || '';

  useEffect(() => {
    if (!ownerRepo) return;
    setLoading(true);
    fetch(`/api/briefs/${ownerRepo}`)
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.json()).message || 'Brief not found');
        return r.json() as Promise<BriefApiResponse>;
      })
      .then((data) => {
        setBrief(data.brief);
        setBriefId(data.id);
        setTrace(Array.isArray(data.agentTrace) ? data.agentTrace : []);
        // The server-side middleware already injected per-brief title/og tags;
        // this is just a client-side belt-and-suspenders update.
        document.title = `${ownerRepo} — STACKS Acquisition Brief`;
        const desc = data.brief?.agent?.executive_summary || data.repoDescription || '';
        const metaEl = document.querySelector('meta[name="description"]');
        if (metaEl && desc) metaEl.setAttribute('content', String(desc).slice(0, 200));
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Failed to load brief'))
      .finally(() => setLoading(false));
  }, [ownerRepo]);

  if (!match) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center cyber-grid">
        <div className="animated-bg" />
        <div className="text-center relative z-10">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-300">Loading brief for {ownerRepo}…</p>
        </div>
      </div>
    );
  }

  if (error || !brief) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center cyber-grid">
        <div className="animated-bg" />
        <div className="text-center max-w-lg relative z-10 p-8 glass-strong rounded-2xl">
          <h1 className="text-2xl font-bold text-white mb-3">No brief yet</h1>
          <p className="text-gray-400 mb-6">
            {error || `No public brief exists for ${ownerRepo}. The owner can generate one by analyzing it inside STACKS.`}
          </p>
          <Link
            href="/"
            data-testid="link-home"
            className="inline-flex items-center gap-2 px-5 py-3 bg-blue-500 rounded-xl text-white font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> Back to STACKS
          </Link>
        </div>
      </div>
    );
  }

  const meta = brief.repoMeta;

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />

      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-16 px-6 max-w-6xl mx-auto">
          <Link href="/" className="flex items-center gap-3" data-testid="link-stacks-home">
            <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
              <Zap className="w-5 h-5 text-blue-400" />
            </div>
            <h1 className="text-xl font-black text-white">STACKS</h1>
            <span className="hidden md:inline text-xs text-gray-400 ml-2">Public brief</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => printBrief({
                repoFullName: brief.repoMeta?.fullName || ownerRepo || '',
                repoDescription: brief.repoMeta?.description || '',
                acquisitionScore: brief.acquisitionScore,
                overallScore: brief.summary?.overallScore,
                agent: brief.agent,
                acquisitionReadiness: brief.acquisitionReadiness,
              })}
              className="px-3 py-2 glass rounded-lg text-sm text-gray-300 hover:text-white flex items-center gap-2"
              data-testid="button-export-pdf"
            >
              <Download className="w-4 h-4" /> Export PDF
            </button>
            <a
              href={meta.htmlUrl || `https://github.com/${ownerRepo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 glass rounded-lg text-sm text-gray-300 hover:text-white flex items-center gap-2"
              data-testid="link-github"
            >
              <ExternalLink className="w-4 h-4" /> GitHub
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-8 relative z-10 space-y-8">
        <div className="prismatic rounded-3xl p-8 glow-intense">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-2" data-testid="text-repo-name">
            {brief.repoMeta?.fullName || ownerRepo}
          </h1>
          <p className="text-gray-300 text-lg mb-4" data-testid="text-repo-description">
            {meta?.description || 'AI-generated acquisition-readiness brief.'}
          </p>
          {brief.agent?.executive_summary && (
            <div className="glass p-4 rounded-xl">
              <div className="text-xs uppercase tracking-wide text-gray-400 mb-1">Executive summary</div>
              <p className="text-white" data-testid="text-executive-summary">
                {brief.agent.executive_summary}
              </p>
            </div>
          )}
        </div>

        {shareImagePath && (
          <div className="glass-strong rounded-2xl p-5 md:p-6" data-testid="share-image-card">
            <div className="flex items-center gap-2 mb-4">
              <ImageIcon className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-bold tracking-wide text-white uppercase">Share image</h2>
              <span className="text-xs text-gray-400 font-normal normal-case">
                — drop into posts, decks, or emails
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr] gap-5 items-center">
              <div className="rounded-xl overflow-hidden border border-gray-800/70 bg-black/40">
                <img
                  src={shareImagePath}
                  alt={`${brief.repoMeta?.fullName || ownerRepo} — STACKS acquisition share card`}
                  width={1200}
                  height={630}
                  loading="lazy"
                  className="w-full h-auto block"
                  data-testid="img-share-card"
                />
              </div>
              <div className="space-y-3">
                <p className="text-sm text-gray-300">
                  A 1200×630 preview card auto-generated from this brief. Same artwork
                  used by Twitter, Slack, and LinkedIn unfurls.
                </p>
                <div className="text-xs text-gray-500 font-mono break-all" data-testid="text-share-image-url">
                  {shareImageAbsoluteUrl}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={shareImagePath}
                    download={`stacks-${(ownerRepo || 'repo').replace('/', '-')}-share.png`}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-sm text-white font-bold flex items-center gap-2"
                    data-testid="link-download-share-image"
                  >
                    <Download className="w-4 h-4" /> Download PNG
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      // Clipboard API can fail in non-secure contexts or when
                      // permissions are denied; only show the success flash when
                      // the write actually resolves.
                      try {
                        await navigator.clipboard.writeText(shareImageAbsoluteUrl);
                        setShareImageCopied(true);
                        setTimeout(() => setShareImageCopied(false), 2000);
                      } catch (e) {
                        console.warn('[BriefPage] clipboard write failed:', e);
                      }
                    }}
                    className="px-4 py-2 glass rounded-lg text-sm text-gray-200 hover:text-white flex items-center gap-2"
                    data-testid="button-copy-share-image"
                  >
                    {shareImageCopied
                      ? <Check className="w-4 h-4 text-green-400" />
                      : <Copy className="w-4 h-4" />}
                    {shareImageCopied ? 'Copied!' : 'Copy image link'}
                  </button>
                  <a
                    href={shareImagePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 glass rounded-lg text-sm text-gray-200 hover:text-white flex items-center gap-2"
                    data-testid="link-open-share-image"
                  >
                    <ExternalLink className="w-4 h-4" /> Open
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        <AcquisitionReadiness
          acquisitionReadiness={brief.acquisitionReadiness}
          agent={brief.agent}
        />

        <AgentTrace trace={trace} />

        {briefId && <FollowUpChat briefId={briefId} />}
      </div>
    </div>
  );
};

export default BriefPage;
