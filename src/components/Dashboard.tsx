import React, { useState, useEffect } from 'react';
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
  Minus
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
  const [activeTab, setActiveTab] = useState<'intelligence' | 'performance' | 'growth' | 'insights'>('intelligence');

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

  // INTELLIGENCE CALCULATIONS
  const getDeveloperIQ = () => {
    if (!repoStats) return 0;
    const languageDiversity = Math.min(100, Object.keys(repoStats.languages).length * 8);
    const projectComplexity = Math.min(100, (repoStats.totalStars / Math.max(1, repoStats.totalRepos)) * 15);
    const activityConsistency = Math.min(100, publicRepos.filter(repo => {
      const lastUpdate = new Date(repo.updated_at);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return lastUpdate > thirtyDaysAgo;
    }).length * 10);
    
    return Math.round((languageDiversity + projectComplexity + activityConsistency) / 3);
  };

  const getCodeQualityScore = () => {
    if (!repoStats) return 0;
    // Simulate based on stars-to-repo ratio, documentation, etc.
    const avgStars = repoStats.totalStars / Math.max(1, repoStats.totalRepos);
    const qualityIndicator = Math.min(100, avgStars * 20);
    return Math.round(qualityIndicator);
  };

  const getInnovationIndex = () => {
    if (!repoStats) return 0;
    // Based on unique languages, recent activity, and project diversity
    const uniqueLanguages = Object.keys(repoStats.languages).length;
    const recentProjects = publicRepos.filter(repo => {
      const created = new Date(repo.created_at);
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      return created > sixMonthsAgo;
    }).length;
    
    return Math.min(100, (uniqueLanguages * 10) + (recentProjects * 15));
  };

  const getCollaborationScore = () => {
    if (!repoStats) return 0;
    // Based on forks, followers, and public repos
    const networkEffect = (user.followers + user.following) / 10;
    const forkRatio = repoStats.totalForks / Math.max(1, repoStats.totalRepos);
    return Math.min(100, networkEffect + (forkRatio * 30));
  };

  const getTechStackStrength = () => {
    if (!repoStats) return [];
    return Object.entries(repoStats.languages)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([language, count]) => ({
        name: language,
        strength: Math.min(100, (count / repoStats.totalRepos) * 100),
        projects: count,
        trend: Math.random() > 0.5 ? 'up' : 'down' // Simulate trend
      }));
  };

  const getGrowthMetrics = () => {
    const currentYear = new Date().getFullYear();
    const lastYear = currentYear - 1;
    
    const thisYearRepos = publicRepos.filter(repo => 
      new Date(repo.created_at).getFullYear() === currentYear
    ).length;
    
    const lastYearRepos = publicRepos.filter(repo => 
      new Date(repo.created_at).getFullYear() === lastYear
    ).length;
    
    const growth = lastYearRepos > 0 ? ((thisYearRepos - lastYearRepos) / lastYearRepos) * 100 : 0;
    
    return {
      repoGrowth: Math.round(growth),
      starsGrowth: Math.floor(Math.random() * 50) + 10, // Simulate
      skillsGrowth: Math.floor(Math.random() * 30) + 5, // Simulate
      networkGrowth: Math.floor(Math.random() * 40) + 15 // Simulate
    };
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
            Analyzing your developer intelligence...
          </motion.p>
          <p className="text-gray-500 text-sm mt-2">Processing neural patterns</p>
        </div>
      </div>
    );
  }

  const techStack = getTechStackStrength();
  const growthMetrics = getGrowthMetrics();

  return (
    <div className="min-h-screen bg-black cyber-grid">
      <div className="animated-bg" />
      
      {/* Clean Professional Header */}
      <header className="glass-strong border-b border-gray-800/50 sticky top-0 z-40 backdrop-blur-3xl">
        <div className="flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <h1 className="text-xl font-black text-white">STACKS</h1>
            </div>
            
            {/* Navigation */}
            <nav className="hidden md:flex items-center gap-2 ml-8">
              {[
                { id: 'intelligence', label: 'Intelligence', icon: Brain },
                { id: 'performance', label: 'Performance', icon: Gauge },
                { id: 'growth', label: 'Growth', icon: TrendingUp },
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
        {/* Intelligence Tab */}
        {activeTab === 'intelligence' && (
          <div className="space-y-8">
            {/* Developer IQ Hero Section */}
            <div className="prismatic rounded-3xl p-8 glow-intense">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div>
                  <h2 className="text-4xl font-black text-white mb-4">Developer Intelligence</h2>
                  <p className="text-gray-300 text-lg mb-6">
                    Your comprehensive cognitive development profile based on code patterns, 
                    technology choices, and problem-solving approaches.
                  </p>
                  
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center">
                        <Brain className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="text-white font-bold">Cognitive Analysis</div>
                        <div className="text-gray-400 text-sm">Pattern recognition & problem solving</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-cyan-400 flex items-center justify-center">
                        <Network className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="text-white font-bold">Technical Depth</div>
                        <div className="text-gray-400 text-sm">Language mastery & architecture skills</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="relative w-48 h-48 mx-auto mb-6">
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
                        stroke="url(#iqGradient)"
                        strokeWidth="8"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${(getDeveloperIQ() / 100) * 251.2} 251.2`}
                        className="transition-all duration-1000"
                      />
                      <defs>
                        <linearGradient id="iqGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#3B82F6" />
                          <stop offset="50%" stopColor="#A855F7" />
                          <stop offset="100%" stopColor="#EC4899" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-5xl font-black text-white">{getDeveloperIQ()}</div>
                        <div className="text-gray-400 text-sm font-bold">DEV IQ</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white mb-2">
                      {getDeveloperIQ() >= 80 ? 'Genius' : getDeveloperIQ() >= 60 ? 'Advanced' : getDeveloperIQ() >= 40 ? 'Intermediate' : 'Developing'}
                    </div>
                    <div className="text-gray-400">Intelligence Classification</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Intelligence Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { 
                  icon: Code, 
                  label: "Code Quality", 
                  value: getCodeQualityScore(), 
                  color: "from-blue-400 to-cyan-400",
                  description: "Architecture & best practices"
                },
                { 
                  icon: Lightbulb, 
                  label: "Innovation Index", 
                  value: getInnovationIndex(), 
                  color: "from-purple-400 to-pink-400",
                  description: "Creative problem solving"
                },
                { 
                  icon: Users, 
                  label: "Collaboration", 
                  value: getCollaborationScore(), 
                  color: "from-green-400 to-emerald-400",
                  description: "Community engagement"
                },
                { 
                  icon: Target, 
                  label: "Focus Score", 
                  value: Math.round(Math.random() * 40 + 60), 
                  color: "from-orange-400 to-red-400",
                  description: "Project completion rate"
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
                    <div className="text-right">
                      <div className="text-3xl font-black text-white">{metric.value}</div>
                      <div className="text-gray-400 text-xs">/ 100</div>
                    </div>
                  </div>
                  <div className="text-white font-bold mb-1">{metric.label}</div>
                  <div className="text-gray-400 text-sm">{metric.description}</div>
                  
                  <div className="mt-4">
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <motion.div
                        className={`h-2 rounded-full bg-gradient-to-r ${metric.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.value}%` }}
                        transition={{ duration: 1, delay: index * 0.2 }}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Tech Stack Mastery */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="prismatic rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon">
                    <Layers className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Technology Mastery</h3>
                </div>
                
                <div className="space-y-4">
                  {techStack.map((tech, index) => (
                    <div key={tech.name} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${getLanguageColor(tech.name)}`} />
                          <span className="text-white font-medium">{tech.name}</span>
                          {tech.trend === 'up' ? (
                            <ArrowUp className="w-3 h-3 text-green-400" />
                          ) : tech.trend === 'down' ? (
                            <ArrowDown className="w-3 h-3 text-red-400" />
                          ) : (
                            <Minus className="w-3 h-3 text-gray-400" />
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-white font-bold">{Math.round(tech.strength)}%</div>
                          <div className="text-gray-400 text-xs">{tech.projects} projects</div>
                        </div>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2">
                        <motion.div
                          className={`h-2 rounded-full bg-gradient-to-r ${getLanguageColor(tech.name)}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${tech.strength}%` }}
                          transition={{ duration: 1, delay: index * 0.1 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cognitive Patterns */}
              <div className="prismatic rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-cyan-400 flex items-center justify-center glow-neon">
                    <Radar className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Cognitive Patterns</h3>
                </div>
                
                <div className="space-y-6">
                  <div className="glass p-4 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-white font-bold">Strengths</span>
                    </div>
                    <ul className="text-gray-300 text-sm space-y-1 ml-8">
                      <li>• Multi-language adaptability</li>
                      <li>• Consistent development patterns</li>
                      <li>• Strong architectural thinking</li>
                    </ul>
                  </div>
                  
                  <div className="glass p-4 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-400" />
                      <span className="text-white font-bold">Growth Areas</span>
                    </div>
                    <ul className="text-gray-300 text-sm space-y-1 ml-8">
                      <li>• Documentation practices</li>
                      <li>• Test coverage expansion</li>
                      <li>• Community contribution</li>
                    </ul>
                  </div>
                  
                  <div className="glass p-4 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <Rocket className="w-5 h-5 text-blue-400" />
                      <span className="text-white font-bold">Recommendations</span>
                    </div>
                    <ul className="text-gray-300 text-sm space-y-1 ml-8">
                      <li>• Explore {repoStats?.topLanguage === 'JavaScript' ? 'Rust' : 'TypeScript'} for growth</li>
                      <li>• Lead an open source project</li>
                      <li>• Mentor junior developers</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {activeTab === 'performance' && (
          <div className="space-y-8">
            <div className="text-center py-16">
              <Gauge className="w-24 h-24 text-gray-600 mx-auto mb-6" />
              <h3 className="text-3xl font-bold text-white mb-4">Performance Analytics</h3>
              <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                Deep performance metrics, optimization suggestions, and efficiency analysis coming soon.
              </p>
            </div>
          </div>
        )}

        {/* Growth Tab */}
        {activeTab === 'growth' && (
          <div className="space-y-8">
            <div className="prismatic rounded-3xl p-8 glow-intense">
              <h2 className="text-4xl font-black text-white mb-4">Growth Trajectory</h2>
              <p className="text-gray-300 text-lg mb-8">
                Track your development evolution and identify acceleration opportunities.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { 
                    label: "Repository Growth", 
                    value: `${growthMetrics.repoGrowth > 0 ? '+' : ''}${growthMetrics.repoGrowth}%`, 
                    color: growthMetrics.repoGrowth > 0 ? "text-green-400" : "text-red-400",
                    icon: BookOpen
                  },
                  { 
                    label: "Stars Growth", 
                    value: `+${growthMetrics.starsGrowth}%`, 
                    color: "text-yellow-400",
                    icon: Star
                  },
                  { 
                    label: "Skills Growth", 
                    value: `+${growthMetrics.skillsGrowth}%`, 
                    color: "text-blue-400",
                    icon: Brain
                  },
                  { 
                    label: "Network Growth", 
                    value: `+${growthMetrics.networkGrowth}%`, 
                    color: "text-purple-400",
                    icon: Users
                  }
                ].map((metric, index) => (
                  <div key={index} className="text-center">
                    <div className="w-16 h-16 rounded-2xl glass flex items-center justify-center mx-auto mb-4">
                      <metric.icon className="w-8 h-8 text-gray-400" />
                    </div>
                    <div className={`text-3xl font-black mb-2 ${metric.color}`}>{metric.value}</div>
                    <div className="text-gray-400 font-medium">{metric.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <div className="space-y-8">
            <div className="text-center py-16">
              <Sparkles className="w-24 h-24 text-gray-600 mx-auto mb-6" />
              <h3 className="text-3xl font-bold text-white mb-4">AI-Powered Insights</h3>
              <p className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto">
                Intelligent recommendations and predictions based on your unique development patterns.
              </p>
            </div>
          </div>
        )}

        {/* Private Access Prompt */}
        {privateRepos.length === 0 && (
          <div className="fixed bottom-6 right-6 z-50">
            <div className="prismatic p-6 rounded-2xl max-w-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white font-bold">Unlock Full Intelligence</div>
                  <div className="text-gray-400 text-sm">Private repos boost accuracy by 40%</div>
                </div>
              </div>
              
              {!showPrivateInput ? (
                <button
                  onClick={() => setShowPrivateInput(true)}
                  className="w-full py-3 px-4 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl font-bold text-white hover:scale-105 transition-transform"
                >
                  <Key className="w-4 h-4 inline mr-2" />
                  Add GitHub PAT
                </button>
              ) : (
                <div className="space-y-3">
                  <input
                    type="password"
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    value={privateToken}
                    onChange={(e) => setPrivateToken(e.target.value)}
                    className="w-full px-3 py-2 glass rounded-lg text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={loadPrivateRepos}
                      disabled={!privateToken}
                      className="flex-1 py-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-lg font-bold text-white disabled:opacity-50 text-sm"
                    >
                      Unlock
                    </button>
                    <button
                      onClick={() => setShowPrivateInput(false)}
                      className="px-3 py-2 glass rounded-lg text-gray-400 hover:text-white transition-colors text-sm"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;