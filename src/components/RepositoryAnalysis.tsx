import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft,
  Star,
  GitFork,
  Eye,
  Calendar,
  Code,
  FileText,
  GitBranch,
  Clock3,
  Hash,
  Users,
  Activity,
  TrendingUp,
  BarChart3,
  PieChart,
  Settings,
  LogOut,
  Zap,
  ExternalLink,
  Download,
  AlertCircle,
  CheckCircle,
  Info,
  Lightbulb,
  Target,
  Rocket,
  Brain,
  Shield,
  Database,
  Globe,
  Terminal,
  Layers,
  Network,
  Gauge,
  Key,
  Trash2,
  ArrowUp,
  ArrowDown,
  Minus,
  Sparkles,
  Cpu,
  Award,
  AlertTriangle,
  XCircle,
  Plus,
  RefreshCw,
  Building
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
import { githubService } from '../services/github';
import { aiAnalysisService } from '../services/aiAnalysis';

interface RepositoryAnalysisProps {
  repo: GitHubRepo;
  user: GitHubUser;
  onBack: () => void;
  onLogout: () => void;
}

interface RepoAnalysis {
  commits: any[];
  contributors: any[];
  languages: any;
  codeFrequency: any[];
  issues: any[];
  pullRequests: any[];
  branches: any[];
  releases: any[];
}

interface MVPAnalysis {
  inferredPurpose: string;
  currentState: string;
  completionLevel: number;
  workingFeatures: string[];
  missingFeatures: string[];
  shouldRemove: string[];
  nextPriority: string;
  technicalDebt: string[];
  architectureScore: number;
  recommendations: string[];
}

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ 
  repo, 
  user, 
  onBack, 
  onLogout 
}) => {
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  const [mvpAnalysis, setMvpAnalysis] = useState<MVPAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'code' | 'activity' | 'insights'>('overview');
  const [openaiKey, setOpenaiKey] = useState('');
  const [showOpenAIInput, setShowOpenAIInput] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  useEffect(() => {
    loadRepositoryAnalysis();
    
    // Check for OpenAI API key in environment
    const envOpenAIKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (envOpenAIKey) {
      setOpenaiKey(envOpenAIKey);
      aiAnalysisService.setOpenAIKey(envOpenAIKey);
      performAIAnalysis(envOpenAIKey);
    }
  }, [repo.full_name]);

  const loadRepositoryAnalysis = async () => {
    try {
      setLoading(true);
      
      const [
        commits,
        contributors,
        languages,
        issues,
        pullRequests,
        branches
      ] = await Promise.all([
        fetchCommits(),
        fetchContributors(),
        fetchLanguages(),
        fetchIssues(),
        fetchPullRequests(),
        fetchBranches()
      ]);

      setAnalysis({
        commits,
        contributors,
        languages,
        codeFrequency: [],
        issues,
        pullRequests,
        branches,
        releases: []
      });
    } catch (error) {
      console.error('Failed to load repository analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const performAIAnalysis = async (apiKey?: string) => {
    const keyToUse = apiKey || openaiKey;
    if (!keyToUse) {
      setAnalysisError('OpenAI API key is required for AI analysis');
      return;
    }

    try {
      setAiLoading(true);
      setAnalysisError(null);
      
      // Set the API key in the service
      aiAnalysisService.setOpenAIKey(keyToUse);
      
      // Fetch repository files
      const files = await aiAnalysisService.fetchRepositoryFiles(
        repo.full_name,
        githubService['token']
      );

      if (files.length === 0) {
        setAnalysisError('No source files found in repository');
        return;
      }

      // Perform AI analysis
      const mvpResult = await aiAnalysisService.analyzeWithOpenAI(
        files,
        repo.name,
        repo.description
      );

      setMvpAnalysis(mvpResult);
    } catch (error) {
      console.error('AI analysis failed:', error);
      setAnalysisError(error instanceof Error ? error.message : 'AI analysis failed');
    } finally {
      setAiLoading(false);
    }
  };

  const handleOpenAIAnalysis = async () => {
    if (!openaiKey.trim()) {
      alert('Please enter your OpenAI API key');
      return;
    }

    setShowOpenAIInput(false);
    await performAIAnalysis(openaiKey);
  };

  const fetchCommits = async () => {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo.full_name}/commits?per_page=100`, {
        headers: githubService['getHeaders']()
      });
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch commits:', error);
      return [];
    }
  };

  const fetchContributors = async () => {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo.full_name}/contributors`, {
        headers: githubService['getHeaders']()
      });
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch contributors:', error);
      return [];
    }
  };

  const fetchLanguages = async () => {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo.full_name}/languages`, {
        headers: githubService['getHeaders']()
      });
      if (response.ok) {
        return await response.json();
      }
      return {};
    } catch (error) {
      console.error('Failed to fetch languages:', error);
      return {};
    }
  };

  const fetchIssues = async () => {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo.full_name}/issues?state=all&per_page=100`, {
        headers: githubService['getHeaders']()
      });
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch issues:', error);
      return [];
    }
  };

  const fetchPullRequests = async () => {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo.full_name}/pulls?state=all&per_page=100`, {
        headers: githubService['getHeaders']()
      });
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch pull requests:', error);
      return [];
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo.full_name}/branches`, {
        headers: githubService['getHeaders']()
      });
      if (response.ok) {
        return await response.json();
      }
      return [];
    } catch (error) {
      console.error('Failed to fetch branches:', error);
      return [];
    }
  };

  const getLanguageColor = (language: string) => {
    const colors: Record<string, string> = {
      JavaScript: '#f1e05a',
      TypeScript: '#2b7489',
      Python: '#3572A5',
      Java: '#b07219',
      'C++': '#f34b7d',
      C: '#555555',
      Go: '#00ADD8',
      Rust: '#dea584',
      Ruby: '#701516',
      PHP: '#4F5D95',
    };
    return colors[language] || '#6b7280';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const calculateLanguagePercentages = () => {
    if (!analysis?.languages) return [];
    
    const total = Object.values(analysis.languages).reduce((sum: number, bytes: any) => sum + bytes, 0);
    
    return Object.entries(analysis.languages)
      .map(([language, bytes]: [string, any]) => ({
        language,
        bytes,
        percentage: ((bytes / total) * 100).toFixed(1)
      }))
      .sort((a, b) => b.bytes - a.bytes);
  };

  const getCommitActivity = () => {
    if (!analysis?.commits) return { thisWeek: 0, lastWeek: 0, trend: 'stable' };
    
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    
    const thisWeek = analysis.commits.filter(commit => 
      new Date(commit.commit.author.date) > oneWeekAgo
    ).length;
    
    const lastWeek = analysis.commits.filter(commit => {
      const date = new Date(commit.commit.author.date);
      return date > twoWeeksAgo && date <= oneWeekAgo;
    }).length;
    
    const trend = thisWeek > lastWeek ? 'up' : thisWeek < lastWeek ? 'down' : 'stable';
    
    return { thisWeek, lastWeek, trend };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center cyber-grid">
        <div className="animated-bg" />
        <div className="text-center relative z-10">
          <div className="liquid-loader mx-auto mb-8" />
          <motion.p 
            className="text-gray-300 text-xl font-medium"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Analyzing {repo.name}...
          </motion.p>
          <p className="text-gray-500 text-sm mt-2">Processing repository data</p>
        </div>
      </div>
    );
  }

  const languageStats = calculateLanguagePercentages();
  const commitActivity = getCommitActivity();

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />
      
      {/* Header */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <ArrowLeft className="w-4 h-4 text-gray-400" />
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
            
            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-2 ml-8">
              {[
                { id: 'overview', label: 'Intelligence', icon: Brain },
                { id: 'code', label: 'Code Analysis', icon: Code },
                { id: 'activity', label: 'Activity', icon: Activity },
                { id: 'insights', label: 'Insights', icon: Sparkles }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <a
              href={`https://github.com/${repo.full_name}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </a>
            
            <button className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300">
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
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {/* Repository Header */}
        <div className="prismatic rounded-3xl p-8 glow-intense mb-8">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-3xl font-black text-white">{repo.name}</h2>
                {repo.private && (
                  <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm font-medium border border-purple-500/30">
                    Private
                  </span>
                )}
                {repo.fork && (
                  <span className="px-3 py-1 bg-gray-500/20 text-gray-400 rounded-full text-sm font-medium border border-gray-500/30">
                    Fork
                  </span>
                )}
              </div>
              
              {repo.description && (
                <p className="text-gray-300 text-lg mb-6">{repo.description}</p>
              )}
              
              <div className="flex items-center gap-6 text-sm text-gray-400">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-400" />
                  <span className="font-medium">{repo.stargazers_count} stars</span>
                </div>
                <div className="flex items-center gap-2">
                  <GitFork className="w-4 h-4 text-blue-400" />
                  <span className="font-medium">{repo.forks_count} forks</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-green-400" />
                  <span className="font-medium">{repo.watchers_count} watchers</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-400" />
                  <span className="font-medium">Updated {formatDate(repo.updated_at)}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {repo.language && (
                <div className="text-center">
                  <div 
                    className="w-4 h-4 rounded-full mx-auto mb-2"
                    style={{ backgroundColor: getLanguageColor(repo.language) }}
                  />
                  <div className="text-white font-bold text-sm">{repo.language}</div>
                  <div className="text-gray-400 text-xs">Primary</div>
                </div>
              )}
              
              <div className="text-center">
                <div className="text-2xl font-black text-white">{analysis?.commits?.length || 0}</div>
                <div className="text-gray-400 text-xs">Commits</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-black text-blue-400">{analysis?.contributors?.length || 0}</div>
                <div className="text-gray-400 text-xs">Contributors</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* AI-Powered MVP Analysis */}
            {mvpAnalysis ? (
              <>
                {/* Repository Intelligence Header */}
                <div className="prismatic rounded-3xl p-8 glow-intense">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-white">Repository Intelligence</h3>
                      <p className="text-gray-300 text-lg">AI-powered analysis of intent vs. reality</p>
                    </div>
                  </div>

                  {/* Inferred Purpose */}
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-4">
                      <Target className="w-6 h-6 text-blue-400" />
                      <h4 className="text-xl font-bold text-white">Inferred Purpose</h4>
                    </div>
                    <p className="text-gray-300 text-lg font-medium bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
                      "{mvpAnalysis.inferredPurpose}"
                    </p>
                  </div>

                  {/* Current State */}
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-4">
                      <Info className="w-6 h-6 text-yellow-400" />
                      <h4 className="text-xl font-bold text-white">Current State</h4>
                    </div>
                    <p className="text-gray-300 text-lg font-medium bg-yellow-500/10 p-4 rounded-xl border border-yellow-500/20">
                      {mvpAnalysis.currentState}
                    </p>
                  </div>

                  {/* Completion Level */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Gauge className="w-6 h-6 text-green-400" />
                        <h4 className="text-xl font-bold text-white">Completion Level</h4>
                      </div>
                      <div className="text-3xl font-black text-white">{mvpAnalysis.completionLevel}%</div>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-4">
                      <motion.div
                        className="h-4 rounded-full bg-gradient-to-r from-red-400 via-yellow-400 to-green-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${mvpAnalysis.completionLevel}%` }}
                        transition={{ duration: 2, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                </div>

                {/* Feature Analysis Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Working Features */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-neon">
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Working Features</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.workingFeatures.map((feature, index) => (
                        <motion.div
                          key={index}
                          className="flex items-center gap-3 p-3 glass rounded-xl"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                          <span className="text-gray-300 font-medium">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Missing Features */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-400 to-pink-400 flex items-center justify-center glow-neon">
                        <AlertTriangle className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Missing Core Features</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.missingFeatures.map((feature, index) => (
                        <motion.div
                          key={index}
                          className="flex items-center gap-3 p-3 glass rounded-xl"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                          <span className="text-gray-300 font-medium">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Items Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Should Remove */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-400 flex items-center justify-center glow-neon">
                        <Trash2 className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-white">Should Remove</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.shouldRemove.map((item, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                          <Trash2 className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300 text-sm font-medium">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Next Priority */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon">
                        <Rocket className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-white">Next Priority</h3>
                    </div>
                    
                    <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                      <p className="text-blue-300 font-bold text-lg">"{mvpAnalysis.nextPriority}"</p>
                    </div>
                  </div>

                  {/* Architecture Score */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                        <Award className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-white">Architecture</h3>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-4xl font-black text-white mb-2">{mvpAnalysis.architectureScore}/100</div>
                      <div className="text-gray-400 font-medium">Quality Score</div>
                      <div className="w-full bg-gray-800 rounded-full h-2 mt-4">
                        <motion.div
                          className="h-2 rounded-full bg-gradient-to-r from-purple-400 to-pink-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${mvpAnalysis.architectureScore}%` }}
                          transition={{ duration: 1.5, delay: 0.5 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Technical Debt & Recommendations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Technical Debt */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center glow-neon">
                        <AlertCircle className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Technical Debt</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.technicalDebt.map((debt, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                          <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300 font-medium">{debt}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-cyan-400 flex items-center justify-center glow-neon">
                        <Lightbulb className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Recommendations</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                          <Lightbulb className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300 font-medium">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* Loading AI Analysis or Error State */
              <div className="prismatic rounded-3xl p-8 glow-intense text-center">
                {aiLoading ? (
                  <>
                    <div className="liquid-loader mx-auto mb-6" />
                    <h3 className="text-2xl font-bold text-white mb-4">Analyzing Repository Intelligence</h3>
                    <p className="text-gray-400">
                      Fetching source files and analyzing code patterns with AI...
                    </p>
                  </>
                ) : analysisError ? (
                  <>
                    <AlertTriangle className="w-24 h-24 text-red-400 mx-auto mb-6" />
                    <h3 className="text-2xl font-bold text-white mb-4">Analysis Failed</h3>
                    <p className="text-red-400 mb-6">{analysisError}</p>
                    <button
                      onClick={() => performAIAnalysis()}
                      className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                    >
                      <RefreshCw className="w-5 h-5 inline mr-2" />
                      Retry Analysis
                    </button>
                  </>
                ) : (
                  <>
                    <Brain className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                    <h3 className="text-3xl font-bold text-white mb-4">Repository Intelligence</h3>
                    <p className="text-gray-400 text-lg mb-8">
                      Get AI-powered insights about your repository's purpose, completion level, and recommendations.
                    </p>
                    
                    {!showOpenAIInput ? (
                      <div className="space-y-4">
                        <button
                          onClick={() => setShowOpenAIInput(true)}
                          className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                        >
                          <Key className="w-5 h-5 inline mr-3" />
                          Add OpenAI API Key for Enhanced Analysis
                        </button>
                        <p className="text-gray-500 text-sm">
                          OpenAI API key required for intelligent code analysis
                        </p>
                      </div>
                    ) : (
                      <div className="max-w-md mx-auto space-y-4">
                        <input
                          type="password"
                          placeholder="sk-..."
                          value={openaiKey}
                          onChange={(e) => setOpenaiKey(e.target.value)}
                          className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none font-medium"
                        />
                        <div className="flex gap-3">
                          <button
                            onClick={handleOpenAIAnalysis}
                            disabled={!openaiKey.trim()}
                            className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white disabled:opacity-50 hover:scale-105 transition-transform morph-button"
                          >
                            Analyze with AI
                          </button>
                          <button
                            onClick={() => {
                              setShowOpenAIInput(false);
                              setOpenaiKey('');
                            }}
                            className="px-4 py-3 glass rounded-xl text-gray-400 hover:text-white transition-colors magnetic"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Traditional Stats (if MVP analysis is loaded) */}
            {mvpAnalysis && (
              <>
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { 
                      icon: GitBranch, 
                      label: "Branches", 
                      value: analysis?.branches?.length || 0, 
                      color: "from-blue-400 to-cyan-400" 
                    },
                    { 
                      icon: Hash, 
                      label: "Issues", 
                      value: analysis?.issues?.length || 0, 
                      color: "from-red-400 to-pink-400" 
                    },
                    { 
                      icon: FileText, 
                      label: "Pull Requests", 
                      value: analysis?.pullRequests?.length || 0, 
                      color: "from-green-400 to-emerald-400" 
                    },
                    { 
                      icon: Clock3, 
                      label: "Recent Commits", 
                      value: commitActivity.thisWeek, 
                      color: "from-purple-400 to-violet-400" 
                    }
                  ].map((stat, index) => (
                    <motion.div
                      key={index}
                      className="prismatic p-6 rounded-2xl"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center glow-neon`}>
                          <stat.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-black text-white">{stat.value}</div>
                        </div>
                      </div>
                      <div className="text-white font-bold">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Language Breakdown & Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon">
                        <Code className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Language Breakdown</h3>
                    </div>
                    
                    <div className="space-y-4">
                      {languageStats.slice(0, 5).map((lang, index) => (
                        <div key={lang.language} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div 
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: getLanguageColor(lang.language) }}
                              />
                              <span className="text-white font-medium">{lang.language}</span>
                            </div>
                            <span className="text-white font-bold">{lang.percentage}%</span>
                          </div>
                          <div className="w-full bg-gray-800 rounded-full h-2">
                            <motion.div
                              className="h-2 rounded-full"
                              style={{ backgroundColor: getLanguageColor(lang.language) }}
                              initial={{ width: 0 }}
                              animate={{ width: `${lang.percentage}%` }}
                              transition={{ duration: 1, delay: index * 0.1 }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-cyan-400 flex items-center justify-center glow-neon">
                        <Activity className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Recent Activity</h3>
                    </div>
                    
                    <div className="space-y-4">
                      {analysis?.commits?.slice(0, 5).map((commit, index) => (
                        <div key={commit.sha} className="glass p-4 rounded-xl">
                          <div className="flex items-start gap-3">
                            <img
                              src={commit.author?.avatar_url || commit.committer?.avatar_url}
                              alt={commit.commit.author.name}
                              className="w-8 h-8 rounded-full"
                            />
                            <div className="flex-1">
                              <p className="text-white font-medium text-sm mb-1">
                                {commit.commit.message.split('\n')[0]}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-gray-400">
                                <span>{commit.commit.author.name}</span>
                                <span>•</span>
                                <span>{formatDate(commit.commit.author.date)}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Other tabs remain the same */}
        {activeTab === 'code' && (
          <div className="text-center py-16">
            <Code className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-white mb-4">Code Analysis</h3>
            <p className="text-gray-400 text-lg">
              Deep code analysis features coming next...
            </p>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="text-center py-16">
            <Activity className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-white mb-4">Activity Timeline</h3>
            <p className="text-gray-400 text-lg">
              Detailed activity analysis coming next...
            </p>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="text-center py-16">
            <Sparkles className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-white mb-4">AI Insights</h3>
            <p className="text-gray-400 text-lg">
              Advanced AI insights coming next...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepositoryAnalysis;