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
  Shield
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
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'repositories' | 'analytics' | 'insights'>('overview');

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

  const filteredPublicRepos = publicRepos.filter(repo => {
    const matchesSearch = repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (repo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesLanguage = selectedLanguage === '' || repo.language === selectedLanguage;
    return matchesSearch && matchesLanguage;
  });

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

  const getActivityScore = () => {
    if (!repoStats) return 0;
    const recentRepos = publicRepos.filter(repo => {
      const lastUpdate = new Date(repo.updated_at);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return lastUpdate > thirtyDaysAgo;
    });
    return Math.min(100, (recentRepos.length / publicRepos.length) * 100);
  };

  const getPopularityScore = () => {
    if (!repoStats) return 0;
    const avgStars = repoStats.totalStars / repoStats.totalRepos;
    return Math.min(100, avgStars * 10);
  };

  const getProductivityScore = () => {
    if (!repoStats) return 0;
    const reposPerYear = repoStats.totalRepos / Math.max(1, (new Date().getFullYear() - new Date(user.created_at).getFullYear()));
    return Math.min(100, reposPerYear * 5);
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
      
      {/* Epic Header with Navigation */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl glass-strong glow-electric flex items-center justify-center">
                  <Zap className="w-6 h-6 text-blue-400" />
                </div>
                <h1 className="text-2xl font-black text-white">STACKS</h1>
              </div>
              
              {/* Navigation Tabs */}
              <nav className="hidden md:flex items-center gap-2">
                {[
                  { id: 'overview', label: 'Overview', icon: BarChart3 },
                  { id: 'repositories', label: 'Repositories', icon: BookOpen },
                  { id: 'analytics', label: 'Analytics', icon: PieChart },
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
              <button className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic">
                <Bell className="w-5 h-5 text-gray-400" />
              </button>
              <button className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic">
                <Settings className="w-5 h-5 text-gray-400" />
              </button>
              
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={user.avatar_url}
                    alt={user.name || user.login}
                    className="w-10 h-10 rounded-xl ring-2 ring-blue-400"
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-black"></div>
                </div>
                <div className="hidden sm:block">
                  <div className="text-white font-bold text-sm">{user.name || user.login}</div>
                  <div className="text-gray-400 text-xs">@{user.login}</div>
                </div>
              </div>
              
              <button
                onClick={onLogout}
                className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
              >
                <LogOut className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Welcome Section */}
            <div className="prismatic rounded-3xl p-8 glow-intense">
              <div className="flex flex-col lg:flex-row items-center gap-8">
                <div className="relative">
                  <img
                    src={user.avatar_url}
                    alt={user.name || user.login}
                    className="w-24 h-24 rounded-3xl ring-4 ring-blue-400"
                  />
                  <div className="absolute -inset-2 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 rounded-3xl opacity-20 blur-xl"></div>
                </div>
                
                <div className="flex-1 text-center lg:text-left">
                  <h2 className="text-4xl font-black text-white mb-2">
                    Welcome back, {user.name?.split(' ')[0] || user.login}!
                  </h2>
                  <p className="text-gray-300 text-lg mb-4">
                    Your development intelligence dashboard is ready
                  </p>
                  <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                    <div className="flex items-center gap-2 glass rounded-xl px-4 py-2">
                      <Calendar className="w-4 h-4 text-blue-400" />
                      <span className="text-gray-300 font-medium">Member since {formatDate(user.created_at)}</span>
                    </div>
                    {user.location && (
                      <div className="flex items-center gap-2 glass rounded-xl px-4 py-2">
                        <MapPin className="w-4 h-4 text-green-400" />
                        <span className="text-gray-300 font-medium">{user.location}</span>
                      </div>
                    )}
                    {user.company && (
                      <div className="flex items-center gap-2 glass rounded-xl px-4 py-2">
                        <Building className="w-4 h-4 text-purple-400" />
                        <span className="text-gray-300 font-medium">{user.company}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <button className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button">
                    <Share2 className="w-4 h-4 inline mr-2" />
                    Share Profile
                  </button>
                  <button className="px-6 py-3 glass rounded-xl font-bold text-white hover:bg-gray-700/20 transition-all magnetic">
                    <Download className="w-4 h-4 inline mr-2" />
                    Export Data
                  </button>
                </div>
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { 
                  icon: BookOpen, 
                  label: "Total Repositories", 
                  value: user.public_repos + privateRepos.length, 
                  color: "from-blue-400 to-cyan-400",
                  trend: "+12%",
                  subtitle: `${user.public_repos} public, ${privateRepos.length} private`
                },
                { 
                  icon: Star, 
                  label: "Total Stars", 
                  value: repoStats?.totalStars || 0, 
                  color: "from-yellow-400 to-orange-400",
                  trend: "+8%",
                  subtitle: "Across all repositories"
                },
                { 
                  icon: Users, 
                  label: "Network", 
                  value: user.followers + user.following, 
                  color: "from-green-400 to-emerald-400",
                  trend: "+15%",
                  subtitle: `${user.followers} followers, ${user.following} following`
                },
                { 
                  icon: TrendingUp, 
                  label: "Activity Score", 
                  value: Math.round(getActivityScore()), 
                  color: "from-purple-400 to-pink-400",
                  trend: "+5%",
                  subtitle: "Based on recent commits",
                  isPercentage: true
                }
              ].map((metric, index) => (
                <motion.div
                  key={index}
                  className="prismatic p-6 rounded-2xl magnetic"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${metric.color} flex items-center justify-center glow-neon`}>
                      <metric.icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="text-green-400 text-sm font-bold bg-green-400/10 px-2 py-1 rounded">
                      {metric.trend}
                    </div>
                  </div>
                  <div className="text-3xl font-black text-white mb-1">
                    {metric.value.toLocaleString()}{metric.isPercentage ? '%' : ''}
                  </div>
                  <div className="text-gray-400 font-medium text-sm mb-2">{metric.label}</div>
                  <div className="text-gray-500 text-xs">{metric.subtitle}</div>
                </motion.div>
              ))}
            </div>

            {/* Performance Scores */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {[
                {
                  title: "Developer Activity",
                  score: getActivityScore(),
                  icon: Activity,
                  color: "from-blue-400 to-cyan-400",
                  description: "Based on recent repository updates and commits"
                },
                {
                  title: "Code Popularity",
                  score: getPopularityScore(),
                  icon: Flame,
                  color: "from-orange-400 to-red-400",
                  description: "Average stars and community engagement"
                },
                {
                  title: "Productivity Index",
                  score: getProductivityScore(),
                  icon: Cpu,
                  color: "from-purple-400 to-pink-400",
                  description: "Repository creation rate and consistency"
                }
              ].map((score, index) => (
                <div key={index} className="prismatic p-6 rounded-2xl magnetic">
                  <div className="flex items-center gap-4 mb-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${score.color} flex items-center justify-center glow-neon`}>
                      <score.icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold">{score.title}</h3>
                      <p className="text-gray-400 text-sm">{score.description}</p>
                    </div>
                  </div>
                  
                  <div className="relative">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-2xl font-black text-white">{Math.round(score.score)}%</span>
                      <span className="text-gray-400 text-sm">Score</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-3">
                      <motion.div
                        className={`h-3 rounded-full bg-gradient-to-r ${score.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${score.score}%` }}
                        transition={{ duration: 1, delay: index * 0.2 }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Recent Activity & Top Languages */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Activity */}
              <div className="prismatic p-6 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-neon">
                    <Clock className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Recent Activity</h3>
                </div>
                
                <div className="space-y-4">
                  {repoStats?.recentActivity.slice(0, 5).map((repo, index) => (
                    <div key={repo.id} className="flex items-center gap-4 p-4 glass rounded-xl magnetic">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center">
                        <GitBranch className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="font-bold text-white">{repo.name}</div>
                        <div className="text-gray-400 text-sm">Updated {formatDate(repo.updated_at)}</div>
                      </div>
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Star className="w-4 h-4" />
                        <span>{repo.stargazers_count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Languages */}
              <div className="prismatic p-6 rounded-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                    <Code className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Language Distribution</h3>
                </div>
                
                <div className="space-y-4">
                  {repoStats && Object.entries(repoStats.languages)
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 5)
                    .map(([language, count], index) => {
                      const percentage = (count / repoStats.totalRepos) * 100;
                      return (
                        <div key={language} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${getLanguageColor(language)}`} />
                              <span className="text-white font-medium">{language}</span>
                            </div>
                            <span className="text-gray-400 text-sm">{count} repos</span>
                          </div>
                          <div className="w-full bg-gray-800 rounded-full h-2">
                            <motion.div
                              className={`h-2 rounded-full bg-gradient-to-r ${getLanguageColor(language)}`}
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ duration: 1, delay: index * 0.1 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Repositories Tab */}
        {activeTab === 'repositories' && (
          <div className="space-y-8">
            {/* Search and Filters */}
            <div className="glass-strong p-6 rounded-2xl glow-electric">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search repositories..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none font-medium"
                  />
                </div>
                
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="px-4 py-3 glass rounded-xl text-white border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none font-medium"
                >
                  <option value="">All Languages</option>
                  {repoStats && Object.keys(repoStats.languages).map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
                
                <button className="px-6 py-3 glass rounded-xl text-white hover:bg-gray-700/20 transition-all magnetic">
                  <Filter className="w-4 h-4 inline mr-2" />
                  Filters
                </button>
              </div>
            </div>

            {/* Repository Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Public Repositories */}
              <div className="prismatic rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center glow-neon">
                      <Globe className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Public Repositories</h3>
                  </div>
                  <span className="text-gray-400 bg-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                    {filteredPublicRepos.length}
                  </span>
                </div>
                
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {filteredPublicRepos.map((repo) => (
                    <div
                      key={repo.id}
                      className="glass p-4 rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-bold text-blue-400">{repo.name}</h4>
                            {repo.fork && <GitFork className="w-3 h-3 text-gray-500" />}
                          </div>
                          {repo.description && (
                            <p className="text-gray-400 text-sm mb-3">{repo.description}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          {repo.language && (
                            <div className="flex items-center gap-1">
                              <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                              <span>{repo.language}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3" />
                            <span>{repo.stargazers_count}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <GitFork className="w-3 h-3" />
                            <span>{repo.forks_count}</span>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500">
                          {formatDate(repo.updated_at)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Private Repositories */}
              <div className="prismatic rounded-2xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                      <Shield className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Private Repositories</h3>
                  </div>
                  {privateRepos.length > 0 && (
                    <span className="text-gray-400 bg-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                      {privateRepos.length}
                    </span>
                  )}
                </div>
                
                {privateRepos.length === 0 ? (
                  <div className="text-center py-8">
                    <Lock className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h4 className="text-lg font-bold text-white mb-2">Unlock Private Access</h4>
                    <p className="text-gray-400 mb-6 text-sm">
                      Connect your GitHub token to analyze private repositories
                    </p>
                    
                    {!showPrivateInput ? (
                      <button
                        onClick={() => setShowPrivateInput(true)}
                        className="px-6 py-3 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                      >
                        <Key className="w-4 h-4 inline mr-2" />
                        Add Token
                      </button>
                    ) : (
                      <div className="space-y-4">
                        <input
                          type="password"
                          placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                          value={privateToken}
                          onChange={(e) => setPrivateToken(e.target.value)}
                          className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none font-medium"
                        />
                        <div className="flex gap-3">
                          <button
                            onClick={loadPrivateRepos}
                            disabled={!privateToken}
                            className="flex-1 py-3 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl font-bold text-white disabled:opacity-50 hover:scale-105 transition-transform morph-button"
                          >
                            Connect
                          </button>
                          <button
                            onClick={() => setShowPrivateInput(false)}
                            className="px-4 py-3 glass rounded-xl text-gray-400 hover:text-white transition-colors magnetic"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {privateRepos.map((repo) => (
                      <div
                        key={repo.id}
                        className="glass p-4 rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-bold text-purple-400">{repo.name}</h4>
                              <Lock className="w-3 h-3 text-gray-500" />
                            </div>
                            {repo.description && (
                              <p className="text-gray-400 text-sm mb-3">{repo.description}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-xs text-gray-400">
                            {repo.language && (
                              <div className="flex items-center gap-1">
                                <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                                <span>{repo.language}</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3" />
                              <span>{repo.stargazers_count}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <GitFork className="w-3 h-3" />
                              <span>{repo.forks_count}</span>
                            </div>
                          </div>
                          <span className="text-xs text-gray-500">
                            {formatDate(repo.updated_at)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="text-center py-16">
              <PieChart className="w-24 h-24 text-gray-600 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">Advanced Analytics</h3>
              <p className="text-gray-400 text-lg mb-8">
                Deep insights and visualizations coming soon
              </p>
              <div className="glass-strong p-8 rounded-2xl max-w-md mx-auto">
                <h4 className="text-white font-bold mb-4">What's Coming:</h4>
                <ul className="text-gray-300 space-y-2 text-left">
                  <li>• Contribution heatmaps</li>
                  <li>• Language trend analysis</li>
                  <li>• Repository growth charts</li>
                  <li>• Collaboration networks</li>
                  <li>• Performance benchmarks</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-8">
            <div className="text-center py-16">
              <Sparkles className="w-24 h-24 text-gray-600 mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">AI-Powered Insights</h3>
              <p className="text-gray-400 text-lg mb-8">
                Intelligent recommendations and predictions
              </p>
              <div className="glass-strong p-8 rounded-2xl max-w-md mx-auto">
                <h4 className="text-white font-bold mb-4">AI Features:</h4>
                <ul className="text-gray-300 space-y-2 text-left">
                  <li>• Code quality analysis</li>
                  <li>• Technology recommendations</li>
                  <li>• Career path suggestions</li>
                  <li>• Skill gap identification</li>
                  <li>• Project optimization tips</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;