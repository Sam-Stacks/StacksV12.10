import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft,
  Star,
  GitFork,
  Eye,
  Calendar,
  Code,
  Brain,
  Activity,
  Sparkles,
  Settings,
  LogOut,
  Zap,
  ExternalLink,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Target,
  TrendingUp,
  Gauge,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  RefreshCw,
  FileText,
  Users,
  Building,
  Rocket,
  Lightbulb,
  Award,
  BarChart3,
  Package,
  Cpu,
  Globe,
  Database,
  Lock,
  Key,
  AlertCircle,
  Info,
  XCircle,
  Plus,
  Minus,
  Bug,
  Wrench,
  Layers,
  Hash,
  Terminal,
  GitCommit,
  Flame,
  Scissors
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
import { githubService } from '../services/github';
import { analysisOrchestrator, ComprehensiveAnalysis } from '../services/analysisOrchestrator';

interface RepositoryAnalysisProps {
  repo: GitHubRepo;
  user: GitHubUser;
  onBack: () => void;
  onLogout: () => void;
}

interface SectionState {
  security: boolean;
  codeQuality: boolean;
  architecture: boolean;
  performance: boolean;
  business: boolean;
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
  const [analysisData, setAnalysisData] = useState<ComprehensiveAnalysis | null>(null);
  const [expandedSections, setExpandedSections] = useState<SectionState>({
    security: true,
    codeQuality: false,
    architecture: false,
    performance: false,
    business: false
  });
  const [loadingSections, setLoadingSections] = useState<LoadingState>({
    security: false,
    codeQuality: false,
    architecture: false,
    performance: false,
    business: false,
    overall: false
  });
  const [error, setError] = useState<string | null>(null);
  const [expandedVulnerabilities, setExpandedVulnerabilities] = useState<Set<string>>(new Set());
  const [expandedCodeIssues, setExpandedCodeIssues] = useState<Set<string>>(new Set());

  // Get stored tokens
  const githubToken = githubService.getToken();
  const openaiKey = import.meta.env.VITE_OPENAI_API_KEY;

  useEffect(() => {
    performComprehensiveAnalysis();
  }, [repo.full_name]);

  const performComprehensiveAnalysis = async () => {
    try {
      setLoadingSections(prev => ({ ...prev, overall: true }));
      setError(null);

      console.log('🚀 STARTING COMPREHENSIVE ANALYSIS WITH CODE QUALITY');
      console.log('GitHub Token:', githubToken ? 'Available' : 'Not available');
      console.log('OpenAI Key:', openaiKey ? 'Available' : 'Not available');

      // Perform real comprehensive analysis including code quality
      const results = await analysisOrchestrator.performComprehensiveAnalysis(
        repo,
        githubToken,
        openaiKey
      );

      console.log('✅ COMPREHENSIVE ANALYSIS COMPLETE:', results);
      setAnalysisData(results);
    } catch (err) {
      console.error('❌ ANALYSIS FAILED:', err);
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoadingSections(prev => ({ ...prev, overall: false }));
    }
  };

  const toggleSection = (section: keyof SectionState) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const toggleVulnerability = (vulnId: string) => {
    setExpandedVulnerabilities(prev => {
      const newSet = new Set(prev);
      if (newSet.has(vulnId)) {
        newSet.delete(vulnId);
      } else {
        newSet.add(vulnId);
      }
      return newSet;
    });
  };

