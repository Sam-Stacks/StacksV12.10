import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Zap,
  Sparkles,
  Settings,
  LogOut,
  Lock,
  Globe,
  GitFork,
  Star,
  Calendar,
  ExternalLink,
  Brain,
  Rocket,
  AlertTriangle,
  BarChart3,
  Code,
  Shield,
  Lightbulb,
  Clock,
  CheckCircle,
  Target,
  Key,
  Info
} from 'lucide-react';
import { GitHubRepo, GitHubUser } from '../types/github';
import { githubService } from '../services/github';
import AIRecommendations from './AIRecommendations';
import SecurityTab from './SecurityTab';
import AcquisitionReadiness from './AcquisitionReadiness';
import AgentTrace from './AgentTrace';
import FollowUpChat from './FollowUpChat';
import { printBrief } from '../lib/printBrief';
import { Share2, Download, Copy, Check } from 'lucide-react';
import type {
  AgentTraceStep,
  AgentFindings,
  AcquisitionReadinessSummary,
  BriefRepoMeta,
} from '@shared/schema';

type AnalysisTabId =
  | 'overview'
  | 'acquisition'
  | 'security'
  | 'recommendations'
  | 'agent'
  | 'chat';

interface RepositoryAnalysisProps {
  repo: GitHubRepo;
  user: GitHubUser;
  getRepoFromCache: (repoFullName: string) => GitHubRepo | null;
  onBack: () => void;
  onLogout: () => void;
}

