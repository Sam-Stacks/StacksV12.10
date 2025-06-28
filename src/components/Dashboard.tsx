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
  Target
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

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center cyber-grid">
        <div className="animated-bg" />
        <div className="text-center relative z-10">
          <div className="liquid-loader mx-auto mb-8" />
          <p className="text-gray-300 text-xl font-medium">
            Analyzing your digital DNA...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black cyber-grid">
      {/* RESTORED: Beautiful animated background */}
      <div className="animated-bg" />
      
      {/* Header - STABLE */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl glass-strong glow-electric flex items-center justify-center">
                  <Zap className="w-6 h-6 text-blue-400" />
                </div>
                <h1 className="text-2xl font-black text-white">STACKS</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={user.avatar_url}
                    alt={user.name || user.login}
                    className="w-12 h-12 rounded-2xl ring-2 ring-blue-400"
                  />
                </div>
                <div>
                  <div className="text-white font-bold">{user.name || user.login}</div>
                  <div className="text-gray-400 text-sm">@{user.login}</div>
                </div>
              </div>
              
              <button
                onClick={onLogout}
                className="p-3 glass rounded-2xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
              >
                <LogOut className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10">
        {/* User profile section - STABLE */}
        <div className="prismatic rounded-3xl p-10 mb-12 glow-intense">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-shrink-0">
              <div className="relative">
                <img
                  src={user.avatar_url}
                  alt={user.name || user.login}
                  className="w-32 h-32 rounded-3xl ring-4 ring-blue-400"
                />
              </div>
            </div>
            
            <div className="flex-1">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6 mb-6">
                <div>
                  <h2 className="text-4xl font-black text-white mb-2">
                    {user.name || user.login}
                  </h2>
                  <p className="text-gray-400 text-lg font-medium">@{user.login}</p>
                </div>
                
                <div className="grid grid-cols-3 gap-8">
                  {[
                    { value: user.public_repos, label: "Repositories", color: "from-blue-400 to-cyan-400", icon: BookOpen },
                    { value: user.followers, label: "Followers", color: "from-green-400 to-emerald-400", icon: Users },
                    { value: user.following, label: "Following", color: "from-purple-400 to-pink-400", icon: Target }
                  ].map((stat, index) => (
                    <div
                      key={index}
                      className="text-center glass rounded-2xl p-4 magnetic"
                    >
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-2 glow-neon`}>
                        <stat.icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="text-3xl font-bold text-white">{stat.value}</div>
                      <div className="text-sm text-gray-400 font-medium">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              
              {user.bio && (
                <p className="text-gray-300 mb-6 text-lg font-medium">
                  {user.bio}
                </p>
              )}
              
              <div className="flex flex-wrap gap-6 text-gray-400">
                {[
                  { icon: Building, text: user.company },
                  { icon: MapPin, text: user.location },
                  { icon: LinkIcon, text: user.blog, isLink: true },
                  { icon: Calendar, text: `Joined ${formatDate(user.created_at)}` }
                ].filter(item => item.text).map((item, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-2 glass rounded-xl px-4 py-2 magnetic"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.isLink ? (
                      <a href={item.text} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline font-medium">
                        {item.text}
                      </a>
                    ) : (
                      <span className="font-medium">{item.text}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Stats overview - STABLE */}
        {repoStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {[
              { icon: BookOpen, label: "Total Repos", value: repoStats.totalRepos, color: "from-blue-400 to-cyan-400" },
              { icon: Star, label: "Total Stars", value: repoStats.totalStars, color: "from-yellow-400 to-orange-400" },
              { icon: GitFork, label: "Total Forks", value: repoStats.totalForks, color: "from-green-400 to-emerald-400" },
              { icon: Code, label: "Top Language", value: repoStats.topLanguage, color: "from-purple-400 to-pink-400", isText: true }
            ].map((stat, index) => (
              <div
                key={index}
                className="prismatic p-8 rounded-3xl magnetic"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center glow-neon`}>
                    <stat.icon className="w-7 h-7 text-white" />
                  </div>
                  <span className="text-gray-400 font-medium">{stat.label}</span>
                </div>
                <div className="text-4xl font-black text-white">
                  {stat.isText ? stat.value : stat.value.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search and filters - STABLE */}
        <div className="glass-strong p-8 rounded-3xl mb-12 glow-electric">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search repositories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 glass rounded-2xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none text-lg font-medium"
              />
            </div>
            
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="px-6 py-4 glass rounded-2xl text-white border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none text-lg font-medium"
            >
              <option value="">All Languages</option>
              {repoStats && Object.keys(repoStats.languages).map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Main content grid - STABLE */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
          {/* Public repositories */}
          <div className="prismatic rounded-3xl p-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center glow-neon">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">Public Repositories</h3>
              <span className="text-gray-400 bg-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                {filteredPublicRepos.length}
              </span>
            </div>
            
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {filteredPublicRepos.map((repo) => (
                <div
                  key={repo.id}
                  className="glass p-6 rounded-2xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-bold text-blue-400 text-lg">{repo.name}</h4>
                        {repo.private && <Lock className="w-4 h-4 text-gray-400" />}
                      </div>
                      {repo.description && (
                        <p className="text-gray-400 mb-3 font-medium">{repo.description}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6 text-sm text-gray-400">
                      {repo.language && (
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                          <span className="font-medium">{repo.language}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4" />
                        <span className="font-medium">{repo.stargazers_count}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <GitFork className="w-4 h-4" />
                        <span className="font-medium">{repo.forks_count}</span>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded font-medium">
                      {formatDate(repo.updated_at)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Private repositories - STABLE, no movement away from cursor */}
          <div className="prismatic rounded-3xl p-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white">Private Repositories</h3>
              {privateRepos.length > 0 && (
                <span className="text-gray-400 bg-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                  {privateRepos.length}
                </span>
              )}
            </div>
            
            {privateRepos.length === 0 ? (
              <div className="text-center py-12">
                <Lock className="w-20 h-20 text-gray-600 mx-auto mb-6" />
                <h4 className="text-2xl font-bold text-white mb-4">Unlock the Vault</h4>
                <p className="text-gray-400 mb-8 text-lg font-medium">
                  Enter your GitHub Personal Access Token to access private repositories
                </p>
                
                {!showPrivateInput ? (
                  <button
                    onClick={() => setShowPrivateInput(true)}
                    className="px-8 py-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                  >
                    <Key className="w-5 h-5 inline mr-3" />
                    Add Access Token
                  </button>
                ) : (
                  <div className="space-y-6">
                    <input
                      type="password"
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                      value={privateToken}
                      onChange={(e) => setPrivateToken(e.target.value)}
                      className="w-full px-6 py-4 glass rounded-2xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none text-lg font-medium"
                    />
                    <div className="flex gap-4">
                      <button
                        onClick={loadPrivateRepos}
                        disabled={!privateToken}
                        className="flex-1 py-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl font-bold text-white disabled:opacity-50 hover:scale-105 transition-transform morph-button"
                      >
                        Analyze Private Repos
                      </button>
                      <button
                        onClick={() => setShowPrivateInput(false)}
                        className="px-6 py-4 glass rounded-2xl text-gray-400 hover:text-white transition-colors magnetic"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="mt-8 glass p-6 rounded-2xl">
                  <div className="flex items-start gap-4 text-gray-400">
                    <Info className="w-5 h-5 mt-1 flex-shrink-0 text-blue-400" />
                    <div className="text-left">
                      <p className="font-semibold mb-2 text-white">Why we need a token:</p>
                      <ul className="text-sm space-y-1 font-medium">
                        <li>• Access your private repositories securely</li>
                        <li>• Perform detailed repository analytics</li>
                        <li>• Token is stored locally and never sent to our servers</li>
                        <li>• Full control over permissions and access</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {privateRepos.map((repo) => (
                  <div
                    key={repo.id}
                    className="glass p-6 rounded-2xl hover:bg-gray-700/20 transition-all duration-300 magnetic"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-bold text-purple-400 text-lg">{repo.name}</h4>
                          <Lock className="w-4 h-4 text-gray-400" />
                        </div>
                        {repo.description && (
                          <p className="text-gray-400 mb-3 font-medium">{repo.description}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6 text-sm text-gray-400">
                        {repo.language && (
                          <div className="flex items-center gap-2">
                            <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${getLanguageColor(repo.language)}`} />
                            <span className="font-medium">{repo.language}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4" />
                          <span className="font-medium">{repo.stargazers_count}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <GitFork className="w-4 h-4" />
                          <span className="font-medium">{repo.forks_count}</span>
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 bg-gray-800 px-2 py-1 rounded font-medium">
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