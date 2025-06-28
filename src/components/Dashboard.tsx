import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Github, 
  Star, 
  GitFork, 
  Calendar, 
  MapPin, 
  Building,
  Users,
  BookOpen,
  Lock,
  Key,
  LogOut,
  Zap,
  Code,
  Target,
  TrendingUp,
  Activity,
  Award,
  Clock,
  BarChart3,
  PieChart,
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
  Terminal,
  GitCommit,
  Zap as ZapIcon,
  Layers,
  Network,
  Gauge,
  Trophy,
  Radar,
  LineChart,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Minus,
  Search,
  Filter,
  Eye,
  ExternalLink,
  ArrowLeft,
  FileText,
  GitBranch,
  Clock3,
  Hash,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { GitHubUser, GitHubRepo, RepoStats } from '../types/github';
import { githubService } from '../services/github';
import RepositoryAnalysis from './RepositoryAnalysis';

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
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'updated' | 'stars' | 'name'>('updated');
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadPublicRepos();
  }, [user.login]);

  useEffect(() => {
    if (searchInputRef.current && searchInputRef.current.value !== searchTerm) {
      searchInputRef.current.value = searchTerm;
    }
  }, [searchTerm]);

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
      
      const authenticatedUser = await githubService.getUserFromToken(privateToken);
      const repos = await githubService.getRepos(authenticatedUser.login, 'all');
      const privateOnly = repos.filter(repo => repo.private);
      
      setPrivateRepos(privateOnly);
      setShowPrivateInput(false);
      
      setSearchTerm('');
      if (searchInputRef.current) {
        searchInputRef.current.value = '';
        searchInputRef.current.blur();
      }
      
    } catch (error) {
      console.error('Failed to load private repos:', error);
      alert('Failed to load private repositories. Please check your token.');
    }
  };

  const handleRepoSelect = (repo: GitHubRepo) => {
    setSelectedRepo(repo);
  };

  const handleBackToRepos = () => {
    setSelectedRepo(null);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    if (value.includes('@') && !searchTerm.includes('@')) {
      e.target.value = '';
      setSearchTerm('');
      return;
    }
    
    setSearchTerm(value);
  };

  const handleSearchFocus = () => {
    if (searchInputRef.current && searchInputRef.current.value.includes('@')) {
      searchInputRef.current.value = '';
      setSearchTerm('');
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  const sortRepos = (repos: GitHubRepo[]) => {
    return [...repos].sort((a, b) => {
      switch (sortBy) {
        case 'stars':
          return b.stargazers_count - a.stargazers_count;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'updated':
        default:
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      }
    });
  };

  const filteredPublicRepos = sortRepos(publicRepos.filter(repo => {
    const matchesSearch = repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (repo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesLanguage = selectedLanguage === '' || repo.language === selectedLanguage;
    return matchesSearch && matchesLanguage;
  }));

  const filteredPrivateRepos = sortRepos(privateRepos.filter(repo => {
    const matchesSearch = repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (repo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesLanguage = selectedLanguage === '' || repo.language === selectedLanguage;
    return matchesSearch && matchesLanguage;
  }));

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

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) return `${diffInDays}d ago`;
    const diffInMonths = Math.floor(diffInDays / 30);
    return `${diffInMonths}mo ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center cyber-grid">
        <div className="animated-bg" />
        <div className="text-center relative z-10">
          <motion.div 
            className="w-20 h-20 rounded-2xl glass-ultra glow-intense flex items-center justify-center mx-auto mb-8"
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 180, 360]
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Zap className="w-10 h-10 text-blue-400" />
          </motion.div>
          <motion.p 
            className="text-gray-300 text-xl font-medium"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Loading your repositories...
          </motion.p>
          <p className="text-gray-500 text-sm mt-2">Analyzing your GitHub profile</p>
        </div>
      </div>
    );
  }

  if (selectedRepo) {
    return (
      <RepositoryAnalysis 
        repo={selectedRepo} 
        user={user} 
        onBack={handleBackToRepos}
        onLogout={onLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />
      
      {/* Premium Header */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-20 px-8">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl glass-ultra glow-electric flex items-center justify-center">
                <Zap className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">STACKS</h1>
                <p className="text-xs text-gray-400 font-medium">Repository Intelligence</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            {/* User Profile */}
            <div className="flex items-center gap-4">
              <img
                src={user.avatar_url}
                alt={user.name || user.login}
                className="w-10 h-10 rounded-xl ring-2 ring-blue-400/50"
              />
              <div className="hidden sm:block">
                <div className="text-white font-bold text-sm">{user.name || user.login}</div>
                <div className="text-gray-400 text-xs flex items-center gap-2">
                  <Users className="w-3 h-3" />
                  {user.followers} followers
                </div>
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic">
                <Bell className="w-4 h-4 text-gray-400" />
              </button>
              
              <button className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic">
                <Settings className="w-4 h-4 text-gray-400" />
              </button>
              
              <button
                onClick={onLogout}
                className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
              >
                <LogOut className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 py-12 relative z-10">
        {/* Hero Stats Section */}
        <motion.div 
          className="prismatic rounded-3xl p-10 glow-intense mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="text-center mb-10">
            <h2 className="text-5xl font-black text-white mb-4">
              Your Development Universe
            </h2>
            <p className="text-gray-300 text-xl font-medium">
              Discover insights, patterns, and opportunities in your code
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { 
                icon: BookOpen, 
                label: "Repositories", 
                value: publicRepos.length + privateRepos.length,
                color: "from-blue-400 to-cyan-400",
                trend: "+12%"
              },
              { 
                icon: Star, 
                label: "Total Stars", 
                value: repoStats?.totalStars || 0,
                color: "from-yellow-400 to-orange-400",
                trend: "+8%"
              },
              { 
                icon: GitFork, 
                label: "Total Forks", 
                value: repoStats?.totalForks || 0,
                color: "from-green-400 to-emerald-400",
                trend: "+15%"
              },
              { 
                icon: Code, 
                label: "Languages", 
                value: Object.keys(repoStats?.languages || {}).length,
                color: "from-purple-400 to-pink-400",
                trend: "+3"
              }
            ].map((stat, index) => (
              <motion.div
                key={index}
                className="text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-4 glow-neon`}>
                  <stat.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-4xl font-black text-white mb-2">{stat.value}</div>
                <div className="text-gray-400 font-medium mb-1">{stat.label}</div>
                <div className="text-green-400 text-sm font-bold flex items-center justify-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {stat.trend}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Advanced Controls */}
        <motion.div 
          className="glass-strong p-8 rounded-2xl glow-electric mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search repositories..."
                value={searchTerm}
                onChange={handleSearchChange}
                onFocus={handleSearchFocus}
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
                data-form-type="other"
                data-lpignore="true"
                className="w-full pl-12 pr-4 py-4 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none font-medium text-lg"
              />
            </div>
            
            {/* Filters */}
            <div className="flex gap-4">
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="px-6 py-4 glass rounded-xl text-white border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none font-medium"
              >
                <option value="">All Languages</option>
                {repoStats && Object.keys(repoStats.languages).map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-6 py-4 glass rounded-xl text-white border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none font-medium"
              >
                <option value="updated">Recently Updated</option>
                <option value="stars">Most Stars</option>
                <option value="name">Name</option>
              </select>
              
              {/* View Mode Toggle */}
              <div className="flex gap-2 p-1 glass rounded-xl">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 rounded-lg transition-all ${
                    viewMode === 'grid' 
                      ? 'bg-blue-500/20 text-blue-400' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 rounded-lg transition-all ${
                    viewMode === 'list' 
                      ? 'bg-blue-500/20 text-blue-400' 
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Repository Sections */}
        <div className="space-y-12">
          {/* Public Repositories */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center glow-neon">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Public Repositories</h3>
                  <p className="text-gray-400">Open source contributions and projects</p>
                </div>
              </div>
              <span className="text-gray-400 bg-gray-800/50 px-4 py-2 rounded-full text-sm font-medium">
                {filteredPublicRepos.length} repositories
              </span>
            </div>
            
            {/* FIXED: Added scroll container with max height */}
            <div className="max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              <div className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                : "space-y-4"
              }>
                <AnimatePresence>
                  {filteredPublicRepos.map((repo, index) => (
                    <motion.div
                      key={repo.id}
                      onClick={() => handleRepoSelect(repo)}
                      className={`prismatic p-6 rounded-2xl hover:bg-blue-500/5 transition-all duration-300 magnetic cursor-pointer border hover:border-blue-400/30 group ${
                        viewMode === 'list' ? 'flex items-center gap-6' : ''
                      }`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      layout
                    >
                      {viewMode === 'grid' ? (
                        <>
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <h4 className="font-bold text-blue-400 hover:text-blue-300 text-lg group-hover:text-blue-300 transition-colors">
                                  {repo.name}
                                </h4>
                                {repo.fork && <GitFork className="w-4 h-4 text-gray-500" />}
                              </div>
                              {repo.description && (
                                <p className="text-gray-400 text-sm mb-4 line-clamp-2">{repo.description}</p>
                              )}
                            </div>
                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-400 transition-colors" />
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm text-gray-400">
                              {repo.language && (
                                <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                                  <span className="font-medium">{repo.language}</span>
                                </div>
                              )}
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-400" />
                                <span className="font-medium">{repo.stargazers_count}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <GitFork className="w-4 h-4 text-blue-400" />
                                <span className="font-medium">{repo.forks_count}</span>
                              </div>
                            </div>
                            <span className="text-xs text-gray-500 font-medium">
                              {getTimeAgo(repo.updated_at)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-bold text-blue-400 hover:text-blue-300 text-lg">
                                {repo.name}
                              </h4>
                              {repo.fork && <GitFork className="w-4 h-4 text-gray-500" />}
                              {repo.language && (
                                <div className="flex items-center gap-2">
                                  <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                                  <span className="text-sm text-gray-400 font-medium">{repo.language}</span>
                                </div>
                              )}
                            </div>
                            {repo.description && (
                              <p className="text-gray-400 text-sm">{repo.description}</p>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-6 text-sm text-gray-400">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400" />
                              <span className="font-medium">{repo.stargazers_count}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <GitFork className="w-4 h-4 text-blue-400" />
                              <span className="font-medium">{repo.forks_count}</span>
                            </div>
                            <span className="font-medium">{getTimeAgo(repo.updated_at)}</span>
                          </div>
                          
                          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-400 transition-colors" />
                        </>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.section>

          {/* Private Repositories */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">Private Repositories</h3>
                  <p className="text-gray-400">Your private projects and experiments</p>
                </div>
              </div>
              {privateRepos.length > 0 && (
                <span className="text-gray-400 bg-gray-800/50 px-4 py-2 rounded-full text-sm font-medium">
                  {filteredPrivateRepos.length} repositories
                </span>
              )}
            </div>
            
            {privateRepos.length === 0 ? (
              <div className="prismatic rounded-2xl p-12 text-center">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-400/20 to-pink-400/20 flex items-center justify-center mx-auto mb-6">
                  <Lock className="w-10 h-10 text-purple-400" />
                </div>
                <h4 className="text-2xl font-bold text-white mb-4">Unlock Private Access</h4>
                <p className="text-gray-400 mb-8 text-lg max-w-md mx-auto">
                  Connect your GitHub Personal Access Token to analyze private repositories and get deeper insights
                </p>
                
                {!showPrivateInput ? (
                  <button
                    onClick={() => setShowPrivateInput(true)}
                    className="px-8 py-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button text-lg"
                  >
                    <Key className="w-5 h-5 inline mr-3" />
                    Connect GitHub Token
                  </button>
                ) : (
                  <div className="max-w-md mx-auto space-y-6">
                    <input
                      type="password"
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                      value={privateToken}
                      onChange={(e) => setPrivateToken(e.target.value)}
                      autoComplete="new-password"
                      data-form-type="other"
                      data-lpignore="true"
                      className="w-full px-6 py-4 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none font-medium text-lg"
                    />
                    <div className="flex gap-4">
                      <button
                        onClick={loadPrivateRepos}
                        disabled={!privateToken}
                        className="flex-1 py-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl font-bold text-white disabled:opacity-50 hover:scale-105 transition-transform morph-button"
                      >
                        Connect & Analyze
                      </button>
                      <button
                        onClick={() => {
                          setShowPrivateInput(false);
                          setPrivateToken('');
                        }}
                        className="px-6 py-4 glass rounded-xl text-gray-400 hover:text-white transition-colors magnetic"
                      >
                        Cancel
                      </button>
                    </div>
                    <div className="text-gray-500 text-sm">
                      <p className="font-medium mb-2">🔒 Your token enables:</p>
                      <ul className="text-xs space-y-1">
                        <li>• Access to private repositories</li>
                        <li>• Advanced code analysis</li>
                        <li>• Detailed commit insights</li>
                        <li>• Team collaboration metrics</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                <div className={viewMode === 'grid' 
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
                  : "space-y-4"
                }>
                  <AnimatePresence>
                    {filteredPrivateRepos.map((repo, index) => (
                      <motion.div
                        key={repo.id}
                        onClick={() => handleRepoSelect(repo)}
                        className={`prismatic p-6 rounded-2xl hover:bg-purple-500/5 transition-all duration-300 magnetic cursor-pointer border hover:border-purple-400/30 group ${
                          viewMode === 'list' ? 'flex items-center gap-6' : ''
                        }`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        layout
                      >
                        {viewMode === 'grid' ? (
                          <>
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-3">
                                  <h4 className="font-bold text-purple-400 hover:text-purple-300 text-lg group-hover:text-purple-300 transition-colors">
                                    {repo.name}
                                  </h4>
                                  <Lock className="w-4 h-4 text-purple-500" />
                                </div>
                                {repo.description && (
                                  <p className="text-gray-400 text-sm mb-4 line-clamp-2">{repo.description}</p>
                                )}
                              </div>
                              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-purple-400 transition-colors" />
                            </div>
                            
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4 text-sm text-gray-400">
                                {repo.language && (
                                  <div className="flex items-center gap-2">
                                    <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                                    <span className="font-medium">{repo.language}</span>
                                  </div>
                                )}
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 text-yellow-400" />
                                  <span className="font-medium">{repo.stargazers_count}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <GitFork className="w-4 h-4 text-purple-400" />
                                  <span className="font-medium">{repo.forks_count}</span>
                                </div>
                              </div>
                              <span className="text-xs text-gray-500 font-medium">
                                {getTimeAgo(repo.updated_at)}
                              </span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="font-bold text-purple-400 hover:text-purple-300 text-lg">
                                  {repo.name}
                                </h4>
                                <Lock className="w-4 h-4 text-purple-500" />
                                {repo.language && (
                                  <div className="flex items-center gap-2">
                                    <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                                    <span className="text-sm text-gray-400 font-medium">{repo.language}</span>
                                  </div>
                                )}
                              </div>
                              {repo.description && (
                                <p className="text-gray-400 text-sm">{repo.description}</p>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-6 text-sm text-gray-400">
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-400" />
                                <span className="font-medium">{repo.stargazers_count}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <GitFork className="w-4 h-4 text-purple-400" />
                                <span className="font-medium">{repo.forks_count}</span>
                              </div>
                              <span className="font-medium">{getTimeAgo(repo.updated_at)}</span>
                            </div>
                            
                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-purple-400 transition-colors" />
                          </>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </motion.section>
        </div>

        {/* Quick Actions Footer */}
        <motion.div 
          className="mt-16 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div className="glass-strong rounded-2xl p-8">
            <h3 className="text-xl font-bold text-white mb-4">Ready to dive deeper?</h3>
            <p className="text-gray-400 mb-6">
              Select any repository above to unlock AI-powered insights, code analysis, and optimization recommendations
            </p>
            <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-blue-400" />
                <span>AI Analysis</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-400" />
                <span>Code Insights</span>
              </div>
              <div className="flex items-center gap-2">
                <Rocket className="w-4 h-4 text-green-400" />
                <span>Optimization Tips</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;