interface AnalysisData {
  summary: {
    overallScore: number;
    criticalIssues: string[];
    recommendedActions: string[];
  };
  security?: {
    vulnerabilityAlerts: any[];
    codeScanningAlerts: any[];
    dependencyGraph: any;
    securityScore: number;
    criticalIssues: string[];
    recommendations: string[];
  };
  detailedAnalysis: {
    eslint: {
      totalFiles: number;
      totalErrors: number;
      totalWarnings: number;
      fixableIssues: number;
      topRules: Array<{
        rule: string;
        count: number;
        severity: 'error' | 'warning';
        fixable: boolean;
        description: string;
      }>;
      worstFiles: Array<{
        file: string;
        errors: number;
        warnings: number;
        issues: string[];
      }>;
      fixCommand: string;
    };
    duplicateCode: {
      percentage: number;
      totalLines: number;
      duplicatedLines: number;
      blocks: Array<{
        files: string[];
        lines: number;
        similarity: number;
        fragment: string;
        recommendation: string;
      }>;
      worstOffenders: Array<{
        file1: string;
        file2: string;
        duplicatedLines: number;
        percentage: number;
      }>;
    };
    complexity: {
      circularDependencies: string[][];
      orphanedFiles: string[];
      dependencyCount: number;
      recommendations: string[];
    };
    typescript: {
      errors: number;
      warnings: number;
      suggestions: number;
      issues: Array<{
        file: string;
        line: number;
        message: string;
        severity: 'error' | 'warning' | 'suggestion';
        code: number;
      }>;
    };
    technicalDebt: {
      hours: number;
      cost: string;
      breakdown: {
        eslint: number;
        duplicates: number;
        complexity: number;
        typescript: number;
      };
    };
    fileAnalysis: {
      totalFiles: number;
      averageFileSize: number;
      largestFiles: Array<{
        path: string;
        lines: number;
        size: number;
        recommendation: string;
      }>;
    };
  };
  aiInsights: string;
  actionPlan: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  estimatedValue: string;
  generatedAt: string;
}

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({
  repo,
  user,
  getRepoFromCache,
  onBack,
  onLogout
}) => {
  const [analysisData, setAnalysisData] = useState<(AnalysisData & {
    slug?: string;
    briefId?: string;
    shareUrl?: string;
    agent?: AgentFindings | null;
    agentTrace?: AgentTraceStep[];
    acquisitionScore?: number;
    acquisitionReadiness?: AcquisitionReadinessSummary;
    repoMeta?: BriefRepoMeta;
  }) | null>(null);
  const [liveTrace, setLiveTrace] = useState<AgentTraceStep[]>([]);
  const [streamPhase, setStreamPhase] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AnalysisTabId>('overview');
  const [shareCopied, setShareCopied] = useState(false);
  const [githubToken, setGithubToken] = useState('');
  const [openaiKey, setOpenaiKey] = useState(import.meta.env.VITE_OPENAI_API_KEY || '');
  const [showSettings, setShowSettings] = useState(false);

  // Smart analysis using cached repo data AND the stored GitHub token.
  // Runs the legacy /api/analyze for the full code-quality envelope, AND in
  // parallel opens the SSE stream so the agent's trace renders live as it thinks.
  const startAnalysis = async () => {
    setLoading(true);
    setError(null);
    setLiveTrace([]);
    setStreamPhase(null);

    try {
      const storedToken = githubService.getToken();
      const tokenToUse = githubToken || storedToken;

      if (!tokenToUse && repo.private) {
        throw new Error('This private repository requires a GitHub Personal Access Token. Please add your token in the settings above.');
      }

      const requestBody = {
        repoFullName: repo.full_name,
        repoData: repo,
        githubToken: tokenToUse,
        openaiKey: openaiKey || null,
        useCache: true,
      };

      // Kick off the SSE stream concurrently with the main /api/analyze call.
      // We deliberately don't await the stream — it just paints the trace UI
      // in real time. The /api/analyze response is the source of truth for
      // the final analysisData (which includes detailedAnalysis, etc).
      void streamAgentTrace(requestBody);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Analysis failed');
      }

      const result = await response.json();
      setAnalysisData(result);
      // Once the authoritative response lands, prefer its full trace over the streamed one.
      if (Array.isArray(result.agentTrace)) setLiveTrace(result.agentTrace);
    } catch (error) {
      console.error('❌ Analysis failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Analysis failed';
      
      // Enhanced error handling with helpful suggestions
      if (errorMessage.includes('rate limit') || errorMessage.includes('403')) {
        setError('GitHub API rate limit exceeded or access denied. Please provide a GitHub Personal Access Token in the settings above to continue.');
      } else if (errorMessage.includes('authentication') || errorMessage.includes('401')) {
        setError('GitHub authentication failed. Please provide a valid GitHub Personal Access Token with "repo" scope in the settings above.');
      } else if (errorMessage.includes('404') || errorMessage.includes('not found')) {
        if (repo.private) {
          setError('This private repository requires authentication to analyze its files. Please provide a GitHub Personal Access Token with "repo" scope in the settings above. Note: While we can see the repository metadata, we need to fetch the actual file contents for code analysis.');
        } else {
          setError('Repository files could not be accessed. This may be due to API rate limits or the repository being recently made private. Please provide a GitHub Personal Access Token with "repo" scope in the settings above to ensure access.');
        }
      } else if (errorMessage.includes('private repository')) {
        setError('This appears to be a private repository. Please provide a GitHub Personal Access Token with "repo" scope in the settings above.');
      } else if (errorMessage.includes('Failed to fetch repository files')) {
        // Handle the specific error from the backend
        if (repo.private) {
          setError('Unable to fetch files from this private repository. While we can see the repository in your list, analyzing the code requires downloading the actual files. Please provide a GitHub Personal Access Token with "repo" scope in the settings above.');
        } else {
          setError('Unable to fetch repository files for analysis. This is likely due to GitHub API rate limits. Please provide a GitHub Personal Access Token in the settings above to bypass rate limits and access the repository files.');
        }
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  // Consume the SSE stream and append AgentTraceStep events as they arrive.
  // Falls back gracefully on parse errors so the main analyze flow is never blocked.
  const streamAgentTrace = async (body: Record<string, unknown>) => {
    try {
      const res = await fetch('/api/analyze/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok || !res.body) return;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';
        for (const evt of events) {
          if (!evt.trim()) continue;
          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of evt.split('\n')) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          const dataStr = dataLines.join('\n');
          if (!dataStr) continue;
          try {
            const parsed = JSON.parse(dataStr);
            if (eventName === 'trace') {
              setLiveTrace((prev) => [...prev, parsed as AgentTraceStep]);
            } else if (eventName === 'status') {
              setStreamPhase(typeof parsed.phase === 'string' ? parsed.phase : null);
            } else if (eventName === 'done') {
              if (Array.isArray(parsed.agentTrace)) setLiveTrace(parsed.agentTrace);
            }
          } catch {
            // ignore malformed event
          }
        }
      }
    } catch {
      // streaming failures are non-fatal — the main /api/analyze call still produces a trace
    }
  };

  // Save token to the GitHub service when user enters it
  const handleTokenSave = () => {
    if (githubToken.trim()) {
      githubService.setToken(githubToken.trim());
      console.log('🔑 GitHub token saved to service');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getLanguageColor = (language: string) => {
    const colors: Record<string, string> = {
      JavaScript: 'from-yellow-400 to-orange-400',
      TypeScript: 'from-blue-400 to-blue-600',
      Python: 'from-green-400 to-green-600',
      Java: 'from-red-400 to-red-600',
      'C++': 'from-purple-400 to-purple-600',
      C: 'from-gray-400 to-gray-600',
      Go: 'from-cyan-400 to-cyan-600',
      Rust: 'from-orange-400 to-orange-600',
      Ruby: 'from-red-500 to-red-700',
      PHP: 'from-indigo-400 to-indigo-600',
    };
    return colors[language] || 'from-gray-500 to-gray-700';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-green-400 to-green-600';
    if (score >= 60) return 'from-yellow-400 to-orange-400';
    if (score >= 40) return 'from-orange-400 to-red-400';
    return 'from-red-400 to-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />
      
      {/* Header */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300 magnetic"
            >
              <ArrowLeft className="w-5 h-5 text-gray-400" />
            </button>
            
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h1 className="text-lg font-black text-white">{repo.name}</h1>
                <p className="text-xs text-gray-400">Repository Analysis</p>
              </div>
            </div>

            {/* Smart Cache Indicator */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 glass rounded-full">
              <Sparkles className="w-3 h-3 text-green-400" />
              <span className="text-xs text-gray-400 font-medium">
                Smart Cache Active
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <Settings className="w-4 h-4 text-gray-400" />
            </button>
            
            <button
              onClick={onLogout}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <LogOut className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-gray-800/50 p-4"
            >
              <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-2 mb-4">
                  <Key className="w-4 h-4 text-blue-400" />
                  <h3 className="text-sm font-bold text-white">API Configuration</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      GitHub Token (for private repos & higher rate limits)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="password"
                        placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                        value={githubToken}
                        onChange={(e) => setGithubToken(e.target.value)}
                        className="flex-1 px-3 py-2 glass rounded-lg text-white placeholder-gray-400 text-sm"
                      />
                      <button
                        onClick={handleTokenSave}
                        className="px-3 py-2 bg-blue-500 rounded-lg text-white text-sm font-medium hover:bg-blue-600 transition-colors"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      OpenAI API Key (for AI insights)
                    </label>
                    <input
                      type="password"
                      placeholder="sk-xxxxxxxxxxxxxxxxxxxx"
                      value={openaiKey}
                      onChange={(e) => setOpenaiKey(e.target.value)}
                      className="w-full px-3 py-2 glass rounded-lg text-white placeholder-gray-400 text-sm"
                    />
                  </div>
                </div>

                {/* GitHub Token Help */}
                <div className="glass p-3 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-gray-300">
                      <p className="font-medium text-blue-400 mb-1">Why do I need a GitHub token?</p>
                      <p className="text-gray-400 mb-2">While we can show your repositories from cached data, analyzing code requires downloading the actual files from GitHub.</p>
                      <p className="font-medium text-blue-400 mb-1">GitHub Personal Access Token Setup:</p>
                      <ol className="list-decimal list-inside space-y-1 text-gray-400">
                        <li>Go to GitHub Settings → Developer settings → Personal access tokens</li>
                        <li>Generate new token with "repo" scope for private repositories</li>
                        <li>Copy and paste the token above to avoid rate limiting</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {/* Repository Header */}
        <div className="prismatic rounded-3xl p-8 glow-intense mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-6">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${repo.private ? 'from-purple-400 to-pink-400' : 'from-blue-400 to-cyan-400'} flex items-center justify-center glow-neon`}>
                {repo.private ? <Lock className="w-8 h-8 text-white" /> : <Globe className="w-8 h-8 text-white" />}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h1 className="text-3xl font-black text-white">{repo.name}</h1>
                  {repo.fork && <GitFork className="w-5 h-5 text-gray-400" />}
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${repo.private ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                    {repo.private ? 'Private' : 'Public'}
                  </span>
                </div>
                
                {repo.description && (
                  <p className="text-gray-300 text-lg mb-4">{repo.description}</p>
                )}
                
                <div className="flex items-center gap-6 text-sm text-gray-400">
                  {repo.language && (
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                      <span>{repo.language}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4" />
                    <span>{repo.stargazers_count.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <GitFork className="w-4 h-4" />
                    <span>{repo.forks_count.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Updated {formatDate(repo.updated_at)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <a
                href={`https://github.com/${repo.full_name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
              >
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </a>
            </div>
          </div>

          {/* Analysis Action */}
          {!analysisData && !loading && (
            <div className="text-center">
              <button
                onClick={startAnalysis}
                className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button flex items-center gap-3 mx-auto"
              >
                <Brain className="w-6 h-6" />
                <span className="text-lg">Start Smart Analysis</span>
                <Rocket className="w-5 h-5" />
              </button>
              <p className="text-gray-400 text-sm mt-3">
                Using cached repository data for instant analysis
              </p>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="glass-strong rounded-2xl p-12 text-center">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon mx-auto mb-6">
              <Brain className="w-10 h-10 text-white animate-pulse" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Analyzing Repository</h3>
            <p className="text-gray-300 mb-6">
              Running comprehensive code quality analysis using real tools...
            </p>
            {streamPhase && (
              <p className="text-xs text-blue-300 mb-4 font-mono" data-testid="text-stream-phase">
                Agent phase: {streamPhase}
              </p>
            )}
            {liveTrace.length > 0 && (
              <div className="text-left max-h-48 overflow-y-auto glass rounded-xl p-3 mb-4" data-testid="live-trace">
                <div className="text-xs uppercase tracking-wide text-gray-400 mb-2">Live agent trace ({liveTrace.length})</div>
                {liveTrace.slice(-6).map((s, i) => (
                  <div key={i} className="text-xs text-gray-300 mb-1 truncate">
                    <span className="text-blue-400">[{s.type}]</span> {s.content}
                  </div>
                ))}
              </div>
            )}
            <div className="liquid-loader mx-auto" />
            <div className="mt-6 text-sm text-gray-400 space-y-1">
              <p>✅ Using cached repository metadata</p>
              <p>🔧 Running ESLint, JSCPD, TypeScript, and Madge</p>
              <p>🧠 Generating AI insights and recommendations</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="glass-strong rounded-2xl p-8">
            <div className="text-center mb-6">
              <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-white mb-4">Analysis Failed</h3>
              <p className="text-gray-300 mb-6">{error}</p>
            </div>

            {/* Helpful Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => setShowSettings(true)}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button flex items-center gap-2"
              >
                <Key className="w-4 h-4" />
                Configure API Keys
              </button>
              <button
                onClick={startAnalysis}
                className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
              >
                Retry Analysis
              </button>
            </div>

            {/* Additional Help */}
            {(error.includes('rate limit') || error.includes('authentication') || error.includes('private') || error.includes('Failed to fetch repository files') || error.includes('not found')) && (
              <div className="mt-6 glass p-4 rounded-xl">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-gray-300">
                    <p className="font-medium text-blue-400 mb-2">Why is this happening?</p>
                    <p className="text-gray-400 mb-3">
                      We can show your repositories from cached metadata, but to analyze the code quality, 
                      we need to download the actual source files from GitHub. This requires proper authentication.
                    </p>
                    <p className="font-medium text-blue-400 mb-2">Quick Fix:</p>
                    <ol className="list-decimal list-inside space-y-1 text-gray-400">
                      <li>Click "Configure API Keys" above</li>
                      <li>Add your GitHub Personal Access Token</li>
                      <li>Click "Save" to store the token</li>
                      <li>Retry the analysis</li>
                    </ol>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analysis Results */}
        {analysisData && (
          <div className="space-y-8">
            {/* Share + Export bar */}
            {analysisData.slug && (
              <div className="glass-strong rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-start md:items-center justify-between" data-testid="share-bar">
                <div className="flex-1">
                  <div className="text-sm text-gray-400">Public shareable brief</div>
                  <div className="text-white font-mono text-sm" data-testid="text-share-url">
                    {window.location.origin}/r/{repo.full_name}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/r/${repo.full_name}`);
                      setShareCopied(true);
                      setTimeout(() => setShareCopied(false), 2000);
                    }}
                    className="px-4 py-2 glass rounded-lg text-sm text-gray-200 hover:text-white flex items-center gap-2"
                    data-testid="button-copy-share"
                  >
                    {shareCopied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                    {shareCopied ? 'Copied!' : 'Copy link'}
                  </button>
                  <a
                    href={`/r/${repo.full_name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 glass rounded-lg text-sm text-gray-200 hover:text-white flex items-center gap-2"
                    data-testid="link-open-brief"
                  >
                    <Share2 className="w-4 h-4" /> Open
                  </a>
                  <button
                    onClick={() => printBrief({
                      repoFullName: repo.full_name,
                      repoDescription: repo.description || '',
                      acquisitionScore: analysisData.acquisitionScore,
                      overallScore: analysisData.summary?.overallScore,
                      agent: analysisData.agent,
                      acquisitionReadiness: analysisData.acquisitionReadiness,
                    })}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg text-sm text-white font-bold flex items-center gap-2"
                    data-testid="button-export-pdf"
                  >
                    <Download className="w-4 h-4" /> Export PDF
                  </button>
                </div>
              </div>
            )}
            {/* Navigation Tabs */}
            <div className="glass-strong p-2 rounded-2xl">
              <div className="flex gap-2">
                {[
                  { id: 'overview', label: 'Overview', icon: BarChart3 },
                  { id: 'acquisition', label: 'Acquisition Readiness', icon: Target },
                  { id: 'agent', label: 'Agent Trace', icon: Brain },
                  { id: 'security', label: 'Security', icon: Shield },
                  { id: 'recommendations', label: 'AI Recommendations', icon: Lightbulb },
                  { id: 'chat', label: 'Follow-up Chat', icon: Lightbulb }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as AnalysisTabId)}
                    data-testid={`tab-${tab.id}`}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* Overall Score */}
                  <div className="glass-strong rounded-2xl p-8">
                    <div className="text-center mb-8">
                      <div className={`w-32 h-32 rounded-full bg-gradient-to-br ${getScoreColor(analysisData.summary.overallScore)} flex items-center justify-center mx-auto mb-4 glow-neon`}>
                        <div className="text-center">
                          <div className="text-3xl font-black text-white">{analysisData.summary.overallScore}</div>
                          <div className="text-xs text-white/80">/ 100</div>
                        </div>
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-2">
                        {getScoreLabel(analysisData.summary.overallScore)} Quality
                      </h3>
                      <p className="text-gray-300">Overall code quality assessment</p>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="glass p-4 rounded-xl text-center">
                        <Code className="w-6 h-6 text-blue-400 mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">{analysisData.detailedAnalysis.fileAnalysis.totalFiles}</div>
                        <div className="text-gray-400 text-sm">Files Analyzed</div>
                      </div>
                      <div className="glass p-4 rounded-xl text-center">
                        <AlertTriangle className="w-6 h-6 text-red-400 mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">{analysisData.detailedAnalysis.eslint.totalErrors}</div>
                        <div className="text-gray-400 text-sm">Critical Issues</div>
                      </div>
                      <div className="glass p-4 rounded-xl text-center">
                        <Clock className="w-6 h-6 text-yellow-400 mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">{analysisData.detailedAnalysis.technicalDebt.hours}h</div>
                        <div className="text-gray-400 text-sm">Technical Debt</div>
                      </div>
                      <div className="glass p-4 rounded-xl text-center">
                        <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-2" />
                        <div className="text-lg font-bold text-white">{analysisData.detailedAnalysis.eslint.fixableIssues}</div>
                        <div className="text-gray-400 text-sm">Auto-fixable</div>
                      </div>
                    </div>
                  </div>

                  {/* Critical Issues */}
                  {analysisData.summary.criticalIssues.length > 0 && (
                    <div className="glass-strong rounded-2xl p-6">
                      <div className="flex items-center gap-3 mb-6">
                        <AlertTriangle className="w-6 h-6 text-red-400" />
                        <h3 className="text-xl font-bold text-white">Critical Issues</h3>
                      </div>
                      <div className="space-y-3">
                        {analysisData.summary.criticalIssues.map((issue, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 glass rounded-lg">
                            <div className="w-2 h-2 rounded-full bg-red-400 mt-2 flex-shrink-0" />
                            <p className="text-gray-300">{issue}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommended Actions */}
                  <div className="glass-strong rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <Target className="w-6 h-6 text-blue-400" />
                      <h3 className="text-xl font-bold text-white">Recommended Actions</h3>
                    </div>
                    <div className="space-y-3">
                      {analysisData.summary.recommendedActions.map((action, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-lg">
                          <div className="w-2 h-2 rounded-full bg-blue-400 mt-2 flex-shrink-0" />
                          <p className="text-gray-300">{action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'security' && (
                <motion.div
                  key="security"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <SecurityTab 
                    securityData={analysisData.security}
                    repository={repo}
                  />
                </motion.div>
              )}

              {activeTab === 'recommendations' && (
                <motion.div
                  key="recommendations"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <AIRecommendations 
                    analysisData={{
                      ...analysisData.detailedAnalysis,
                      overallScore: analysisData.summary.overallScore,
                      duplicates: analysisData.detailedAnalysis.duplicateCode,
                      recommendations: {
                        immediate: analysisData.summary.recommendedActions.slice(0, 2),
                        shortTerm: analysisData.summary.recommendedActions.slice(2, 4),
                        longTerm: analysisData.summary.recommendedActions.slice(4)
                      },
                      commands: {
                        eslintFix: analysisData.detailedAnalysis.eslint.fixCommand,
                        duplicateRefactor: ["Review and refactor duplicate code blocks"],
                        complexityFix: ["Break down complex functions", "Extract reusable components"],
                        typescriptFix: ["Fix TypeScript errors", "Add proper type annotations"]
                      }
                    }}
                    repoName={repo.name}
                    repoDescription={repo.description}
                    openaiKey={openaiKey}
                  />
                </motion.div>
              )}

              {activeTab === 'acquisition' && (
                <motion.div
                  key="acquisition"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <AcquisitionReadiness
                    acquisitionReadiness={analysisData.acquisitionReadiness}
                    agent={analysisData.agent}
                  />
                </motion.div>
              )}

              {activeTab === 'agent' && (
                <motion.div
                  key="agent"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {/* Prefer the live-streamed trace so users see thinking in real time. */}
                  <AgentTrace trace={liveTrace.length ? liveTrace : (analysisData.agentTrace || [])} />
                </motion.div>
              )}

              {activeTab === 'chat' && (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  {analysisData.briefId ? (
                    <FollowUpChat briefId={analysisData.briefId} openaiKey={openaiKey} />
                  ) : (
                    <div className="glass-strong rounded-2xl p-8 text-center text-gray-400">
                      Chat will be available once the brief finishes saving.
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepositoryAnalysis;