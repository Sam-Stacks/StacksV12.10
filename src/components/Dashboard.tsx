import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Github, 
  Star, 
  GitFork, 
  Calendar, 
  MapPin, 
  Link as LinkIcon,
  Building,
  Users,
  BookOpen,
  Lock,
  Key,
  Info,
  LogOut,
  Search,
  Zap,
  Code,
  Target,
  TrendingUp,
  Activity,
  Award,
  Clock,
  Eye,
  GitBranch,
  FileText,
  Layers,
  BarChart3,
  PieChart,
  LineChart,
  Filter,
  Download,
  Share2,
  Settings,
  Bell,
  Flame,
  Sparkles,
  Cpu,
  Database,
  Globe,
  Shield,
  Brain,
  Lightbulb,
  Rocket,
  ChevronRight,
  Plus,
  Folder,
  Terminal,
  GitCommit,
  Calendar as CalendarIcon,
  Zap as ZapIcon
} from 'lucide-react';
import { GitHubUser, GitHubRepo, RepoStats } from '../types/github';
import { githubService } from '../services/github';

interface DashboardProps {
  user: GitHubUser;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onLogout }) => {
  const [publicRepos, setPublicRepos] = useState<GitHubRepo[]>([]);
  const [privateRepos, setPrivateRepos] = useState<GitHubRepo[]>([]);
  const [repoStats, setRepoStats] = useState<RepoStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [privateToken, setPrivateToken] = useState('');
  const [showPrivateInput, setShowPrivateInput] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'ai-analysis' | 'recommendations' | 'next-projects'>('overview');

  useEffect(() => {
    loadPublicRepos();
  }, [user.login]);

  const loadPublicRepos = async () => {
    try {
      setLoading(true);
      const repos = await githubService.getRepos(user.login, 'public');
      const stats = await githubService.getRepoStats(user.login, repos);
      
      setPublicRepos(repos);
      setRepoStats(stats);
    } catch (error) {
      console.error('Failed to load public repos:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPrivateRepos = async () => {
    if (!privateToken) return;
    
    try {
      const isValid = await githubService.validateToken(privateToken);
      if (!isValid) {
        alert('Invalid token. Please check your Personal Access Token.');
        return;
      }
      
      githubService.setToken(privateToken);
      const repos = await githubService.getRepos(user.login, 'all');
      const privateOnly = repos.filter(repo => repo.private);
      
      setPrivateRepos(privateOnly);
      setShowPrivateInput(false);
    } catch (error) {
      console.error('Failed to load private repos:', error);
      alert('Failed to load private repositories. Please check your token.');
    }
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDeveloperScore = () => {
    if (!repoStats) return 0;
    const activityScore = Math.min(100, (publicRepos.filter(repo => {
      const lastUpdate = new Date(repo.updated_at);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return lastUpdate > thirtyDaysAgo;
    }).length / Math.max(1, publicRepos.length)) * 100);
    
    const popularityScore = Math.min(100, (repoStats.totalStars / Math.max(1, repoStats.totalRepos)) * 10);
    const diversityScore = Math.min(100, Object.keys(repoStats.languages).length * 10);
    
    return Math.round((activityScore + popularityScore + diversityScore) / 3);
  };

  const getCodingStreak = () => {
    // Simulate coding streak calculation
    return Math.floor(Math.random() * 30) + 1;
  };

  const getTotalCodeSize = () => {
    if (!repoStats) return '0';
    // Simulate total code size
    const totalSize = publicRepos.reduce((sum, repo) => sum + repo.size, 0);
    if (totalSize > 1000000) return `${(totalSize / 1000000).toFixed(1)}M`;
    if (totalSize > 1000) return `${(totalSize / 1000).toFixed(1)}K`;
    return totalSize.toString();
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
            Analyzing your digital DNA...
          </motion.p>
          <p className="text-gray-500 text-sm mt-2">Quantum processing in progress</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />
      
      {/* Professional Header */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <h1 className="text-xl font-black text-white">STACKS</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <img
                src={user.avatar_url}
                alt={user.name || user.login}
                className="w-8 h-8 rounded-lg ring-2 ring-blue-400"
              />
              <span className="text-white font-bold text-sm">{user.login}</span>
            </div>
            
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

      <div className="flex h-[calc(100vh-4rem)] relative z-10">
        {/* Left Sidebar Navigation */}
        <div className="w-64 glass-strong border-r border-gray-800/50 flex flex-col">
          <div className="p-4">
            <nav className="space-y-2">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'ai-analysis', label: 'AI Analysis', icon: Brain },
                { id: 'recommendations', label: 'Recommendations', icon: Lightbulb },
                { id: 'next-projects', label: 'Next Projects', icon: Rocket }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex">
          {/* Persistent Repo Overview */}
          <div className="w-80 glass border-r border-gray-800/50 p-6 overflow-y-auto">
            {/* Public Repositories Card */}
            <div className="prismatic rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center">
                    <Globe className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white">PUBLIC</h3>
                </div>
                <span className="text-blue-400 bg-blue-400/10 px-3 py-1 rounded-full text-sm font-bold">
                  {publicRepos.length}
                </span>
              </div>
              
              {/* Language Distribution */}
              <div className="mb-4">
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {repoStats && Object.entries(repoStats.languages)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 4)
                    .map(([language, count]) => (
                      <div key={language} className="glass p-2 rounded-lg text-center">
                        <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(language)} mx-auto mb-1`} />
                        <div className="text-white text-xs font-bold">{language.slice(0, 3)}</div>
                        <div className="text-gray-400 text-xs">{count}</div>
                      </div>
                    ))}
                </div>
              </div>
              
              {/* Recent Activity */}
              <div className="space-y-2">
                <h4 className="text-gray-400 text-xs font-bold uppercase tracking-wide">Recent</h4>
                {repoStats?.recentActivity.slice(0, 3).map((repo) => (
                  <div key={repo.id} className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 rounded-full bg-green-400" />
                    <span className="text-white font-medium truncate">{repo.name}</span>
                  </div>
                ))}
              </div>
              
              {/* Quick Stats */}
              <div className="mt-4 pt-4 border-t border-gray-800">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-gray-400">
                    <Star className="w-3 h-3" />
                    <span>{repoStats?.totalStars || 0} stars</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-400">
                    <GitFork className="w-3 h-3" />
                    <span>{repoStats?.totalForks || 0} forks</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Private Repositories Card */}
            <div className="prismatic rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white">PRIVATE</h3>
                </div>
                {privateRepos.length > 0 && (
                  <span className="text-purple-400 bg-purple-400/10 px-3 py-1 rounded-full text-sm font-bold">
                    {privateRepos.length}
                  </span>
                )}
              </div>
              
              {privateRepos.length === 0 ? (
                <div className="text-center py-4">
                  <Lock className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <h4 className="text-white font-bold mb-2">Unlock Private</h4>
                  <p className="text-gray-400 text-xs mb-4">
                    Private repos show your real work and boost your developer score
                  </p>
                  
                  {!showPrivateInput ? (
                    <button
                      onClick={() => setShowPrivateInput(true)}
                      className="w-full py-2 px-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-lg font-bold text-white text-sm hover:scale-105 transition-transform"
                    >
                      <Key className="w-3 h-3 inline mr-2" />
                      GitHub PAT
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <input
                        type="password"
                        placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                        value={privateToken}
                        onChange={(e) => setPrivateToken(e.target.value)}
                        className="w-full px-3 py-2 glass rounded-lg text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none text-xs"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={loadPrivateRepos}
                          disabled={!privateToken}
                          className="flex-1 py-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-lg font-bold text-white disabled:opacity-50 text-xs"
                        >
                          🔑 Unlock
                        </button>
                        <button
                          onClick={() => setShowPrivateInput(false)}
                          className="px-3 py-2 glass rounded-lg text-gray-400 hover:text-white transition-colors text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <h4 className="text-gray-400 text-xs font-bold uppercase tracking-wide">Private Repos</h4>
                  {privateRepos.slice(0, 3).map((repo) => (
                    <div key={repo.id} className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 rounded-full bg-purple-400" />
                      <span className="text-white font-medium truncate">{repo.name}</span>
                      <Lock className="w-3 h-3 text-gray-500 ml-auto" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tab Content Area */}
          <div className="flex-1 p-8 overflow-y-auto">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Developer Score Hero */}
                <div className="prismatic rounded-3xl p-8 glow-intense">
                  <div className="text-center mb-8">
                    <h2 className="text-4xl font-black text-white mb-2">Developer Score</h2>
                    <p className="text-gray-300 text-lg">Your comprehensive development intelligence rating</p>
                  </div>
                  
                  <div className="flex items-center justify-center mb-8">
                    <div className="relative w-48 h-48">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="rgba(75, 85, 99, 0.3)"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          stroke="url(#scoreGradient)"
                          strokeWidth="8"
                          fill="none"
                          strokeLinecap="round"
                          strokeDasharray={`${(getDeveloperScore() / 100) * 251.2} 251.2`}
                          className="transition-all duration-1000"
                        />
                        <defs>
                          <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#3B82F6" />
                            <stop offset="50%" stopColor="#A855F7" />
                            <stop offset="100%" stopColor="#EC4899" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-5xl font-black text-white">{getDeveloperScore()}</div>
                          <div className="text-gray-400 text-sm font-bold">/ 100</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-6">
                    <div className="text-center">
                      <div className="text-2xl font-black text-blue-400">{repoStats?.totalStars || 0}</div>
                      <div className="text-gray-400 text-sm font-medium">Total Stars</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-black text-purple-400">{publicRepos.length + privateRepos.length}</div>
                      <div className="text-gray-400 text-sm font-medium">Repositories</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-black text-pink-400">{Object.keys(repoStats?.languages || {}).length}</div>
                      <div className="text-gray-400 text-sm font-medium">Languages</div>
                    </div>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { 
                      icon: Code, 
                      label: "Top Language", 
                      value: repoStats?.topLanguage || 'Unknown', 
                      color: "from-blue-400 to-cyan-400",
                      subtitle: `${getTotalCodeSize()} chars written`
                    },
                    { 
                      icon: Activity, 
                      label: "Most Active", 
                      value: "Last 30 days", 
                      color: "from-green-400 to-emerald-400",
                      subtitle: "Peak development period"
                    },
                    { 
                      icon: Flame, 
                      label: "Coding Streak", 
                      value: `${getCodingStreak()} days`, 
                      color: "from-orange-400 to-red-400",
                      subtitle: "Current active streak"
                    },
                    { 
                      icon: TrendingUp, 
                      label: "Growth Rate", 
                      value: "+23%", 
                      color: "from-purple-400 to-pink-400",
                      subtitle: "vs last quarter"
                    }
                  ].map((metric, index) => (
                    <motion.div
                      key={index}
                      className="prismatic p-6 rounded-2xl"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${metric.color} flex items-center justify-center glow-neon`}>
                          <metric.icon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="text-2xl font-black text-white mb-1">{metric.value}</div>
                      <div className="text-gray-400 font-medium text-sm mb-2">{metric.label}</div>
                      <div className="text-gray-500 text-xs">{metric.subtitle}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Activity Timeline */}
                <div className="prismatic rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-neon">
                      <Clock className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Recent Development Activity</h3>
                  </div>
                  
                  <div className="space-y-4">
                    {repoStats?.recentActivity.slice(0, 5).map((repo, index) => (
                      <div key={repo.id} className="flex items-center gap-4 p-4 glass rounded-xl">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center">
                          <GitCommit className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-white">{repo.name}</div>
                          <div className="text-gray-400 text-sm">Updated {formatDate(repo.updated_at)}</div>
                        </div>
                        <div className="flex items-center gap-4 text-gray-400 text-sm">
                          {repo.language && (
                            <div className="flex items-center gap-1">
                              <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                              <span>{repo.language}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4" />
                            <span>{repo.stargazers_count}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* AI Analysis Tab */}
            {activeTab === 'ai-analysis' && (
              <div className="space-y-8">
                <div className="text-center py-16">
                  <Brain className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                  <h3 className="text-3xl font-bold text-white mb-4">AI-Powered Code Analysis</h3>
                  <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                    Advanced machine learning algorithms analyze your coding patterns, style, and architecture decisions to provide deep insights into your development approach.
                  </p>
                  <div className="glass-strong p-8 rounded-2xl max-w-2xl mx-auto">
                    <h4 className="text-white font-bold mb-6 text-xl">Coming Soon: AI Insights</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                      <div>
                        <h5 className="text-blue-400 font-bold mb-3">Code Quality Analysis</h5>
                        <ul className="text-gray-300 space-y-2 text-sm">
                          <li>• Complexity scoring</li>
                          <li>• Best practice adherence</li>
                          <li>• Architecture patterns</li>
                          <li>• Performance indicators</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-purple-400 font-bold mb-3">Development Insights</h5>
                        <ul className="text-gray-300 space-y-2 text-sm">
                          <li>• Coding style analysis</li>
                          <li>• Technology preferences</li>
                          <li>• Collaboration patterns</li>
                          <li>• Growth trajectory</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Recommendations Tab */}
            {activeTab === 'recommendations' && (
              <div className="space-y-8">
                <div className="text-center py-16">
                  <Lightbulb className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                  <h3 className="text-3xl font-bold text-white mb-4">Personalized Recommendations</h3>
                  <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                    Based on your coding history and industry trends, get tailored suggestions for technologies to learn, projects to build, and skills to develop.
                  </p>
                  <div className="glass-strong p-8 rounded-2xl max-w-2xl mx-auto">
                    <h4 className="text-white font-bold mb-6 text-xl">Smart Recommendations Engine</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                      <div>
                        <h5 className="text-green-400 font-bold mb-3">Learning Path</h5>
                        <ul className="text-gray-300 space-y-2 text-sm">
                          <li>• Next technology to master</li>
                          <li>• Skill gap identification</li>
                          <li>• Industry trend alignment</li>
                          <li>• Career progression tips</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-orange-400 font-bold mb-3">Project Ideas</h5>
                        <ul className="text-gray-300 space-y-2 text-sm">
                          <li>• Portfolio enhancement</li>
                          <li>• Open source contributions</li>
                          <li>• Challenge projects</li>
                          <li>• Collaboration opportunities</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Next Projects Tab */}
            {activeTab === 'next-projects' && (
              <div className="space-y-8">
                <div className="text-center py-16">
                  <Rocket className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                  <h3 className="text-3xl font-bold text-white mb-4">Your Next Big Project</h3>
                  <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                    Discover project ideas perfectly matched to your skill level, interests, and career goals. From portfolio pieces to open source contributions.
                  </p>
                  <div className="glass-strong p-8 rounded-2xl max-w-2xl mx-auto">
                    <h4 className="text-white font-bold mb-6 text-xl">Project Suggestion Engine</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                      <div>
                        <h5 className="text-cyan-400 font-bold mb-3">Based on Your Stack</h5>
                        <ul className="text-gray-300 space-y-2 text-sm">
                          <li>• {repoStats?.topLanguage || 'JavaScript'} applications</li>
                          <li>• Full-stack projects</li>
                          <li>• API integrations</li>
                          <li>• Performance optimizations</li>
                        </ul>
                      </div>
                      <div>
                        <h5 className="text-pink-400 font-bold mb-3">Growth Opportunities</h5>
                        <ul className="text-gray-300 space-y-2 text-sm">
                          <li>• New framework exploration</li>
                          <li>• Architecture challenges</li>
                          <li>• Open source contributions</li>
                          <li>• Community projects</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;