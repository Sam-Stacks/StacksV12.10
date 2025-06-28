import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  Building,
  ChevronDown,
  ChevronRight,
  Lock,
  Zap as ZapIcon
} from 'lucide-react';
import { GitHubUser, GitHubRepo, SecurityData } from '../types/github';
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

interface SectionState {
  securityIntelligence: boolean;
  codeQuality: boolean;
  architecture: boolean;
  performance: boolean;
  businessIntelligence: boolean;
}

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ 
  repo, 
  user, 
  onBack, 
  onLogout 
}) => {
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  const [mvpAnalysis, setMvpAnalysis] = useState<MVPAnalysis | null>(null);
  const [securityData, setSecurityData] = useState<SecurityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [securityLoading, setSecurityLoading] = useState(false);
  const [openaiKey, setOpenaiKey] = useState('');
  const [showOpenAIInput, setShowOpenAIInput] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  
  // Section expansion state
  const [expandedSections, setExpandedSections] = useState<SectionState>({
    securityIntelligence: true,
    codeQuality: false,
    architecture: false,
    performance: false,
    businessIntelligence: false
  });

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

  const toggleSection = (section: keyof SectionState) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));

    // Load data when section is expanded
    if (!expandedSections[section]) {
      switch (section) {
        case 'securityIntelligence':
          loadSecurityData();
          break;
        case 'codeQuality':
          // Load code quality data
          break;
        case 'architecture':
          // Load architecture data
          break;
        case 'performance':
          // Load performance data
          break;
        case 'businessIntelligence':
          // Load business intelligence data
          break;
      }
    }
  };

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

  const loadSecurityData = async () => {
    try {
      setSecurityLoading(true);
      const data = await githubService.getSecurityData(repo.full_name);
      setSecurityData(data);
    } catch (error) {
      console.error('Failed to load security data:', error);
    } finally {
      setSecurityLoading(false);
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
        githubService.getToken()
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

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-500/20 border-red-500/30';
      case 'high': return 'text-orange-400 bg-orange-500/20 border-orange-500/30';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30';
      case 'low': return 'text-green-400 bg-green-500/20 border-green-500/30';
      default: return 'text-blue-400 bg-blue-500/20 border-blue-500/30';
    }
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
                <Brain className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h1 className="text-lg font-black text-white">{repo.name}</h1>
                <p className="text-xs text-gray-400">Intelligence Analysis</p>
              </div>
            </div>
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

        {/* Intelligence Container with Expandable Sections */}
        <div className="intelligence-container space-y-6">
          
          {/* Security Intelligence Section */}
          <div className="prismatic rounded-2xl overflow-hidden">
            <button
              onClick={() => toggleSection('securityIntelligence')}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-800/20 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-400 to-pink-400 flex items-center justify-center glow-neon">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">Security Intelligence</h3>
                  <p className="text-gray-400 text-sm">Vulnerability analysis and security insights</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {securityLoading && <div className="liquid-loader" />}
                {expandedSections.securityIntelligence ? 
                  <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                }
              </div>
            </button>
            
            <AnimatePresence>
              {expandedSections.securityIntelligence && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-gray-800/50"
                >
                  <div className="p-6">
                    {securityData ? (
                      <div className="space-y-6">
                        {/* Security Summary */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center p-4 glass rounded-xl">
                            <div className="text-2xl font-bold text-red-400">{securityData.summary.critical_vulnerabilities}</div>
                            <div className="text-xs text-gray-400">Critical</div>
                          </div>
                          <div className="text-center p-4 glass rounded-xl">
                            <div className="text-2xl font-bold text-orange-400">{securityData.summary.high_vulnerabilities}</div>
                            <div className="text-xs text-gray-400">High</div>
                          </div>
                          <div className="text-center p-4 glass rounded-xl">
                            <div className="text-2xl font-bold text-yellow-400">{securityData.summary.medium_vulnerabilities}</div>
                            <div className="text-xs text-gray-400">Medium</div>
                          </div>
                          <div className="text-center p-4 glass rounded-xl">
                            <div className="text-2xl font-bold text-green-400">{securityData.summary.low_vulnerabilities}</div>
                            <div className="text-xs text-gray-400">Low</div>
                          </div>
                        </div>

                        {/* Vulnerability Alerts */}
                        {securityData.vulnerabilityAlerts.length > 0 && (
                          <div>
                            <h4 className="text-lg font-bold text-white mb-4">Vulnerability Alerts</h4>
                            <div className="space-y-3">
                              {securityData.vulnerabilityAlerts.slice(0, 5).map((alert, index) => (
                                <div key={alert.id} className={`p-4 rounded-xl border ${getSeverityColor(alert.security_vulnerability.severity)}`}>
                                  <div className="flex justify-between items-start mb-2">
                                    <h5 className="font-bold">{alert.dependency.package.name}</h5>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(alert.security_vulnerability.severity)}`}>
                                      {alert.security_vulnerability.severity.toUpperCase()}
                                    </span>
                                  </div>
                                  <p className="text-gray-300 text-sm mb-2">{alert.security_advisory.summary}</p>
                                  <div className="text-xs text-gray-400">
                                    Vulnerable: {alert.security_vulnerability.vulnerable_version_range}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Code Scanning Alerts */}
                        {securityData.codeScanningAlerts.length > 0 && (
                          <div>
                            <h4 className="text-lg font-bold text-white mb-4">Code Scanning Alerts</h4>
                            <div className="space-y-3">
                              {securityData.codeScanningAlerts.slice(0, 3).map((alert, index) => (
                                <div key={alert.number} className="glass p-4 rounded-xl">
                                  <div className="flex justify-between items-start mb-2">
                                    <h5 className="font-bold text-white">{alert.rule.name}</h5>
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(alert.rule.severity)}`}>
                                      {alert.rule.severity.toUpperCase()}
                                    </span>
                                  </div>
                                  <p className="text-gray-300 text-sm mb-2">{alert.rule.description}</p>
                                  <div className="text-xs text-gray-400">
                                    {alert.most_recent_instance.location.path}:{alert.most_recent_instance.location.start_line}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : securityLoading ? (
                      <div className="text-center py-8">
                        <div className="liquid-loader mx-auto mb-4" />
                        <p className="text-gray-400">Loading security data...</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No security data available or insufficient permissions</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Code Quality Section */}
          <div className="prismatic rounded-2xl overflow-hidden">
            <button
              onClick={() => toggleSection('codeQuality')}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-800/20 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center glow-neon">
                  <Code className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">Code Quality</h3>
                  <p className="text-gray-400 text-sm">Code analysis, patterns, and best practices</p>
                </div>
              </div>
              {expandedSections.codeQuality ? 
                <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                <ChevronRight className="w-5 h-5 text-gray-400" />
              }
            </button>
            
            <AnimatePresence>
              {expandedSections.codeQuality && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-gray-800/50"
                >
                  <div className="p-6">
                    <div className="text-center py-8">
                      <Code className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">Code quality analysis coming soon...</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Architecture Section */}
          <div className="prismatic rounded-2xl overflow-hidden">
            <button
              onClick={() => toggleSection('architecture')}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-800/20 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                  <Building className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">Architecture Analysis</h3>
                  <p className="text-gray-400 text-sm">Project structure and architectural patterns</p>
                </div>
              </div>
              {expandedSections.architecture ? 
                <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                <ChevronRight className="w-5 h-5 text-gray-400" />
              }
            </button>
            
            <AnimatePresence>
              {expandedSections.architecture && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-gray-800/50"
                >
                  <div className="p-6">
                    {mvpAnalysis ? (
                      <div className="space-y-6">
                        {/* MVP Analysis Content */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div>
                            <h4 className="text-lg font-bold text-white mb-4">Inferred Purpose</h4>
                            <p className="text-gray-300 bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
                              "{mvpAnalysis.inferredPurpose}"
                            </p>
                          </div>
                          <div>
                            <h4 className="text-lg font-bold text-white mb-4">Current State</h4>
                            <p className="text-gray-300 bg-yellow-500/10 p-4 rounded-xl border border-yellow-500/20">
                              {mvpAnalysis.currentState}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          <div className="text-center">
                            <div className="text-3xl font-bold text-green-400 mb-2">{mvpAnalysis.completionLevel}%</div>
                            <div className="text-gray-400">Completion Level</div>
                            <div className="w-full bg-gray-800 rounded-full h-2 mt-2">
                              <motion.div
                                className="h-2 rounded-full bg-gradient-to-r from-red-400 via-yellow-400 to-green-400"
                                initial={{ width: 0 }}
                                animate={{ width: `${mvpAnalysis.completionLevel}%` }}
                                transition={{ duration: 2 }}
                              />
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-3xl font-bold text-purple-400 mb-2">{mvpAnalysis.architectureScore}/100</div>
                            <div className="text-gray-400">Architecture Score</div>
                            <div className="w-full bg-gray-800 rounded-full h-2 mt-2">
                              <motion.div
                                className="h-2 rounded-full bg-gradient-to-r from-purple-400 to-pink-400"
                                initial={{ width: 0 }}
                                animate={{ width: `${mvpAnalysis.architectureScore}%` }}
                                transition={{ duration: 2, delay: 0.5 }}
                              />
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-3xl font-bold text-blue-400 mb-2">{mvpAnalysis.workingFeatures.length}</div>
                            <div className="text-gray-400">Working Features</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div>
                            <h4 className="text-lg font-bold text-white mb-4">Technical Debt</h4>
                            <div className="space-y-2">
                              {mvpAnalysis.technicalDebt.map((debt, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 text-sm">{debt}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="text-lg font-bold text-white mb-4">Recommendations</h4>
                            <div className="space-y-2">
                              {mvpAnalysis.recommendations.map((rec, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <Lightbulb className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 text-sm">{rec}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : aiLoading ? (
                      <div className="text-center py-8">
                        <div className="liquid-loader mx-auto mb-4" />
                        <p className="text-gray-400">Analyzing architecture with AI...</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Building className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400 mb-4">AI architecture analysis available</p>
                        {!showOpenAIInput ? (
                          <button
                            onClick={() => setShowOpenAIInput(true)}
                            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                          >
                            <Key className="w-4 h-4 inline mr-2" />
                            Add OpenAI API Key
                          </button>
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
                                Analyze
                              </button>
                              <button
                                onClick={() => {
                                  setShowOpenAIInput(false);
                                  setOpenaiKey('');
                                }}
                                className="px-4 py-3 glass rounded-xl text-gray-400 hover:text-white transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Performance Section */}
          <div className="prismatic rounded-2xl overflow-hidden">
            <button
              onClick={() => toggleSection('performance')}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-800/20 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-neon">
                  <ZapIcon className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">Performance Analysis</h3>
                  <p className="text-gray-400 text-sm">Performance metrics and optimization opportunities</p>
                </div>
              </div>
              {expandedSections.performance ? 
                <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                <ChevronRight className="w-5 h-5 text-gray-400" />
              }
            </button>
            
            <AnimatePresence>
              {expandedSections.performance && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-gray-800/50"
                >
                  <div className="p-6">
                    <div className="text-center py-8">
                      <ZapIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">Performance analysis coming soon...</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Business Intelligence Section */}
          <div className="prismatic rounded-2xl overflow-hidden">
            <button
              onClick={() => toggleSection('businessIntelligence')}
              className="w-full p-6 flex items-center justify-between hover:bg-gray-800/20 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-red-400 flex items-center justify-center glow-neon">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white">Business Intelligence</h3>
                  <p className="text-gray-400 text-sm">Market analysis and business insights</p>
                </div>
              </div>
              {expandedSections.businessIntelligence ? 
                <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                <ChevronRight className="w-5 h-5 text-gray-400" />
              }
            </button>
            
            <AnimatePresence>
              {expandedSections.businessIntelligence && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-t border-gray-800/50"
                >
                  <div className="p-6">
                    <div className="text-center py-8">
                      <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">Business intelligence analysis coming soon...</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RepositoryAnalysis;