  const toggleCodeIssue = (issueId: string) => {
    setExpandedCodeIssues(prev => {
      const newSet = new Set(prev);
      if (newSet.has(issueId)) {
        newSet.delete(issueId);
      } else {
        newSet.add(issueId);
      }
      return newSet;
    });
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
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

  if (loadingSections.overall) {
    return (
      <div className="min-h-screen bg-black cyber-grid">
        <div className="animated-bg" />
        <div className="flex items-center justify-center min-h-screen relative z-10">
          <div className="text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-24 h-24 mx-auto mb-8"
            >
              <Brain className="w-full h-full text-purple-400" />
            </motion.div>
            <h3 className="text-3xl font-bold text-white mb-4">Comprehensive Analysis in Progress</h3>
            <p className="text-gray-400 text-lg mb-2">
              Analyzing real code quality, security vulnerabilities, and architecture...
            </p>
            <p className="text-gray-500 text-sm">
              {openaiKey ? 'Enhanced with OpenAI insights' : 'Basic analysis mode (no OpenAI key)'}
            </p>
          </div>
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
                <Brain className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h1 className="text-lg font-black text-white">{repo.name}</h1>
                <p className="text-xs text-gray-400">Intelligence Analysis</p>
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
            
            <button
              onClick={performComprehensiveAnalysis}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <RefreshCw className="w-4 h-4 text-gray-400" />
            </button>
            
            <a
              href={`https://github.com/${repo.full_name}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <ExternalLink className="w-4 h-4 text-gray-400" />
            </a>
            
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
            
            {analysisData && (
              <div className="text-center">
                <div className={`text-6xl font-black mb-2 ${getScoreColor(analysisData.overallScore)}`}>
                  {analysisData.overallScore}
                </div>
                <div className="text-gray-400 text-sm font-medium">Overall Score</div>
                <div className="w-32 bg-gray-800 rounded-full h-2 mt-3">
                  <motion.div
                    className={`h-2 rounded-full ${
                      analysisData.overallScore >= 80 ? 'bg-green-400' :
                      analysisData.overallScore >= 60 ? 'bg-yellow-400' :
                      analysisData.overallScore >= 40 ? 'bg-orange-400' : 'bg-red-400'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${analysisData.overallScore}%` }}
                    transition={{ duration: 2 }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Executive Summary */}
          {analysisData?.executiveSummary && (
            <div className="mt-8 p-6 bg-blue-500/10 rounded-xl border border-blue-500/20">
              <h3 className="text-lg font-bold text-blue-400 mb-3">Executive Summary</h3>
              <p className="text-gray-300 text-lg font-medium">{analysisData.executiveSummary}</p>
              {analysisData.estimatedValue && (
                <div className="mt-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-green-400" />
                  <span className="text-green-400 font-bold">{analysisData.estimatedValue}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {error && (
          <div className="prismatic rounded-2xl p-6 mb-8 border border-red-500/30">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-6 h-6 text-red-400" />
              <h3 className="text-xl font-bold text-red-400">Analysis Error</h3>
            </div>
            <p className="text-gray-300 mb-4">{error}</p>
            <button
              onClick={performComprehensiveAnalysis}
              className="px-6 py-3 bg-red-500/20 hover:bg-red-500/30 rounded-xl text-red-400 font-bold transition-colors"
            >
              <RefreshCw className="w-4 h-4 inline mr-2" />
              Retry Analysis
            </button>
          </div>
        )}

        {/* Intelligence Sections */}
        {analysisData && (
          <div className="space-y-8">
            {/* Security Intelligence Section */}
            <div className="prismatic rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleSection('security')}
                className="w-full p-6 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-400 to-pink-400 flex items-center justify-center glow-neon">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-bold text-white">Security Intelligence</h3>
                    <p className="text-gray-400">Vulnerability analysis and security recommendations</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className={`text-2xl font-black ${getScoreColor(analysisData.security.securityScore)}`}>
                      {analysisData.security.securityScore}/100
                    </div>
                    <div className="text-gray-400 text-sm">Security Score</div>
                  </div>
                  {expandedSections.security ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              <AnimatePresence>
                {expandedSections.security && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-gray-800/50"
                  >
                    <div className="p-6 space-y-6">
                      {/* REAL Vulnerability Alerts */}
                      {analysisData.security.vulnerabilityAlerts && analysisData.security.vulnerabilityAlerts.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-red-400" />
                            Vulnerability Alerts ({analysisData.security.vulnerabilityAlerts.length})
                            <span className="text-sm text-gray-400 font-normal">- REAL GitHub Security Data</span>
                          </h4>
                          <div className="space-y-4">
                            {analysisData.security.vulnerabilityAlerts.map((alert: any, index: number) => {
                              const vulnId = `vuln-${alert.id || index}`;
                              const isExpanded = expandedVulnerabilities.has(vulnId);
                              
                              return (
                                <div
                                  key={vulnId}
                                  className={`glass rounded-xl border ${getSeverityColor(alert.security_vulnerability?.severity || 'medium')}`}
                                >
                                  <button
                                    onClick={() => toggleVulnerability(vulnId)}
                                    className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
                                  >
                                    <div className="flex items-center gap-3">
                                      <span className={`px-2 py-1 rounded text-xs font-bold ${getSeverityColor(alert.security_vulnerability?.severity || 'medium')}`}>
                                        {(alert.security_vulnerability?.severity || 'MEDIUM').toUpperCase()}
                                      </span>
                                      <div className="text-left">
                                        <h5 className="font-bold text-white">
                                          {alert.security_advisory?.summary || alert.dependency?.package?.name || 'Security Issue'}
                                        </h5>
                                        <p className="text-gray-400 text-sm">
                                          Package: {alert.dependency?.package?.name || 'Unknown'} • 
                                          Ecosystem: {alert.dependency?.package?.ecosystem || 'Unknown'}
                                        </p>
                                      </div>
                                    </div>
                                    {isExpanded ? (
                                      <ChevronDown className="w-4 h-4 text-gray-400" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4 text-gray-400" />
                                    )}
                                  </button>

                                  <AnimatePresence>
                                    {isExpanded && (
                                      <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="border-t border-gray-700/50"
                                      >
                                        <div className="p-4 space-y-4">
                                          {/* Real vulnerability details */}
                                          <div>
                                            <strong className="text-orange-400">Description:</strong>
                                            <p className="text-gray-300 text-sm mt-1">
                                              {alert.security_advisory?.description || 'No description available'}
                                            </p>
                                          </div>

                                          <div>
                                            <strong className="text-blue-400">Affected Files:</strong>
                                            <p className="text-gray-300 text-sm mt-1">
                                              {alert.dependency?.manifest_path || 'package.json'}
                                            </p>
                                          </div>

                                          {alert.security_vulnerability?.vulnerable_version_range && (
                                            <div>
                                              <strong className="text-yellow-400">Vulnerable Versions:</strong>
                                              <p className="text-gray-300 text-sm mt-1">
                                                {alert.security_vulnerability.vulnerable_version_range}
                                              </p>
                                            </div>
                                          )}

                                          {alert.security_vulnerability?.first_patched_version && (
                                            <div>
                                              <strong className="text-green-400">Fix Available:</strong>
                                              <p className="text-gray-300 text-sm mt-1">
                                                Update to version {alert.security_vulnerability.first_patched_version.identifier}
                                              </p>
                                              <div className="mt-2 p-3 bg-gray-900/50 rounded text-sm">
                                                <code className="text-green-400">
                                                  npm install {alert.dependency?.package?.name}@{alert.security_vulnerability.first_patched_version.identifier}
                                                </code>
                                                <button
                                                  onClick={() => copyToClipboard(`npm install ${alert.dependency?.package?.name}@${alert.security_vulnerability.first_patched_version.identifier}`)}
                                                  className="ml-2 text-blue-400 hover:text-blue-300"
                                                >
                                                  <Copy className="w-3 h-3 inline" />
                                                </button>
                                              </div>
                                            </div>
                                          )}

                                          <div className="flex items-center justify-between text-sm">
                                            <span className="text-gray-400">
                                              Published: {alert.security_advisory?.published_at ? formatDate(alert.security_advisory.published_at) : 'Unknown'}
                                            </span>
                                            {alert.html_url && (
                                              <a
                                                href={alert.html_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-400 hover:text-blue-300 flex items-center gap-1"
                                              >
                                                View Details <ExternalLink className="w-3 h-3" />
                                              </a>
                                            )}
                                          </div>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Critical Issues */}
                      {analysisData.security.criticalIssues && analysisData.security.criticalIssues.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-red-400 mb-4">Critical Security Issues</h4>
                          <div className="space-y-3">
                            {analysisData.security.criticalIssues.map((issue: string, index: number) => (
                              <div key={index} className="flex items-start gap-3 p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                                <span className="text-gray-300 font-medium">{issue}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Security Recommendations */}
                      {analysisData.security.recommendations && analysisData.security.recommendations.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-green-400 mb-4">Security Recommendations</h4>
                          <div className="space-y-3">
                            {analysisData.security.recommendations.map((rec: string, index: number) => (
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
                            <strong className="text-blue-400">Estimated Fix Time:</strong>
                          </div>
                          <p className="text-gray-300">{analysisData.security.timeEstimate}</p>
                        </div>
                      )}

                      {/* No vulnerabilities found */}
                      {(!analysisData.security.vulnerabilityAlerts || analysisData.security.vulnerabilityAlerts.length === 0) && (
                        <div className="text-center py-8">
                          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                          <h4 className="text-lg font-bold text-green-400 mb-2">No Critical Vulnerabilities Found</h4>
                          <p className="text-gray-400">
                            {githubToken ? 
                              'Your repository appears to be secure based on GitHub security scanning.' :
                              'Connect a GitHub token to access detailed vulnerability scanning.'
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Code Quality Section - ENHANCED */}
            <div className="prismatic rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleSection('codeQuality')}
                className="w-full p-6 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center glow-neon">
                    <Code className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-bold text-white">Code Quality Intelligence</h3>
                    <p className="text-gray-400">Real ESLint analysis, complexity metrics, and refactoring recommendations</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className={`text-2xl font-black ${getScoreColor(analysisData.codeQuality.qualityScore)}`}>
                      {analysisData.codeQuality.qualityScore}/100
                    </div>
                    <div className="text-gray-400 text-sm">Quality Score</div>
                  </div>
                  {expandedSections.codeQuality ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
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
                    <div className="p-6 space-y-6">
                      {/* Quality Overview */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="glass p-4 rounded-xl text-center">
                          <div className="text-2xl font-bold text-red-400">{analysisData.codeQuality.eslint.errors}</div>
                          <div className="text-gray-400 text-sm">ESLint Errors</div>
                        </div>
                        <div className="glass p-4 rounded-xl text-center">
                          <div className="text-2xl font-bold text-yellow-400">{analysisData.codeQuality.eslint.warnings}</div>
                          <div className="text-gray-400 text-sm">ESLint Warnings</div>
                        </div>
                        <div className="glass p-4 rounded-xl text-center">
                          <div className="text-2xl font-bold text-purple-400">{analysisData.codeQuality.duplicateCode.percentage.toFixed(1)}%</div>
                          <div className="text-gray-400 text-sm">Duplicate Code</div>
                        </div>
                        <div className="glass p-4 rounded-xl text-center">
                          <div className="text-2xl font-bold text-orange-400">{analysisData.codeQuality.technicalDebt.hours}h</div>
                          <div className="text-gray-400 text-sm">Technical Debt</div>
                        </div>
                      </div>

                      {/* ESLint Issues */}
                      {analysisData.codeQuality.eslint.topIssues && analysisData.codeQuality.eslint.topIssues.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Bug className="w-5 h-5 text-red-400" />
                            Top ESLint Issues ({analysisData.codeQuality.eslint.errors + analysisData.codeQuality.eslint.warnings} total)
                            <span className="text-sm text-gray-400 font-normal">- REAL Code Analysis</span>
                          </h4>
                          <div className="space-y-3">
                            {analysisData.codeQuality.eslint.topIssues.map((issue: any, index: number) => (
                              <div key={index} className={`glass rounded-xl border ${getSeverityColor(issue.severity)}`}>
                                <div className="p-4">
                                  <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                      <span className={`px-2 py-1 rounded text-xs font-bold ${getSeverityColor(issue.severity)}`}>
                                        {issue.severity.toUpperCase()}
                                      </span>
                                      <h5 className="font-bold text-white">{issue.rule}</h5>
                                      <span className="text-gray-400 text-sm">({issue.count} occurrences)</span>
                                    </div>
                                  </div>
                                  <p className="text-gray-300 text-sm mb-3">{issue.description}</p>
                                  {issue.fixCommand && (
                                    <div className="p-3 bg-gray-900/50 rounded text-sm">
                                      <code className="text-green-400">eslint --fix</code>
                                      <span className="text-gray-400 ml-2"># {issue.fixCommand}</span>
                                      <button
                                        onClick={() => copyToClipboard('eslint --fix')}
                                        className="ml-2 text-blue-400 hover:text-blue-300"
                                      >
                                        <Copy className="w-3 h-3 inline" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Duplicate Code Analysis */}
                      {analysisData.codeQuality.duplicateCode.worstOffenders && analysisData.codeQuality.duplicateCode.worstOffenders.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-purple-400 mb-4 flex items-center gap-2">
                            <Scissors className="w-5 h-5" />
                            Duplicate Code Blocks ({analysisData.codeQuality.duplicateCode.totalLines} lines total)
                          </h4>
                          <div className="space-y-3">
                            {analysisData.codeQuality.duplicateCode.worstOffenders.map((duplicate: any, index: number) => (
                              <div key={index} className="glass rounded-xl border border-purple-500/30 p-4">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-bold text-purple-400">{duplicate.lines} duplicate lines</h5>
                                  <span className="text-gray-400 text-sm">{duplicate.files.length} files affected</span>
                                </div>
                                <div className="text-gray-300 text-sm mb-3">
                                  <strong>Files:</strong> {duplicate.files.join(', ')}
                                </div>
                                <div className="p-3 bg-purple-500/10 rounded border border-purple-500/20">
                                  <strong className="text-purple-400">Recommendation:</strong>
                                  <p className="text-gray-300 text-sm mt-1">{duplicate.recommendation}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Complexity Analysis */}
                      {analysisData.codeQuality.complexity.highestFunctions && analysisData.codeQuality.complexity.highestFunctions.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-orange-400 mb-4 flex items-center gap-2">
                            <Flame className="w-5 h-5" />
                            High Complexity Functions (Average: {analysisData.codeQuality.complexity.average.toFixed(1)})
                          </h4>
                          <div className="space-y-3">
                            {analysisData.codeQuality.complexity.highestFunctions.map((func: any, index: number) => (
                              <div key={index} className="glass rounded-xl border border-orange-500/30 p-4">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-bold text-orange-400">{func.function}()</h5>
                                  <span className="text-orange-400 font-bold">Complexity: {func.complexity}</span>
                                </div>
                                <div className="text-gray-400 text-sm mb-3">
                                  <strong>File:</strong> {func.file}
                                </div>
                                <div className="p-3 bg-orange-500/10 rounded border border-orange-500/20">
                                  <strong className="text-orange-400">Recommendation:</strong>
                                  <p className="text-gray-300 text-sm mt-1">{func.recommendation}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* File Analysis */}
                      {analysisData.codeQuality.fileAnalysis.largestFiles && analysisData.codeQuality.fileAnalysis.largestFiles.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-blue-400 mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5" />
                            Large Files Analysis (Avg: {Math.round(analysisData.codeQuality.fileAnalysis.averageFileSize)} lines)
                          </h4>
                          <div className="space-y-3">
                            {analysisData.codeQuality.fileAnalysis.largestFiles.map((file: any, index: number) => (
                              <div key={index} className="glass rounded-xl p-4">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-bold text-blue-400">{file.path}</h5>
                                  <span className="text-blue-400 font-bold">{file.lines} lines</span>
                                </div>
                                <div className="p-3 bg-blue-500/10 rounded border border-blue-500/20">
                                  <strong className="text-blue-400">Recommendation:</strong>
                                  <p className="text-gray-300 text-sm mt-1">{file.recommendation}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Technical Debt Summary */}
                      <div className="p-6 bg-gradient-to-r from-red-500/10 to-orange-500/10 rounded-xl border border-red-500/20">
                        <h4 className="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
                          <Wrench className="w-5 h-5" />
                          Technical Debt Analysis
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <div className="text-3xl font-bold text-red-400 mb-2">{analysisData.codeQuality.technicalDebt.hours} hours</div>
                            <div className="text-gray-400">Estimated fix time</div>
                          </div>
                          <div>
                            <div className="text-3xl font-bold text-green-400 mb-2">{analysisData.codeQuality.technicalDebt.cost}</div>
                            <div className="text-gray-400">Estimated cost savings</div>
                          </div>
                        </div>
                        <div className="mt-4">
                          <div className="text-sm text-gray-300">
                            <strong>Maintainability Index:</strong> {analysisData.codeQuality.maintainabilityIndex}/100
                          </div>
                          <div className="w-full bg-gray-800 rounded-full h-2 mt-2">
                            <div 
                              className={`h-2 rounded-full ${
                                analysisData.codeQuality.maintainabilityIndex >= 80 ? 'bg-green-400' :
                                analysisData.codeQuality.maintainabilityIndex >= 60 ? 'bg-yellow-400' :
                                analysisData.codeQuality.maintainabilityIndex >= 40 ? 'bg-orange-400' : 'bg-red-400'
                              }`}
                              style={{ width: `${analysisData.codeQuality.maintainabilityIndex}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Code Quality Recommendations */}
                      {analysisData.codeQuality.recommendations && analysisData.codeQuality.recommendations.length > 0 && (
                        <div>
                          <h4 className="text-lg font-bold text-green-400 mb-4">Actionable Recommendations</h4>
                          <div className="space-y-3">
                            {analysisData.codeQuality.recommendations.map((rec: string, index: number) => (
                              <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                                <span className="text-gray-300 font-medium">{rec}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Time Estimate */}
                      {analysisData.codeQuality.timeEstimate && (
                        <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-4 h-4 text-blue-400" />
                            <strong className="text-blue-400">Estimated Refactoring Time:</strong>
                          </div>
                          <p className="text-gray-300">{analysisData.codeQuality.timeEstimate}</p>
                        </div>
                      )}

                      {/* No issues found */}
                      {analysisData.codeQuality.eslint.errors === 0 && analysisData.codeQuality.eslint.warnings === 0 && (
                        <div className="text-center py-8">
                          <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                          <h4 className="text-lg font-bold text-green-400 mb-2">Excellent Code Quality!</h4>
                          <p className="text-gray-400">
                            No ESLint errors or warnings found. Your code follows best practices.
                          </p>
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
                className="w-full p-6 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                    <Building className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-bold text-white">Architecture Analysis</h3>
                    <p className="text-gray-400">Design patterns, structure, and scalability</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className={`text-2xl font-black ${getScoreColor(analysisData.architecture.architectureScore)}`}>
                      {analysisData.architecture.architectureScore}/100
                    </div>
                    <div className="text-gray-400 text-sm">Architecture Score</div>
                  </div>
                  {expandedSections.architecture ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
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
                      <div className="text-center py-8">
                        <Building className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                        <h4 className="text-lg font-bold text-white mb-2">Architecture Analysis</h4>
                        <p className="text-gray-400">
                          Comprehensive architecture evaluation and recommendations
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Performance Section */}
            <div className="prismatic rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleSection('performance')}
                className="w-full p-6 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-neon">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-bold text-white">Performance Analysis</h3>
                    <p className="text-gray-400">Speed, optimization, and efficiency metrics</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className={`text-2xl font-black ${getScoreColor(analysisData.performance.performanceScore)}`}>
                      {analysisData.performance.performanceScore}/100
                    </div>
                    <div className="text-gray-400 text-sm">Performance Score</div>
                  </div>
                  {expandedSections.performance ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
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
                      <div className="text-center py-8">
                        <Zap className="w-16 h-16 text-green-400 mx-auto mb-4" />
                        <h4 className="text-lg font-bold text-white mb-2">Performance Analysis</h4>
                        <p className="text-gray-400">
                          Performance bottlenecks and optimization opportunities
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Business Intelligence Section */}
            <div className="prismatic rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleSection('business')}
                className="w-full p-6 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center glow-neon">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-xl font-bold text-white">Business Intelligence</h3>
                    <p className="text-gray-400">Market position, growth, and opportunities</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className={`text-2xl font-black ${getScoreColor(analysisData.business.businessScore)}`}>
                      {analysisData.business.businessScore}/100
                    </div>
                    <div className="text-gray-400 text-sm">Business Score</div>
                  </div>
                  {expandedSections.business ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              <AnimatePresence>
                {expandedSections.business && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-gray-800/50"
                  >
                    <div className="p-6">
                      <div className="text-center py-8">
                        <TrendingUp className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                        <h4 className="text-lg font-bold text-white mb-2">Business Intelligence</h4>
                        <p className="text-gray-400">
                          Market analysis and growth opportunities
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Action Plan */}
            {analysisData.actionPlan && (
              <div className="prismatic rounded-2xl p-6">
                <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                  <Rocket className="w-6 h-6 text-blue-400" />
                  Prioritized Action Plan
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-bold text-red-400 mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      Immediate (This Week)
                    </h4>
                    <div className="space-y-2">
                      {analysisData.actionPlan.immediate.map((action: string, index: number) => (
                        <div key={index}className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                          <p className="text-gray-300 text-sm">{action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-yellow-400 mb-3 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Short-term (1-3 Months)
                    </h4>
                    <div className="space-y-2">
                      {analysisData.actionPlan.shortTerm.map((action: string, index: number) => (
                        <div key={index} className="p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                          <p className="text-gray-300 text-sm">{action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-bold text-green-400 mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Long-term (6+ Months)
                    </h4>
                    <div className="space-y-2">
                      {analysisData.actionPlan.longTerm.map((action: string, index: number) => (
                        <div key={index} className="p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                          <p className="text-gray-300 text-sm">{action}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* No analysis data state */}
        {!analysisData && !loadingSections.overall && !error && (
          <div className="prismatic rounded-2xl p-12 text-center">
            <Brain className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-white mb-4">Ready for Intelligence Analysis</h3>
            <p className="text-gray-400 text-lg mb-8">
              Click the button below to start comprehensive repository analysis
            </p>
            <button
              onClick={performComprehensiveAnalysis}
              className="px-8 py-4 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button text-lg"
            >
              <Brain className="w-6 h-6 inline mr-3" />
              Start Comprehensive Analysis
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepositoryAnalysis;