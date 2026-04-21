import React, { useEffect, useState } from 'react';
import { useRoute, Link } from 'wouter';
import { Zap, ExternalLink, Download, ArrowLeft, Loader2 } from 'lucide-react';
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

  const owner = params?.owner;
  const repo = params?.repo;
  const ownerRepo = owner && repo ? `${owner}/${repo}` : null;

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
