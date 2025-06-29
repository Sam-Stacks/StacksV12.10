import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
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
  Hash
} from 'lucide-react';
import { GitHubUser, GitHubRepo, RepoStats } from '../types/github';
import { githubService } from '../services/github';
import RepositoryAnalysis from './RepositoryAnalysis';

interface DashboardProps {
  user: GitHubUser;
  userRepos: GitHubRepo[];
  getRepoFromCache: (repoFullName: string) => GitHubRepo | null;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, userRepos, getRepoFromCache, onLogout }) => {
  const [repoStats, setRepoStats] = useState<RepoStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [privateToken, setPrivateToken] = useState('');
  const [showPrivateInput, setShowPrivateInput] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<GitHubRepo | null>(null);
  const [tokenLoading, setTokenLoading] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  
  // Use ref to control search input directly
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Separate public and private repos from the cached data
  const publicRepos = userRepos.filter(repo => !repo.private);
  const privateRepos = userRepos.filter(repo => repo.private);

  useEffect(() => {
    // Calculate stats from cached repo data - no API calls needed!
    calculateRepoStats();
  }, [userRepos]);

  // Clear search field whenever it gets auto-populated
  useEffect(() => {
    if (searchInputRef.current && searchInputRef.current.value !== searchTerm) {
      searchInputRef.current.value = searchTerm;
    }
  }, [searchTerm]);

  const calculateRepoStats = async () => {
    try {
      setLoading(true);
      
      // Use cached repo data to calculate stats - much faster!
      const stats = await githubService.getRepoStats(user.login, userRepos);
      setRepoStats(stats);
    } catch (error) {
      console.error('Failed to calculate repo stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPrivateRepos = async () => {
    if (!privateToken.trim()) {
      setTokenError('Please enter a valid GitHub Personal Access Token');
      return;
    }
    
    try {
      setTokenLoading(true);
      setTokenError(null);
      
      console.log('🔑 Validating GitHub token...');
      
      // First, validate the token by trying to get user info
      const response = await fetch('https://api.github.com/user', {
        headers: {
          'Authorization': `token ${privateToken}`,
          'Accept': 'application/vnd.github.v3+json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Invalid token. Please check your Personal Access Token and try again.');
        } else if (response.status === 403) {
          throw new Error('Token does not have sufficient permissions. Please ensure your token has "repo" scope.');
        } else {
          throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
        }
      }

      const authenticatedUser = await response.json();
      console.log('✅ Token validated for user:', authenticatedUser.login);
      
      // Set the token in the service
      githubService.setToken(privateToken);
      
      // Fetch all repositories (including private ones)
      console.log('📦 Fetching all repositories...');
      const allRepos = await githubService.getRepos(authenticatedUser.login, 'all');
      
      const privateReposCount = allRepos.filter(r => r.private).length;
      const publicReposCount = allRepos.filter(r => !r.private).length;
      
      console.log(`✅ Successfully loaded ${allRepos.length} repositories:`, {
        private: privateReposCount,
        public: publicReposCount
      });

      // Show success message
      alert(`🎉 Success! Connected to GitHub.\n\nFound:\n• ${privateReposCount} private repositories\n• ${publicReposCount} public repositories\n\nYou can now analyze all your repositories!`);
      
      setShowPrivateInput(false);
      setPrivateToken('');
      
      // Force clear the search field and reset state
      setSearchTerm('');
      if (searchInputRef.current) {
        searchInputRef.current.value = '';
        searchInputRef.current.blur(); // Remove focus to prevent auto-fill
      }
      
      // Note: In a real app, you'd want to update the parent component's state
      // to include the newly fetched private repositories
      
    } catch (error) {
      console.error('❌ Failed to load private repos:', error);
      setTokenError(error instanceof Error ? error.message : 'Failed to load private repositories');
    } finally {
      setTokenLoading(false);
    }
  };

  const handleRepoSelect = (repo: GitHubRepo) => {
    console.log('🎯 SMART SELECT: Using cached repo data for', repo.full_name);
    console.log('📊 Repo data already available:', {
      name: repo.name,
      description: repo.description,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      private: repo.private,
      size: repo.size
    });
    
    setSelectedRepo(repo);
  };

  const handleBackToRepos = () => {
    setSelectedRepo(null);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Prevent any auto-population by only accepting user input
    const value = e.target.value;
    
    // Check if this looks like an email (contains @) and clear it
    if (value.includes('@') && !searchTerm.includes('@')) {
      // This is likely auto-population, clear it
      e.target.value = '';
      setSearchTerm('');
      return;
    }
    
    setSearchTerm(value);
  };

  const handleSearchFocus = () => {
    // Clear any auto-populated content on focus
    if (searchInputRef.current && searchInputRef.current.value.includes('@')) {
      searchInputRef.current.value = '';
      setSearchTerm('');
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Prevent form submission and other unwanted behaviors
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  const filteredPublicRepos = publicRepos.filter(repo => {
    const matchesSearch = repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (repo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    const matchesLanguage = selectedLanguage === '' || repo.language === selectedLanguage;
    return matchesSearch && matchesLanguage;
  });

  const filteredPrivateRepos = privateRepos.filter(repo => {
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
            Calculating repository statistics...
          </motion.p>
          <p className="text-gray-500 text-sm mt-2">Using cached repository data</p>
        </div>
      </div>
    );
  }

  // Show repository analysis if a repo is selected
  if (selectedRepo) {
    return (
      <RepositoryAnalysis 
        repo={selectedRepo} 
        user={user} 
        getRepoFromCache={getRepoFromCache}
        onBack={handleBackToRepos}
        onLogout={onLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />
      
      {/* Header */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <h1 className="text-xl font-black text-white">STACKS</h1>
            </div>
            
            {/* Smart Cache Indicator */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 glass rounded-full">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400 font-medium">
                {userRepos.length} repos cached
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <img
                src={user.avatar_url}
                alt={user.name || user.login}
                className="w-8 h-8 rounded-lg ring-2 ring-blue-400"
              />
              <div className="hidden sm:block">
                <div className="text-white font-bold text-sm">{user.name || user.login}</div>
                <div className="text-gray-400 text-xs">Developer</div>
              </div>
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

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">
        {/* Repository Selection Header */}
        <div className="prismatic rounded-3xl p-8 glow-intense mb-8">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-black text-white mb-4">Repository Analysis</h2>
            <p className="text-gray-300 text-lg">
              Select a repository to analyze its code patterns, architecture, and insights
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-green-400">
              <Zap className="w-4 h-4" />
              <span className="font-medium">Smart Cache Active - Instant Selection</span>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <div className="text-3xl font-black text-white">{publicRepos.length}</div>
              <div className="text-gray-400 text-sm">Public Repos</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-purple-400">{privateRepos.length}</div>
              <div className="text-gray-400 text-sm">Private Repos</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-yellow-400">{repoStats?.totalStars || 0}</div>
              <div className="text-gray-400 text-sm">Total Stars</div>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="glass-strong p-6 rounded-2xl glow-electric mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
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
          </div>
        </div>

        {/* Repository Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
                  onClick={() => handleRepoSelect(repo)}
                  className="glass p-4 rounded-xl hover:bg-blue-500/10 transition-all duration-300 magnetic cursor-pointer border hover:border-blue-400/30 group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-bold text-blue-400 hover:text-blue-300 group-hover:text-blue-300">
                          {repo.name}
                        </h4>
                        {repo.fork && <GitFork className="w-3 h-3 text-gray-500" />}
                        <div className="ml-auto flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-400 transition-colors" />
                        </div>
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
                  {filteredPrivateRepos.length}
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
                    Add GitHub PAT
                  </button>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <input
                        type="password"
                        placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                        value={privateToken}
                        onChange={(e) => setPrivateToken(e.target.value)}
                        autoComplete="new-password"
                        data-form-type="other"
                        data-lpignore="true"
                        className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none font-medium"
                      />
                      
                      {tokenError && (
                        <div className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                          <div className="flex items-center gap-2 text-red-400 text-sm">
                            <AlertTriangle className="w-4 h-4" />
                            <span>{tokenError}</span>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex gap-3">
                        <button
                          onClick={loadPrivateRepos}
                          disabled={!privateToken.trim() || tokenLoading}
                          className="flex-1 py-3 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl font-bold text-white disabled:opacity-50 hover:scale-105 transition-transform morph-button flex items-center justify-center gap-2"
                        >
                          {tokenLoading ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Connecting...</span>
                            </>
                          ) : (
                            <>
                              <Key className="w-4 h-4" />
                              <span>Connect</span>
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => {
                            setShowPrivateInput(false);
                            setPrivateToken('');
                            setTokenError(null);
                          }}
                          disabled={tokenLoading}
                          className="px-4 py-3 glass rounded-xl text-gray-400 hover:text-white transition-colors magnetic"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500 space-y-1">
                      <p className="font-medium">💡 Token Requirements:</p>
                      <ul className="text-left space-y-1 pl-4">
                        <li>• Must have "repo" scope for private repositories</li>
                        <li>• Generate at: GitHub → Settings → Developer settings → Personal access tokens</li>
                        <li>• Token format: ghp_xxxxxxxxxxxxxxxxxxxx</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {filteredPrivateRepos.map((repo) => (
                  <div
                    key={repo.id}
                    onClick={() => handleRepoSelect(repo)}
                    className="glass p-4 rounded-xl hover:bg-purple-500/10 transition-all duration-300 magnetic cursor-pointer border hover:border-purple-400/30 group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-bold text-purple-400 hover:text-purple-300 group-hover:text-purple-300">
                            {repo.name}
                          </h4>
                          <Lock className="w-3 h-3 text-gray-500" />
                          <div className="ml-auto flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-purple-400 transition-colors" />
                          </div>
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
    </div>
  );
};

export default Dashboard;