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
  Gauge
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
import { githubService } from '../services/github';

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

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ 
  repo, 
  user, 
  onBack, 
  onLogout 
}) => {
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'code' | 'activity' | 'insights'>('overview');

  useEffect(() => {
    loadRepositoryAnalysis();
  }, [repo.full_name]);

  const loadRepositoryAnalysis = async () => {
    try {
      setLoading(true);
      
      // Fetch real repository data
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
        codeFrequency: [], // Will implement with real data
        issues,
        pullRequests,
        branches,
        releases: [] // Will implement with real data
      });
    } catch (error) {
      console.error('Failed to load repository analysis:', error);
    } finally {
      setLoading(false);
    }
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
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'code', label: 'Code Analysis', icon: Code },
                { id: 'activity', label: 'Activity', icon: Activity },
                { id: 'insights', label: 'Insights', icon: Brain }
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

            {/* Language Breakdown */}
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

              {/* Recent Activity */}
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
          </div>
        )}

        {/* Other tabs will be implemented with real functionality */}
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
            <Brain className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-white mb-4">AI Insights</h3>
            <p className="text-gray-400 text-lg">
              Intelligent code insights coming next...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepositoryAnalysis;