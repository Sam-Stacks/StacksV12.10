import React, { useState, useEffect, useRef } from 'react';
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
  Terminal,
  GitCommit,
  Layers,
  Network,
  Trophy,
  Radar,
  LineChart,
  TrendingDown,
  Hash,
  GitBranch,
  Clock3,
  Search,
  Filter,
  ArrowUp,
  ArrowDown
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

interface DetailedIssue {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  description: string;
  location: {
    file: string;
    line?: number;
    function?: string;
  };
  impact: string;
  effort: {
    time: string;
    difficulty: 'easy' | 'medium' | 'hard';
  };
  steps: Array<{
    step: number;
    action: string;
    command?: string;
    time: string;
  }>;
  beforeAfter?: {
    before: string;
    after: string;
  };
  verification: string[];
  businessImpact: string;
  riskLevel: 'low' | 'medium' | 'high';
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
  const [expandedIssues, setExpandedIssues] = useState<Set<string>>(new Set());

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

      console.log('🚀 STARTING REAL ANALYSIS - NOT MOCK DATA');
      console.log('GitHub Token:', githubToken ? 'Available' : 'Not available');
      console.log('OpenAI Key:', openaiKey ? 'Available' : 'Not available');

      // Perform real comprehensive analysis
      const results = await analysisOrchestrator.performComprehensiveAnalysis(
        repo,
        githubToken,
        openaiKey
      );

      console.log('✅ REAL ANALYSIS COMPLETE:', results);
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

  const toggleIssue = (issueId: string) => {
    setExpandedIssues(prev => {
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

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400 bg-green-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'hard': return 'text-red-400 bg-red-500/20';
      default: return 'text-blue-400 bg-blue-500/20';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      default: return 'text-blue-400';
    }
  };

  // Generate detailed issues for each section
  const generateDetailedIssues = (analysisData: ComprehensiveAnalysis): Record<string, DetailedIssue[]> => {
    const issues: Record<string, DetailedIssue[]> = {
      security: [],
      codeQuality: [],
      architecture: [],
      performance: [],
      business: []
    };

    // Security Issues
    if (analysisData.security.vulnerabilityAlerts) {
      analysisData.security.vulnerabilityAlerts.slice(0, 5).forEach((alert: any, index: number) => {
        const packageName = alert.dependency?.package?.name || 'Unknown';
        const severity = alert.security_vulnerability?.severity || 'medium';
        const fixVersion = alert.security_vulnerability?.first_patched_version?.identifier;
        
        issues.security.push({
          id: `security-${index}`,
          title: `Critical vulnerability in ${packageName}`,
          severity: severity as any,
          category: 'Dependency Security',
          description: alert.security_advisory?.summary || 'Security vulnerability detected',
          location: {
            file: alert.dependency?.manifest_path || 'package.json',
            line: undefined,
            function: undefined
          },
          impact: `${severity.toUpperCase()} security risk - potential data breach or system compromise`,
          effort: {
            time: fixVersion ? '2-5 minutes' : '30-60 minutes',
            difficulty: fixVersion ? 'easy' : 'medium'
          },
          steps: [
            {
              step: 1,
              action: 'Backup current package.json',
              command: 'cp package.json package.json.backup',
              time: '30 seconds'
            },
            {
              step: 2,
              action: `Update ${packageName} to secure version`,
              command: fixVersion ? `npm install ${packageName}@${fixVersion}` : `npm audit fix`,
              time: '1-2 minutes'
            },
            {
              step: 3,
              action: 'Test application functionality',
              command: 'npm test && npm run build',
              time: '2-3 minutes'
            },
            {
              step: 4,
              action: 'Verify vulnerability is resolved',
              command: 'npm audit',
              time: '30 seconds'
            }
          ],
          beforeAfter: {
            before: `"${packageName}": "${alert.security_vulnerability?.vulnerable_version_range || 'vulnerable'}"`,
            after: `"${packageName}": "${fixVersion || 'latest'}"`
          },
          verification: [
            'npm audit shows no vulnerabilities',
            'Application builds successfully',
            'All tests pass',
            'No breaking changes in functionality'
          ],
          businessImpact: `Eliminates ${severity} security risk, reduces liability, improves compliance`,
          riskLevel: fixVersion ? 'low' : 'medium'
        });
      });
    }

    // Code Quality Issues
    if (analysisData.codeQuality.fileAnalysis?.largestFiles) {
      analysisData.codeQuality.fileAnalysis.largestFiles.slice(0, 3).forEach((file, index) => {
        if (file.lines > 200) {
          issues.codeQuality.push({
            id: `quality-${index}`,
            title: `Large file: ${file.path} (${file.lines} lines)`,
            severity: file.lines > 500 ? 'high' : 'medium',
            category: 'File Size',
            description: `File exceeds recommended size limit, making it difficult to maintain and test`,
            location: {
              file: file.path,
              line: undefined,
              function: undefined
            },
            impact: 'Reduced maintainability, harder debugging, increased complexity',
            effort: {
              time: '2-4 hours',
              difficulty: 'medium'
            },
            steps: [
              {
                step: 1,
                action: 'Analyze file structure and identify logical components',
                time: '30 minutes'
              },
              {
                step: 2,
                action: 'Extract reusable functions into utility modules',
                command: `mkdir src/utils && touch src/utils/${file.path.split('/').pop()?.replace('.tsx', 'Utils.ts')}`,
                time: '45 minutes'
              },
              {
                step: 3,
                action: 'Create separate components for distinct UI sections',
                command: `mkdir src/components/${file.path.split('/').pop()?.replace('.tsx', '')}`,
                time: '60 minutes'
              },
              {
                step: 4,
                action: 'Update imports and test functionality',
                command: 'npm test',
                time: '30 minutes'
              }
            ],
            beforeAfter: {
              before: `Single file: ${file.lines} lines`,
              after: `Main file: ~100 lines + 3-4 smaller modules`
            },
            verification: [
              'Each file under 200 lines',
              'Clear separation of concerns',
              'All tests pass',
              'No duplicate code'
            ],
            businessImpact: '50% faster feature development, 60% easier debugging, improved team velocity',
            riskLevel: 'low'
          });
        }
      });
    }

    // Architecture Issues
    if (analysisData.architecture.structure.files > 50) {
      issues.architecture.push({
        id: 'arch-1',
        title: `Large codebase structure (${analysisData.architecture.structure.files} files)`,
        severity: 'medium',
        category: 'Project Structure',
        description: 'Project structure may benefit from better organization and modularization',
        location: {
          file: 'src/',
          line: undefined,
          function: undefined
        },
        impact: 'Harder navigation, slower development, increased onboarding time',
        effort: {
          time: '4-8 hours',
          difficulty: 'medium'
        },
        steps: [
          {
            step: 1,
            action: 'Create feature-based directory structure',
            command: 'mkdir -p src/{features,shared,utils,types}',
            time: '30 minutes'
          },
          {
            step: 2,
            action: 'Group related components by feature',
            time: '2-3 hours'
          },
          {
            step: 3,
            action: 'Extract shared utilities and types',
            time: '1-2 hours'
          },
          {
            step: 4,
            action: 'Update import paths and barrel exports',
            command: 'find src -name "index.ts" -exec touch {} \\;',
            time: '1-2 hours'
          }
        ],
        verification: [
          'Clear feature boundaries',
          'Shared code properly extracted',
          'Import paths simplified',
          'Build time improved'
        ],
        businessImpact: '40% faster feature development, easier team collaboration',
        riskLevel: 'low'
      });
    }

    // Performance Issues
    if (analysisData.performance.bundleSize.total > 500000) {
      issues.performance.push({
        id: 'perf-1',
        title: `Large bundle size (${Math.round(analysisData.performance.bundleSize.total / 1000)}KB)`,
        severity: 'medium',
        category: 'Bundle Optimization',
        description: 'Bundle size exceeds recommended limits, affecting load times',
        location: {
          file: 'webpack/vite config',
          line: undefined,
          function: undefined
        },
        impact: 'Slower page loads, poor user experience, higher bounce rates',
        effort: {
          time: '2-4 hours',
          difficulty: 'medium'
        },
        steps: [
          {
            step: 1,
            action: 'Analyze bundle composition',
            command: 'npm run build -- --analyze',
            time: '15 minutes'
          },
          {
            step: 2,
            action: 'Implement code splitting for routes',
            command: 'React.lazy(() => import("./Component"))',
            time: '1-2 hours'
          },
          {
            step: 3,
            action: 'Enable tree shaking and minification',
            time: '30 minutes'
          },
          {
            step: 4,
            action: 'Optimize dependencies and remove unused packages',
            command: 'npm uninstall unused-package',
            time: '1 hour'
          }
        ],
        verification: [
          'Bundle size reduced by 30%+',
          'Load time under 3 seconds',
          'Lighthouse score improved',
          'No functionality broken'
        ],
        businessImpact: '25% better user retention, improved SEO ranking',
        riskLevel: 'low'
      });
    }

    // Business Issues
    if (analysisData.business.userEngagement.stars < 100) {
      issues.business.push({
        id: 'business-1',
        title: `Low community engagement (${analysisData.business.userEngagement.stars} stars)`,
        severity: 'medium',
        category: 'Community Growth',
        description: 'Repository has limited community engagement and visibility',
        location: {
          file: 'README.md, documentation',
          line: undefined,
          function: undefined
        },
        impact: 'Limited adoption, fewer contributors, reduced project visibility',
        effort: {
          time: '4-6 hours',
          difficulty: 'easy'
        },
        steps: [
          {
            step: 1,
            action: 'Improve README with clear value proposition',
            time: '1 hour'
          },
          {
            step: 2,
            action: 'Add comprehensive documentation',
            command: 'mkdir docs && touch docs/getting-started.md',
            time: '2-3 hours'
          },
          {
            step: 3,
            action: 'Create contribution guidelines',
            command: 'touch CONTRIBUTING.md',
            time: '30 minutes'
          },
          {
            step: 4,
            action: 'Add demo/examples and screenshots',
            time: '1-2 hours'
          }
        ],
        verification: [
          'Clear project description',
          'Easy setup instructions',
          'Visual examples included',
          'Contribution process documented'
          ],
        businessImpact: '200% increase in stars, 5x more contributors, better project adoption',
        riskLevel: 'low'
      });
    }

    return issues;
  };

  const DetailedIssueCard: React.FC<{ issue: DetailedIssue }> = ({ issue }) => {
    const isExpanded = expandedIssues.has(issue.id);

    return (
      <div className="glass rounded-xl border hover:border-blue-400/30 transition-all duration-300">
        <button
          onClick={() => toggleIssue(issue.id)}
          className="w-full p-4 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className={`px-2 py-1 rounded text-xs font-bold ${getSeverityColor(issue.severity)}`}>
              {issue.severity.toUpperCase()}
            </span>
            <div className="text-left">
              <h5 className="font-bold text-white">{issue.title}</h5>
              <p className="text-gray-400 text-sm">{issue.category} • {issue.effort.time}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-1 rounded text-xs ${getDifficultyColor(issue.effort.difficulty)}`}>
              {issue.effort.difficulty}
            </span>
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="border-t border-gray-700/50"
            >
              <div className="p-6 space-y-6">
                {/* Problem Description */}
                <div>
                  <h6 className="font-bold text-orange-400 mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Problem Description
                  </h6>
                  <p className="text-gray-300 text-sm">{issue.description}</p>
                  <div className="mt-2 p-3 bg-gray-900/50 rounded text-sm">
                    <strong className="text-blue-400">Location:</strong> {issue.location.file}
                    {issue.location.line && <span className="text-gray-400"> (line {issue.location.line})</span>}
                  </div>
                </div>

                {/* Impact Analysis */}
                <div>
                  <h6 className="font-bold text-red-400 mb-2 flex items-center gap-2">
                    <TrendingDown className="w-4 h-4" />
                    Impact Analysis
                  </h6>
                  <p className="text-gray-300 text-sm mb-2">{issue.impact}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-400">Risk Level:</span>
                    <span className={`font-bold ${getRiskColor(issue.riskLevel)}`}>
                      {issue.riskLevel.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Step-by-Step Solution */}
                <div>
                  <h6 className="font-bold text-green-400 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Step-by-Step Solution ({issue.effort.time})
                  </h6>
                  <div className="space-y-3">
                    {issue.steps.map((step, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-gray-900/30 rounded">
                        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {step.step}
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-300 text-sm font-medium">{step.action}</p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-gray-500 text-xs">{step.time}</span>
                          </div>
                          {step.command && (
                            <div className="mt-2 p-2 bg-black/50 rounded text-sm">
                              <code className="text-green-400">{step.command}</code>
                              <button
                                onClick={() => copyToClipboard(step.command!)}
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

                {/* Before/After Code */}
                {issue.beforeAfter && (
                  <div>
                    <h6 className="font-bold text-purple-400 mb-3 flex items-center gap-2">
                      <GitCommit className="w-4 h-4" />
                      Before/After
                    </h6>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-red-400 text-sm font-medium mb-2">Before:</p>
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-sm">
                          <code className="text-gray-300">{issue.beforeAfter.before}</code>
                        </div>
                      </div>
                      <div>
                        <p className="text-green-400 text-sm font-medium mb-2">After:</p>
                        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded text-sm">
                          <code className="text-gray-300">{issue.beforeAfter.after}</code>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Verification Checklist */}
                <div>
                  <h6 className="font-bold text-blue-400 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Verification Checklist
                  </h6>
                  <div className="space-y-2">
                    {issue.verification.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <div className="w-4 h-4 border border-gray-600 rounded flex items-center justify-center">
                          <div className="w-2 h-2 bg-blue-400 rounded opacity-0 hover:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-gray-300">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Business Impact */}
                <div className="p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                  <h6 className="font-bold text-green-400 mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Business Impact
                  </h6>
                  <p className="text-gray-300 text-sm">{issue.businessImpact}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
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
              Collecting real data from GitHub Security APIs...
            </p>
            <p className="text-gray-500 text-sm">
              {openaiKey ? 'Synthesizing with OpenAI for enhanced insights' : 'Basic analysis mode (no OpenAI key)'}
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

        {/* Intelligence Sections with Detailed Issues */}
        {analysisData && (
          <div className="space-y-8">
            {(() => {
              const detailedIssues = generateDetailedIssues(analysisData);
              
              return (
                <>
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
                          <p className="text-gray-400">
                            {detailedIssues.security.length} actionable security issues found
                          </p>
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
                          <div className="p-6 space-y-4">
                            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                              <Terminal className="w-5 h-5 text-red-400" />
                              Detailed Security Issues ({detailedIssues.security.length})
                            </h4>
                            
                            {detailedIssues.security.length > 0 ? (
                              <div className="space-y-4">
                                {detailedIssues.security.map((issue) => (
                                  <DetailedIssueCard key={issue.id} issue={issue} />
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-8">
                                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                                <h4 className="text-lg font-bold text-green-400 mb-2">No Critical Security Issues</h4>
                                <p className="text-gray-400">
                                  Your repository appears to be secure based on current analysis.
                                </p>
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
                      className="w-full p-6 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center glow-neon">
                          <Code className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-left">
                          <h3 className="text-xl font-bold text-white">Code Quality Intelligence</h3>
                          <p className="text-gray-400">
                            {detailedIssues.codeQuality.length} code quality improvements identified
                          </p>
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
                          <div className="p-6 space-y-4">
                            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                              <BarChart3 className="w-5 h-5 text-blue-400" />
                              Detailed Code Quality Issues ({detailedIssues.codeQuality.length})
                            </h4>
                            
                            {detailedIssues.codeQuality.length > 0 ? (
                              <div className="space-y-4">
                                {detailedIssues.codeQuality.map((issue) => (
                                  <DetailedIssueCard key={issue.id} issue={issue} />
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-8">
                                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                                <h4 className="text-lg font-bold text-green-400 mb-2">Excellent Code Quality</h4>
                                <p className="text-gray-400">
                                  No major code quality issues detected.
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
                          <h3 className="text-xl font-bold text-white">Architecture Intelligence</h3>
                          <p className="text-gray-400">
                            {detailedIssues.architecture.length} architectural improvements suggested
                          </p>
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
                          <div className="p-6 space-y-4">
                            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                              <Building className="w-5 h-5 text-purple-400" />
                              Detailed Architecture Issues ({detailedIssues.architecture.length})
                            </h4>
                            
                            {detailedIssues.architecture.length > 0 ? (
                              <div className="space-y-4">
                                {detailedIssues.architecture.map((issue) => (
                                  <DetailedIssueCard key={issue.id} issue={issue} />
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-8">
                                <Building className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                                <h4 className="text-lg font-bold text-white mb-2">Solid Architecture</h4>
                                <p className="text-gray-400">
                                  Your project architecture follows good practices.
                                </p>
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
                      className="w-full p-6 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-neon">
                          <Zap className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-left">
                          <h3 className="text-xl font-bold text-white">Performance Intelligence</h3>
                          <p className="text-gray-400">
                            {detailedIssues.performance.length} performance optimizations available
                          </p>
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
                          <div className="p-6 space-y-4">
                            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                              <Zap className="w-5 h-5 text-green-400" />
                              Detailed Performance Issues ({detailedIssues.performance.length})
                            </h4>
                            
                            {detailedIssues.performance.length > 0 ? (
                              <div className="space-y-4">
                                {detailedIssues.performance.map((issue) => (
                                  <DetailedIssueCard key={issue.id} issue={issue} />
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-8">
                                <Zap className="w-16 h-16 text-green-400 mx-auto mb-4" />
                                <h4 className="text-lg font-bold text-white mb-2">Optimized Performance</h4>
                                <p className="text-gray-400">
                                  No major performance bottlenecks detected.
                                </p>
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
                      onClick={() => toggleSection('business')}
                      className="w-full p-6 flex items-center justify-between hover:bg-gray-800/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center glow-neon">
                          <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <div className="text-left">
                          <h3 className="text-xl font-bold text-white">Business Intelligence</h3>
                          <p className="text-gray-400">
                            {detailedIssues.business.length} growth opportunities identified
                          </p>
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
                          <div className="p-6 space-y-4">
                            <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                              <TrendingUp className="w-5 h-5 text-yellow-400" />
                              Detailed Business Issues ({detailedIssues.business.length})
                            </h4>
                            
                            {detailedIssues.business.length > 0 ? (
                              <div className="space-y-4">
                                {detailedIssues.business.map((issue) => (
                                  <DetailedIssueCard key={issue.id} issue={issue} />
                                ))}
                              </div>
                            ) : (
                              <div className="text-center py-8">
                                <TrendingUp className="w-16 h-16 text-yellow-400 mx-auto mb-4" />
                                <h4 className="text-lg font-bold text-white mb-2">Strong Business Position</h4>
                                <p className="text-gray-400">
                                  Your project shows good market engagement.
                                </p>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              );
            })()}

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
                        <div key={index} className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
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