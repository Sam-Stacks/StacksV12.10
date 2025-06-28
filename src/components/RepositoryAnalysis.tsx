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
  Zap as ZapIcon,
  Copy,
  Clock,
  DollarSign,
  TrendingDown
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
import { githubService } from '../services/github';
import { aiAnalysisService } from '../services/aiAnalysis';
import { analysisOrchestrator, ComprehensiveAnalysis } from '../services/analysisOrchestrator';

interface RepositoryAnalysisProps {
  repo: GitHubRepo;
  user: GitHubUser;
  onBack: () => void;
  onLogout: () => void;
}

interface SectionState {
  securityIntelligence: boolean;
  codeQuality: boolean;
  architecture: boolean;
  performance: boolean;
  businessIntelligence: boolean;
}

interface LoadingState {
  security: boolean;
  codeQuality: boolean;
  architecture: boolean;
  performance: boolean;
  business: boolean;
  overall: boolean;
}

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ 
  repo, 
  user, 
  onBack, 
  onLogout 
}) => {
  // Main analysis data state
  const [analysisData, setAnalysisData] = useState<ComprehensiveAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  
  // Section-specific loading states
  const [loadingSections, setLoadingSections] = useState<LoadingState>({
    security: false,
    codeQuality: false,
    architecture: false,
    performance: false,
    business: false,
    overall: false
  });
  
  // Section expansion state
  const [expandedSections, setExpandedSections] = useState<SectionState>({
    securityIntelligence: true,
    codeQuality: false,
    architecture: false,
    performance: false,
    businessIntelligence: false
  });

  // API key management
  const [openaiKey, setOpenaiKey] = useState('');
  const [showOpenAIInput, setShowOpenAIInput] = useState(false);

  useEffect(() => {
    performComprehensiveAnalysis();
  }, [repo.full_name]);

  const performComprehensiveAnalysis = async () => {
    try {
      setLoading(true);
      setAnalysisError(null);
      setLoadingSections({
        security: true,
        codeQuality: true,
        architecture: true,
        performance: true,
        business: true,
        overall: true
      });

      console.log(`🚀 Starting comprehensive analysis for ${repo.name}...`);

      // Get stored GitHub token and environment OpenAI key
      const githubToken = githubService.getToken();
      const envOpenAIKey = import.meta.env.VITE_OPENAI_API_KEY;
      
      // Use environment key if available, otherwise check for user input
      const openaiKeyToUse = envOpenAIKey || openaiKey;

      // Perform comprehensive analysis using the orchestrator
      const results = await analysisOrchestrator.performComprehensiveAnalysis(
        repo,
        githubToken,
        openaiKeyToUse
      );

      console.log('✅ Comprehensive analysis completed:', results);
      setAnalysisData(results);

    } catch (error) {
      console.error('❌ Comprehensive analysis failed:', error);
      setAnalysisError(error instanceof Error ? error.message : 'Analysis failed');
    } finally {
      setLoading(false);
      setLoadingSections({
        security: false,
        codeQuality: false,
        architecture: false,
        performance: false,
        business: false,
        overall: false
      });
    }
  };

  const handleOpenAIAnalysis = async () => {
    if (!openaiKey.trim()) {
      alert('Please enter your OpenAI API key');
      return;
    }

    setShowOpenAIInput(false);
    await performComprehensiveAnalysis();
  };

  const toggleSection = (section: keyof SectionState) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  const exportAnalysis = () => {
    if (!analysisData) return;
    
    const exportData = {
      repository: repo.name,
      analyzedAt: new Date().toISOString(),
      analysis: analysisData
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
      type: 'application/json' 
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${repo.name}-comprehensive-analysis.json`;
    a.click();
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

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 60) return 'text-yellow-400';
    if (score >= 40) return 'text-orange-400';
    return 'text-red-400';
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
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 mx-auto mb-8"
          >
            <Brain className="w-full h-full text-purple-400" />
          </motion.div>
          <motion.p 
            className="text-gray-300 text-xl font-medium"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            Performing comprehensive analysis of {repo.name}...
          </motion.p>
          <p className="text-gray-500 text-sm mt-2">Collecting security, code quality, architecture, performance, and business intelligence data</p>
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
                <p className="text-xs text-gray-400">Comprehensive Intelligence</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {analysisData && (
              <button
                onClick={exportAnalysis}
                className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
              >
                <Download className="w-4 h-4 text-gray-400" />
              </button>
            )}
            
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
        {/* Repository Header with Overall Score */}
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
            
            {/* Overall Score Dashboard */}
            {analysisData && (
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className={`text-4xl font-black ${getScoreColor(analysisData.overallScore)}`}>
                    {analysisData.overallScore}/100
                  </div>
                  <div className="text-gray-400 text-sm font-medium">Overall Score</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className={`text-xl font-bold ${getScoreColor(analysisData.security.securityScore || 0)}`}>
                      {analysisData.security.securityScore || 0}
                    </div>
                    <div className="text-gray-400 text-xs">Security</div>
                  </div>
                  <div>
                    <div className={`text-xl font-bold ${getScoreColor(analysisData.codeQuality.qualityScore || 0)}`}>
                      {analysisData.codeQuality.qualityScore || 0}
                    </div>
                    <div className="text-gray-400 text-xs">Quality</div>
                  </div>
                  <div>
                    <div className={`text-xl font-bold ${getScoreColor(analysisData.architecture.architectureScore || 0)}`}>
                      {analysisData.architecture.architectureScore || 0}
                    </div>
                    <div className="text-gray-400 text-xs">Architecture</div>
                  </div>
                  <div>
                    <div className={`text-xl font-bold ${getScoreColor(analysisData.performance.performanceScore || 0)}`}>
                      {analysisData.performance.performanceScore || 0}
                    </div>
                    <div className="text-gray-400 text-xs">Performance</div>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Executive Summary */}
          {analysisData?.executiveSummary && (
            <div className="mt-6 p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
              <h3 className="text-lg font-bold text-blue-400 mb-2">Executive Summary</h3>
              <p className="text-gray-300">{analysisData.executiveSummary}</p>
              {analysisData.estimatedValue && (
                <div className="flex items-center gap-2 mt-3">
                  <DollarSign className="w-4 h-4 text-green-400" />
                  <span className="text-green-400 font-bold">{analysisData.estimatedValue}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error State */}
        {analysisError && (
          <div className="prismatic rounded-2xl p-6 mb-8 border border-red-500/30">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-bold text-red-400">Analysis Error</h3>
            </div>
            <p className="text-gray-300 mb-4">{analysisError}</p>
            <button
              onClick={performComprehensiveAnalysis}
              className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
            >
              <RefreshCw className="w-4 h-4 inline mr-2" />
              Retry Analysis
            </button>
          </div>
        )}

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
                {analysisData?.security && (
                  <div className={`text-lg font-bold ${getScoreColor(analysisData.security.securityScore || 0)}`}>
                    {analysisData.security.securityScore || 0}/100
                  </div>
                )}
                {loadingSections.security && <div className="liquid-loader" />}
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
                    {analysisData?.security ? (
                      <div className="space-y-6">
                        {/* Critical Issues */}
                        {analysisData.security.criticalIssues && analysisData.security.criticalIssues.length > 0 && (
                          <div>
                            <h4 className="text-lg font-bold text-red-400 mb-4">Critical Security Issues</h4>
                            <div className="space-y-3">
                              {analysisData.security.criticalIssues.map((issue, index) => (
                                <div key={index} className="p-4 rounded-xl border border-red-500/30 bg-red-500/10">
                                  <div className="flex items-start gap-3">
                                    <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                    <div className="flex-1">
                                      <p className="text-gray-300 font-medium">{issue}</p>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Security Recommendations */}
                        {analysisData.security.recommendations && (
                          <div>
                            <h4 className="text-lg font-bold text-green-400 mb-4">Security Recommendations</h4>
                            <div className="space-y-3">
                              {analysisData.security.recommendations.map((rec, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 font-medium">{rec}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Time Estimate */}
                        {analysisData.security.timeEstimate && (
                          <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                            <div className="flex items-center gap-2 mb-2">
                              <Clock className="w-4 h-4 text-blue-400" />
                              <span className="text-blue-400 font-bold">Time to Fix Critical Issues</span>
                            </div>
                            <p className="text-gray-300">{analysisData.security.timeEstimate}</p>
                          </div>
                        )}
                      </div>
                    ) : loadingSections.security ? (
                      <div className="text-center py-8">
                        <div className="liquid-loader mx-auto mb-4" />
                        <p className="text-gray-400">Analyzing security vulnerabilities...</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Security analysis not available</p>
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
              <div className="flex items-center gap-3">
                {analysisData?.codeQuality && (
                  <div className={`text-lg font-bold ${getScoreColor(analysisData.codeQuality.qualityScore || 0)}`}>
                    {analysisData.codeQuality.qualityScore || 0}/100
                  </div>
                )}
                {loadingSections.codeQuality && <div className="liquid-loader" />}
                {expandedSections.codeQuality ? 
                  <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                }
              </div>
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
                    {analysisData?.codeQuality ? (
                      <div className="space-y-6">
                        {/* Code Quality Metrics */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="text-center p-4 glass rounded-xl">
                            <div className="text-2xl font-bold text-blue-400">
                              {analysisData.codeQuality.complexity?.maintainabilityIndex || 0}
                            </div>
                            <div className="text-xs text-gray-400">Maintainability Index</div>
                          </div>
                          <div className="text-center p-4 glass rounded-xl">
                            <div className="text-2xl font-bold text-green-400">
                              {analysisData.codeQuality.testCoverage || 0}%
                            </div>
                            <div className="text-xs text-gray-400">Test Coverage</div>
                          </div>
                          <div className="text-center p-4 glass rounded-xl">
                            <div className="text-2xl font-bold text-yellow-400">
                              {analysisData.codeQuality.duplicateCode || 0}%
                            </div>
                            <div className="text-xs text-gray-400">Duplicate Code</div>
                          </div>
                        </div>

                        {/* Main Issues */}
                        {analysisData.codeQuality.mainIssues && (
                          <div>
                            <h4 className="text-lg font-bold text-orange-400 mb-4">Main Code Quality Issues</h4>
                            <div className="space-y-3">
                              {analysisData.codeQuality.mainIssues.map((issue, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <AlertCircle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 font-medium">{issue}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Improvements */}
                        {analysisData.codeQuality.improvements && (
                          <div>
                            <h4 className="text-lg font-bold text-green-400 mb-4">Recommended Improvements</h4>
                            <div className="space-y-3">
                              {analysisData.codeQuality.improvements.map((improvement, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <Lightbulb className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 font-medium">{improvement}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Tool Recommendations */}
                        {analysisData.codeQuality.toolRecommendations && (
                          <div>
                            <h4 className="text-lg font-bold text-purple-400 mb-4">Recommended Tools</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {analysisData.codeQuality.toolRecommendations.map((tool, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 glass rounded-xl">
                                  <Terminal className="w-4 h-4 text-purple-400" />
                                  <span className="text-gray-300 font-medium">{tool}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : loadingSections.codeQuality ? (
                      <div className="text-center py-8">
                        <div className="liquid-loader mx-auto mb-4" />
                        <p className="text-gray-400">Analyzing code quality patterns...</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Code className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Code quality analysis not available</p>
                      </div>
                    )}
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
              <div className="flex items-center gap-3">
                {analysisData?.architecture && (
                  <div className={`text-lg font-bold ${getScoreColor(analysisData.architecture.architectureScore || 0)}`}>
                    {analysisData.architecture.architectureScore || 0}/100
                  </div>
                )}
                {loadingSections.architecture && <div className="liquid-loader" />}
                {expandedSections.architecture ? 
                  <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                }
              </div>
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
                    {analysisData?.architecture ? (
                      <div className="space-y-6">
                        {/* Architecture Strengths & Weaknesses */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {analysisData.architecture.strengths && (
                            <div>
                              <h4 className="text-lg font-bold text-green-400 mb-4">Architectural Strengths</h4>
                              <div className="space-y-3">
                                {analysisData.architecture.strengths.map((strength, index) => (
                                  <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                    <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                                    <span className="text-gray-300 font-medium">{strength}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {analysisData.architecture.weaknesses && (
                            <div>
                              <h4 className="text-lg font-bold text-red-400 mb-4">Architectural Weaknesses</h4>
                              <div className="space-y-3">
                                {analysisData.architecture.weaknesses.map((weakness, index) => (
                                  <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                    <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                                    <span className="text-gray-300 font-medium">{weakness}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Refactoring Plan */}
                        {analysisData.architecture.refactoringPlan && (
                          <div>
                            <h4 className="text-lg font-bold text-blue-400 mb-4">Refactoring Plan</h4>
                            <div className="space-y-3">
                              {analysisData.architecture.refactoringPlan.map((step, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                    {index + 1}
                                  </div>
                                  <span className="text-gray-300 font-medium">{step}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Design Principles */}
                        {analysisData.architecture.designPrinciples && (
                          <div>
                            <h4 className="text-lg font-bold text-purple-400 mb-4">Design Principles Adherence</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="text-center p-4 glass rounded-xl">
                                <div className={`text-2xl font-bold ${getScoreColor(analysisData.architecture.designPrinciples.solid || 0)}`}>
                                  {analysisData.architecture.designPrinciples.solid || 0}/100
                                </div>
                                <div className="text-xs text-gray-400">SOLID Principles</div>
                              </div>
                              <div className="text-center p-4 glass rounded-xl">
                                <div className={`text-2xl font-bold ${getScoreColor(analysisData.architecture.designPrinciples.dry || 0)}`}>
                                  {analysisData.architecture.designPrinciples.dry || 0}/100
                                </div>
                                <div className="text-xs text-gray-400">DRY Principle</div>
                              </div>
                              <div className="text-center p-4 glass rounded-xl">
                                <div className={`text-2xl font-bold ${getScoreColor(analysisData.architecture.designPrinciples.kiss || 0)}`}>
                                  {analysisData.architecture.designPrinciples.kiss || 0}/100
                                </div>
                                <div className="text-xs text-gray-400">KISS Principle</div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : loadingSections.architecture ? (
                      <div className="text-center py-8">
                        <div className="liquid-loader mx-auto mb-4" />
                        <p className="text-gray-400">Analyzing architectural patterns...</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Building className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Architecture analysis not available</p>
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
              <div className="flex items-center gap-3">
                {analysisData?.performance && (
                  <div className={`text-lg font-bold ${getScoreColor(analysisData.performance.performanceScore || 0)}`}>
                    {analysisData.performance.performanceScore || 0}/100
                  </div>
                )}
                {loadingSections.performance && <div className="liquid-loader" />}
                {expandedSections.performance ? 
                  <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                }
              </div>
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
                    {analysisData?.performance ? (
                      <div className="space-y-6">
                        {/* Performance Bottlenecks */}
                        {analysisData.performance.bottlenecks && (
                          <div>
                            <h4 className="text-lg font-bold text-red-400 mb-4">Performance Bottlenecks</h4>
                            <div className="space-y-3">
                              {analysisData.performance.bottlenecks.map((bottleneck, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <TrendingDown className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 font-medium">{bottleneck}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Optimizations */}
                        {analysisData.performance.optimizations && (
                          <div>
                            <h4 className="text-lg font-bold text-green-400 mb-4">Performance Optimizations</h4>
                            <div className="space-y-3">
                              {analysisData.performance.optimizations.map((optimization, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <Rocket className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 font-medium">{optimization}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Performance Metrics */}
                        {analysisData.performance.metrics && (
                          <div>
                            <h4 className="text-lg font-bold text-blue-400 mb-4">Key Performance Metrics</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {analysisData.performance.metrics.map((metric, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 glass rounded-xl">
                                  <Gauge className="w-4 h-4 text-blue-400" />
                                  <span className="text-gray-300 font-medium">{metric}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Bundle Size Analysis */}
                        {analysisData.performance.bundleSize && (
                          <div>
                            <h4 className="text-lg font-bold text-purple-400 mb-4">Bundle Analysis</h4>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div className="text-center p-4 glass rounded-xl">
                                <div className="text-2xl font-bold text-purple-400">
                                  {Math.round(analysisData.performance.bundleSize.total / 1024)}KB
                                </div>
                                <div className="text-xs text-gray-400">Total Size</div>
                              </div>
                              <div className="text-center p-4 glass rounded-xl">
                                <div className="text-2xl font-bold text-green-400">
                                  {Math.round(analysisData.performance.bundleSize.gzipped / 1024)}KB
                                </div>
                                <div className="text-xs text-gray-400">Gzipped</div>
                              </div>
                              <div className="text-center p-4 glass rounded-xl">
                                <div className="text-2xl font-bold text-blue-400">
                                  {analysisData.performance.loadTime?.estimated || 0}s
                                </div>
                                <div className="text-xs text-gray-400">Load Time</div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : loadingSections.performance ? (
                      <div className="text-center py-8">
                        <div className="liquid-loader mx-auto mb-4" />
                        <p className="text-gray-400">Analyzing performance metrics...</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <ZapIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Performance analysis not available</p>
                      </div>
                    )}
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
              <div className="flex items-center gap-3">
                {analysisData?.business && (
                  <div className={`text-lg font-bold ${getScoreColor(analysisData.business.businessScore || 0)}`}>
                    {analysisData.business.businessScore || 0}/100
                  </div>
                )}
                {loadingSections.business && <div className="liquid-loader" />}
                {expandedSections.businessIntelligence ? 
                  <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                }
              </div>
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
                    {analysisData?.business ? (
                      <div className="space-y-6">
                        {/* Market Opportunity */}
                        {analysisData.business.marketOpportunity && (
                          <div className="p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                            <h4 className="text-lg font-bold text-green-400 mb-2">Market Opportunity</h4>
                            <p className="text-gray-300">{analysisData.business.marketOpportunity}</p>
                          </div>
                        )}

                        {/* Competitive Advantage */}
                        {analysisData.business.competitiveAdvantage && (
                          <div>
                            <h4 className="text-lg font-bold text-blue-400 mb-4">Competitive Advantages</h4>
                            <div className="space-y-3">
                              {analysisData.business.competitiveAdvantage.map((advantage, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <Award className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 font-medium">{advantage}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Growth Strategy */}
                        {analysisData.business.growthStrategy && (
                          <div>
                            <h4 className="text-lg font-bold text-purple-400 mb-4">Growth Strategy</h4>
                            <div className="space-y-3">
                              {analysisData.business.growthStrategy.map((strategy, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                  <TrendingUp className="w-4 h-4 text-purple-400 flex-shrink-0 mt-0.5" />
                                  <span className="text-gray-300 font-medium">{strategy}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* User Engagement Metrics */}
                        {analysisData.business.userEngagement && (
                          <div>
                            <h4 className="text-lg font-bold text-yellow-400 mb-4">User Engagement</h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div className="text-center p-4 glass rounded-xl">
                                <div className="text-2xl font-bold text-yellow-400">
                                  {analysisData.business.userEngagement.stars}
                                </div>
                                <div className="text-xs text-gray-400">Stars</div>
                              </div>
                              <div className="text-center p-4 glass rounded-xl">
                                <div className="text-2xl font-bold text-blue-400">
                                  {analysisData.business.userEngagement.forks}
                                </div>
                                <div className="text-xs text-gray-400">Forks</div>
                              </div>
                              <div className="text-center p-4 glass rounded-xl">
                                <div className="text-2xl font-bold text-red-400">
                                  {analysisData.business.userEngagement.issues}
                                </div>
                                <div className="text-xs text-gray-400">Issues</div>
                              </div>
                              <div className="text-center p-4 glass rounded-xl">
                                <div className="text-2xl font-bold text-green-400">
                                  {analysisData.business.userEngagement.contributors}
                                </div>
                                <div className="text-xs text-gray-400">Contributors</div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : loadingSections.business ? (
                      <div className="text-center py-8">
                        <div className="liquid-loader mx-auto mb-4" />
                        <p className="text-gray-400">Analyzing business intelligence...</p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <BarChart3 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Business intelligence analysis not available</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Action Plan Summary */}
        {analysisData?.actionPlan && (
          <div className="mt-8 prismatic rounded-2xl p-6">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <Target className="w-6 h-6 text-blue-400" />
              Action Plan
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Immediate Actions */}
              <div>
                <h4 className="text-lg font-bold text-red-400 mb-4">Immediate (This Week)</h4>
                <div className="space-y-3">
                  {analysisData.actionPlan.immediate.map((action, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                      <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300 text-sm font-medium">{action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Short Term Actions */}
              <div>
                <h4 className="text-lg font-bold text-yellow-400 mb-4">Short Term (1-3 Months)</h4>
                <div className="space-y-3">
                  {analysisData.actionPlan.shortTerm.map((action, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                      <Clock className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300 text-sm font-medium">{action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Long Term Actions */}
              <div>
                <h4 className="text-lg font-bold text-green-400 mb-4">Long Term (6+ Months)</h4>
                <div className="space-y-3">
                  {analysisData.actionPlan.longTerm.map((action, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                      <Rocket className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300 text-sm font-medium">{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* OpenAI Key Input (if needed) */}
        {!import.meta.env.VITE_OPENAI_API_KEY && !analysisData && !loading && (
          <div className="mt-8 prismatic rounded-2xl p-8 text-center">
            <Brain className="w-16 h-16 text-purple-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">Enhanced AI Analysis Available</h3>
            <p className="text-gray-400 mb-6">
              Add your OpenAI API key to unlock comprehensive AI-powered insights and recommendations
            </p>
            
            {!showOpenAIInput ? (
              <button
                onClick={() => setShowOpenAIInput(true)}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
              >
                <Key className="w-5 h-5 inline mr-3" />
                Add OpenAI API Key
              </button>
            ) : (
              <div className="max-w-md mx-auto space-y-4">
                <input
                  type="password"
                  placeholder="sk-proj-..."
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none font-medium"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleOpenAIAnalysis}
                    disabled={!openaiKey.trim()}
                    className="flex-1 py-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl font-bold text-white disabled:opacity-50 hover:scale-105 transition-transform morph-button"
                  >
                    Analyze with AI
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
    </div>
  );
};

export default RepositoryAnalysis;