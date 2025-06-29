import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft,
  Github,
  Star,
  GitFork,
  Calendar,
  ExternalLink,
  Play,
  Zap,
  Brain,
  Shield,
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
  Lightbulb,
  Rocket,
  ChevronRight,
  Plus,
  Terminal,
  GitCommit,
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
  FileText,
  GitBranch,
  Clock3,
  Hash,
  LogOut,
  Key,
  Copy,
  ChevronDown,
  Info,
  AlertCircle,
  Wrench,
  Bug,
  Zap as ZapIcon
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
import AIRecommendations from './AIRecommendations';

interface RepositoryAnalysisProps {
  repo: GitHubRepo;
  user: GitHubUser;
  onBack: () => void;
  onLogout: () => void;
}

interface AnalysisResult {
  summary: {
    overallScore: number;
    criticalIssues: string[];
    recommendedActions: string[];
  };
  detailedAnalysis: {
    overallScore: number;
    maintainabilityIndex: number;
    technicalDebt: {
      hours: number;
      cost: string;
      breakdown: {
        eslint: number;
        duplicates: number;
        complexity: number;
        typescript: number;
      };
    };
    eslint: {
      totalFiles: number;
      totalErrors: number;
      totalWarnings: number;
      fixableIssues: number;
      topRules: Array<{
        rule: string;
        count: number;
        severity: 'error' | 'warning';
        fixable: boolean;
        description: string;
      }>;
      worstFiles: Array<{
        file: string;
        errors: number;
        warnings: number;
        issues: string[];
      }>;
      detailedIssues: Array<{
        file: string;
        line: number;
        column: number;
        rule: string;
        message: string;
        severity: 'error' | 'warning';
        fixable: boolean;
      }>;
      fixCommand: string;
    };
    duplicateCode: {
      percentage: number;
      totalLines: number;
      duplicatedLines: number;
      blocks: Array<{
        files: string[];
        lines: number;
        similarity: number;
        fragment: string;
        recommendation: string;
      }>;
      worstOffenders: Array<{
        file1: string;
        file2: string;
        duplicatedLines: number;
        percentage: number;
      }>;
    };
    complexity: {
      circularDependencies: string[][];
      orphanedFiles: string[];
      dependencyCount: number;
      recommendations: string[];
    };
    typescript: {
      errors: number;
      warnings: number;
      suggestions: number;
      issues: Array<{
        file: string;
        line: number;
        message: string;
        severity: 'error' | 'warning' | 'suggestion';
        code: number;
      }>;
    };
    fileAnalysis: {
      totalFiles: number;
      averageFileSize: number;
      largestFiles: Array<{
        path: string;
        lines: number;
        size: number;
        recommendation: string;
      }>;
    };
  };
  aiInsights: string;
  actionPlan: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  estimatedValue: string;
  generatedAt: string;
}

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ repo, user, onBack, onLogout }) => {
  const [analysisMode, setAnalysisMode] = useState<'select' | 'demo' | 'real'>('select');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['overview']));
  const [copiedCommands, setCopiedCommands] = useState<Set<string>>(new Set());
  const [openaiKey, setOpenaiKey] = useState('');
  const [showOpenaiInput, setShowOpenaiInput] = useState(false);

  // Debug logging for state changes
  useEffect(() => {
    console.log('🔍 RepositoryAnalysis State Debug:', {
      analysisMode,
      hasAnalysisResult: !!analysisResult,
      analysisResultKeys: analysisResult ? Object.keys(analysisResult) : null,
      loading,
      error,
      progress,
      currentStep
    });
  }, [analysisMode, analysisResult, loading, error, progress, currentStep]);

  const runDemoAnalysis = async () => {
    console.log('🎬 Starting demo analysis...');
    setLoading(true);
    setError(null);
    setProgress(0);
    setCurrentStep('Initializing demo analysis...');

    // Simulate realistic analysis progress
    const steps = [
      { step: 'Cloning repository...', progress: 10, delay: 800 },
      { step: 'Running ESLint analysis...', progress: 25, delay: 1200 },
      { step: 'Detecting duplicate code...', progress: 45, delay: 1000 },
      { step: 'Analyzing complexity...', progress: 65, delay: 900 },
      { step: 'TypeScript compilation check...', progress: 80, delay: 800 },
      { step: 'Generating insights...', progress: 95, delay: 700 },
      { step: 'Analysis complete!', progress: 100, delay: 500 }
    ];

    try {
      for (const { step, progress: stepProgress, delay } of steps) {
        setCurrentStep(step);
        setProgress(stepProgress);
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      // Generate comprehensive demo data
      const demoResult: AnalysisResult = {
        summary: {
          overallScore: 78,
          criticalIssues: [
            '12 ESLint errors need immediate attention',
            '8.5% code duplication detected',
            '3 circular dependencies found'
          ],
          recommendedActions: [
            'Run npx eslint . --fix to auto-fix 8 issues',
            'Refactor 4 duplicate code blocks',
            'Resolve circular dependencies in utils/',
            'Add TypeScript strict mode',
            'Implement pre-commit hooks'
          ]
        },
        detailedAnalysis: {
          overallScore: 78,
          maintainabilityIndex: 78,
          technicalDebt: {
            hours: 16,
            cost: '$1,600',
            breakdown: {
              eslint: 6,
              duplicates: 4,
              complexity: 4,
              typescript: 2
            }
          },
          eslint: {
            totalFiles: 24,
            totalErrors: 12,
            totalWarnings: 18,
            fixableIssues: 8,
            topRules: [
              { rule: 'no-unused-vars', count: 8, severity: 'error', fixable: true, description: 'Variables declared but never used' },
              { rule: 'prefer-const', count: 6, severity: 'warning', fixable: true, description: 'Variables that should be constants' },
              { rule: 'no-console', count: 5, severity: 'warning', fixable: false, description: 'Console statements left in code' },
              { rule: 'max-len', count: 4, severity: 'warning', fixable: false, description: 'Lines exceeding maximum length' },
              { rule: 'eqeqeq', count: 3, severity: 'error', fixable: true, description: 'Use of == instead of ===' }
            ],
            worstFiles: [
              { file: 'src/utils/helpers.js', errors: 4, warnings: 3, issues: ['no-unused-vars: unused variable', 'prefer-const: should use const'] },
              { file: 'src/components/Dashboard.tsx', errors: 3, warnings: 5, issues: ['max-len: line too long', 'no-console: console.log found'] },
              { file: 'src/services/api.ts', errors: 2, warnings: 4, issues: ['eqeqeq: use === instead of =='] }
            ],
            detailedIssues: [
              { file: 'src/utils/helpers.js', line: 15, column: 7, rule: 'no-unused-vars', message: "'tempVar' is assigned a value but never used", severity: 'error', fixable: true },
              { file: 'src/components/Dashboard.tsx', line: 42, column: 5, rule: 'no-console', message: 'Unexpected console statement', severity: 'warning', fixable: false },
              { file: 'src/services/api.ts', line: 28, column: 12, rule: 'eqeqeq', message: 'Expected === and instead saw ==', severity: 'error', fixable: true }
            ],
            fixCommand: 'npx eslint . --fix # Will fix 8 issues automatically'
          },
          duplicateCode: {
            percentage: 8.5,
            totalLines: 2840,
            duplicatedLines: 241,
            blocks: [
              { files: ['src/utils/validation.js', 'src/helpers/check.js'], lines: 15, similarity: 100, fragment: 'function validateEmail(email) {\n  const regex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;\n  return regex.test(email);\n}', recommendation: 'Extract email validation into shared utility' },
              { files: ['src/components/UserCard.tsx', 'src/components/ProfileCard.tsx'], lines: 12, similarity: 95, fragment: 'const handleClick = () => {\n  setLoading(true);\n  // API call logic\n}', recommendation: 'Create reusable click handler hook' }
            ],
            worstOffenders: [
              { file1: 'src/utils/validation.js', file2: 'src/helpers/check.js', duplicatedLines: 45, percentage: 15.8 },
              { file1: 'src/components/UserCard.tsx', file2: 'src/components/ProfileCard.tsx', duplicatedLines: 32, percentage: 11.3 }
            ]
          },
          complexity: {
            circularDependencies: [
              ['src/utils/helpers.js', 'src/services/api.ts', 'src/utils/helpers.js'],
              ['src/components/Dashboard.tsx', 'src/hooks/useData.ts', 'src/components/Dashboard.tsx']
            ],
            orphanedFiles: ['src/legacy/oldUtils.js', 'src/temp/backup.ts'],
            dependencyCount: 156,
            recommendations: [
              'Fix 2 circular dependencies',
              'Remove 2 orphaned files',
              'Implement dependency injection',
              'Use barrel exports for cleaner imports'
            ]
          },
          typescript: {
            errors: 5,
            warnings: 8,
            suggestions: 12,
            issues: [
              { file: 'src/types/user.ts', line: 12, message: "Property 'id' is missing in type", severity: 'error', code: 2339 },
              { file: 'src/components/Form.tsx', line: 25, message: 'Parameter implicitly has an any type', severity: 'warning', code: 7006 },
              { file: 'src/utils/format.ts', line: 8, message: 'Return type annotation missing', severity: 'suggestion', code: 2794 }
            ]
          },
          fileAnalysis: {
            totalFiles: 24,
            averageFileSize: 340,
            largestFiles: [
              { path: 'src/components/Dashboard.tsx', lines: 485, size: 15420, recommendation: 'Consider breaking into smaller components' },
              { path: 'src/services/api.ts', lines: 320, size: 12100, recommendation: 'Split into multiple service files' },
              { path: 'src/utils/helpers.js', lines: 280, size: 8900, recommendation: 'Extract utility functions into separate modules' }
            ]
          }
        },
        aiInsights: `Analysis of ${repo.name}: The codebase shows good overall structure with a score of 78/100. Main areas for improvement include reducing ESLint violations (12 errors), addressing code duplication (8.5%), and resolving circular dependencies. The technical debt of 16 hours is manageable and can be addressed systematically.`,
        actionPlan: {
          immediate: [
            'Run npx eslint . --fix to auto-fix 8 issues',
            'Fix 12 ESLint errors manually',
            'Remove console.log statements from production code'
          ],
          shortTerm: [
            'Refactor 4 duplicate code blocks',
            'Resolve 2 circular dependencies',
            'Add TypeScript strict mode configuration',
            'Implement code review guidelines'
          ],
          longTerm: [
            'Set up pre-commit hooks for code quality',
            'Implement automated refactoring tools',
            'Establish comprehensive testing strategy',
            'Create coding standards documentation'
          ]
        },
        estimatedValue: 'Save 16 hours of technical debt = $1,600 in development efficiency',
        generatedAt: new Date().toISOString()
      };

      console.log('✅ Demo analysis complete, setting result:', demoResult);
      setAnalysisResult(demoResult);
      setAnalysisMode('demo');
    } catch (error) {
      console.error('❌ Demo analysis failed:', error);
      setError('Demo analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const runRealAnalysis = async () => {
    console.log('🚀 Starting real analysis for:', repo.full_name);
    setLoading(true);
    setError(null);
    setProgress(0);
    setCurrentStep('Initializing real analysis...');

    try {
      const requestBody = {
        repoFullName: repo.full_name,
        githubToken: user ? localStorage.getItem('github_token') : undefined,
        openaiKey: openaiKey || undefined
      };

      console.log('📡 Sending analysis request:', {
        repoFullName: requestBody.repoFullName,
        hasGithubToken: !!requestBody.githubToken,
        hasOpenaiKey: !!requestBody.openaiKey
      });

      const response = await fetch('http://localhost:3001/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      console.log('📡 Analysis response status:', response.status, response.statusText);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ Analysis API error:', errorData);
        throw new Error(errorData.message || `Analysis failed with status ${response.status}`);
      }

      const result = await response.json();
      console.log('✅ Real analysis complete, received result:', {
        hasResult: !!result,
        resultKeys: result ? Object.keys(result) : null,
        summaryScore: result?.summary?.overallScore,
        detailedScore: result?.detailedAnalysis?.overallScore,
        eslintFiles: result?.detailedAnalysis?.eslint?.totalFiles,
        eslintErrors: result?.detailedAnalysis?.eslint?.totalErrors
      });

      if (!result || typeof result !== 'object') {
        throw new Error('Invalid analysis result received from server');
      }

      // Ensure the result has the expected structure
      const validatedResult: AnalysisResult = {
        summary: result.summary || {
          overallScore: 0,
          criticalIssues: [],
          recommendedActions: []
        },
        detailedAnalysis: result.detailedAnalysis || {
          overallScore: 0,
          maintainabilityIndex: 0,
          technicalDebt: { hours: 0, cost: '$0', breakdown: { eslint: 0, duplicates: 0, complexity: 0, typescript: 0 } },
          eslint: { totalFiles: 0, totalErrors: 0, totalWarnings: 0, fixableIssues: 0, topRules: [], worstFiles: [], detailedIssues: [], fixCommand: '' },
          duplicateCode: { percentage: 0, totalLines: 0, duplicatedLines: 0, blocks: [], worstOffenders: [] },
          complexity: { circularDependencies: [], orphanedFiles: [], dependencyCount: 0, recommendations: [] },
          typescript: { errors: 0, warnings: 0, suggestions: 0, issues: [] },
          fileAnalysis: { totalFiles: 0, averageFileSize: 0, largestFiles: [] }
        },
        aiInsights: result.aiInsights || 'Analysis completed successfully.',
        actionPlan: result.actionPlan || { immediate: [], shortTerm: [], longTerm: [] },
        estimatedValue: result.estimatedValue || 'Analysis value estimation not available.',
        generatedAt: result.generatedAt || new Date().toISOString()
      };

      console.log('✅ Setting validated analysis result:', validatedResult);
      setAnalysisResult(validatedResult);
      setAnalysisMode('real');
      setProgress(100);
      setCurrentStep('Analysis complete!');

    } catch (error) {
      console.error('❌ Real analysis failed:', error);
      setError(error instanceof Error ? error.message : 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCommands(prev => new Set([...prev, id]));
      setTimeout(() => {
        setCopiedCommands(prev => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }, 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-green-400 to-green-600';
    if (score >= 60) return 'from-yellow-400 to-orange-500';
    if (score >= 40) return 'from-orange-400 to-red-500';
    return 'from-red-500 to-red-700';
  };

  const getSeverityColor = (severity: 'error' | 'warning' | 'suggestion') => {
    switch (severity) {
      case 'error': return 'text-red-400';
      case 'warning': return 'text-yellow-400';
      case 'suggestion': return 'text-blue-400';
      default: return 'text-gray-400';
    }
  };

  // Show loading state if we're analyzing or if we have no result yet
  if (loading || (analysisMode !== 'select' && !analysisResult)) {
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
                <ArrowLeft className="w-5 h-5 text-gray-400" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                  <Zap className="w-5 h-5 text-blue-400" />
                </div>
                <h1 className="text-xl font-black text-white">STACKS</h1>
              </div>
            </div>
            
            <button
              onClick={onLogout}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <LogOut className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-6 py-8 relative z-10">
          <div className="text-center">
            <div className="w-24 h-24 rounded-3xl glass-ultra glow-intense flex items-center justify-center mx-auto mb-8">
              <Brain className="w-12 h-12 text-purple-400 animate-pulse" />
            </div>
            
            <h2 className="text-4xl font-black text-white mb-4">
              {loading ? 'Analyzing Repository' : 'Loading Results'}
            </h2>
            <p className="text-gray-300 text-xl mb-8">
              {currentStep || 'Preparing analysis results...'}
            </p>
            
            {loading && (
              <div className="w-full max-w-md mx-auto mb-8">
                <div className="glass p-6 rounded-2xl">
                  <div className="w-full bg-gray-800 rounded-full h-3 mb-4">
                    <div 
                      className="bg-gradient-to-r from-blue-400 to-purple-400 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="text-white font-bold text-lg">{progress}%</div>
                </div>
              </div>
            )}
            
            <div className="liquid-loader mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  // Show mode selection if no mode is selected
  if (analysisMode === 'select') {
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
                <ArrowLeft className="w-5 h-5 text-gray-400" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                  <Zap className="w-5 h-5 text-blue-400" />
                </div>
                <h1 className="text-xl font-black text-white">STACKS</h1>
              </div>
            </div>
            
            <button
              onClick={onLogout}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <LogOut className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-6 py-8 relative z-10">
          {/* Repository Header */}
          <div className="prismatic rounded-3xl p-8 glow-intense mb-8">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon">
                <Github className="w-10 h-10 text-white" />
              </div>
              
              <div className="flex-1">
                <h1 className="text-3xl font-black text-white mb-2">{repo.name}</h1>
                {repo.description && (
                  <p className="text-gray-300 text-lg mb-4">{repo.description}</p>
                )}
                
                <div className="flex items-center gap-6 text-gray-400">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4" />
                    <span>{repo.stargazers_count}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GitFork className="w-4 h-4" />
                    <span>{repo.forks_count}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Updated {formatDate(repo.updated_at)}</span>
                  </div>
                  {repo.language && (
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-400" />
                      <span>{repo.language}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <a
                href={`https://github.com/${repo.full_name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 glass rounded-xl hover:bg-gray-700/20 transition-all duration-300"
              >
                <ExternalLink className="w-5 h-5 text-gray-400" />
              </a>
            </div>
          </div>

          {/* Analysis Mode Selection */}
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-black text-white mb-4">Choose Analysis Mode</h2>
              <p className="text-gray-300 text-lg">
                Select how you'd like to analyze this repository
              </p>
            </div>

            {/* OpenAI Key Input */}
            <div className="glass-strong rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Brain className="w-6 h-6 text-purple-400" />
                  <h3 className="text-xl font-bold text-white">AI Enhancement (Optional)</h3>
                </div>
                <button
                  onClick={() => setShowOpenaiInput(!showOpenaiInput)}
                  className="px-4 py-2 glass rounded-lg text-purple-400 hover:text-purple-300 transition-colors"
                >
                  {showOpenaiInput ? 'Hide' : 'Add OpenAI Key'}
                </button>
              </div>
              
              {showOpenaiInput && (
                <div className="space-y-3">
                  <input
                    type="password"
                    placeholder="sk-..."
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    className="w-full px-4 py-3 glass rounded-xl text-white placeholder-gray-400 border-0 focus:ring-2 focus:ring-purple-400 focus:outline-none font-medium"
                  />
                  <p className="text-gray-400 text-sm">
                    🧠 Adding your OpenAI key enables advanced AI insights and recommendations
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Demo Analysis */}
              <div className="glass-strong rounded-2xl p-8 hover:bg-blue-500/5 transition-all duration-300 magnetic">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center glow-neon mb-6">
                  <Play className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-4">Demo Analysis</h3>
                <p className="text-gray-300 mb-6">
                  See a comprehensive sample analysis with realistic data and insights
                </p>
                
                <ul className="space-y-2 mb-8 text-gray-400">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Instant results</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Sample ESLint analysis</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>Code quality metrics</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    <span>AI recommendations</span>
                  </li>
                </ul>
                
                <button
                  onClick={runDemoAnalysis}
                  disabled={loading}
                  className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button disabled:opacity-50"
                >
                  <Play className="w-5 h-5 inline mr-2" />
                  Run Demo Analysis
                </button>
              </div>

              {/* Real Analysis */}
              <div className="glass-strong rounded-2xl p-8 hover:bg-purple-500/5 transition-all duration-300 magnetic">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon mb-6">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-4">Real Analysis</h3>
                <p className="text-gray-300 mb-6">
                  Analyze the actual repository code with real tools and AI insights
                </p>
                
                <ul className="space-y-2 mb-8 text-gray-400">
                  <li className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <span>Real ESLint analysis</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <span>Duplicate code detection</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <span>Complexity analysis</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <span>TypeScript checking</span>
                  </li>
                </ul>
                
                <button
                  onClick={runRealAnalysis}
                  disabled={loading}
                  className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button disabled:opacity-50"
                >
                  <Zap className="w-5 h-5 inline mr-2" />
                  Run Real Analysis
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-8 glass-strong rounded-2xl p-6 border border-red-500/30">
              <div className="flex items-center gap-3 mb-3">
                <AlertTriangle className="w-6 h-6 text-red-400" />
                <h3 className="text-lg font-bold text-red-400">Analysis Failed</h3>
              </div>
              <p className="text-gray-300">{error}</p>
              <button
                onClick={() => setError(null)}
                className="mt-4 px-4 py-2 glass rounded-lg text-gray-400 hover:text-white transition-colors"
              >
                Dismiss
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show results if we have analysis data
  if (!analysisResult) {
    console.error('❌ No analysis result available but not in select mode');
    return (
      <div className="min-h-screen bg-black cyber-grid flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-4">No Analysis Results</h2>
          <p className="text-gray-300 mb-6">Analysis results are not available.</p>
          <button
            onClick={() => setAnalysisMode('select')}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform morph-button"
          >
            Back to Analysis Selection
          </button>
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
              onClick={() => setAnalysisMode('select')}
              className="p-2 glass rounded-lg hover:bg-gray-700/20 transition-all duration-300"
            >
              <ArrowLeft className="w-5 h-5 text-gray-400" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl glass-strong glow-electric flex items-center justify-center">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <h1 className="text-xl font-black text-white">STACKS</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-white font-bold text-sm">Analysis Complete</div>
              <div className="text-gray-400 text-xs">
                {analysisMode === 'demo' ? 'Demo Mode' : 'Real Analysis'}
              </div>
            </div>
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
        {/* Repository Header with Score */}
        <div className="prismatic rounded-3xl p-8 glow-intense mb-8">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon">
                <Github className="w-10 h-10 text-white" />
              </div>
              
              <div className="flex-1">
                <h1 className="text-3xl font-black text-white mb-2">{repo.name}</h1>
                {repo.description && (
                  <p className="text-gray-300 text-lg mb-4">{repo.description}</p>
                )}
                
                <div className="flex items-center gap-6 text-gray-400">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4" />
                    <span>{repo.stargazers_count}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <GitFork className="w-4 h-4" />
                    <span>{repo.forks_count}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Analyzed {formatDate(analysisResult.generatedAt)}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Overall Score */}
            <div className="text-center">
              <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${getScoreColor(analysisResult.summary.overallScore)} flex items-center justify-center glow-neon mb-3`}>
                <span className="text-3xl font-black text-white">
                  {analysisResult.summary.overallScore}
                </span>
              </div>
              <div className="text-white font-bold">Overall Score</div>
              <div className="text-gray-400 text-sm">Code Quality</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="glass-strong rounded-2xl p-2 mb-8">
          <div className="flex gap-2">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'eslint', label: 'Code Quality', icon: Code },
              { id: 'duplicates', label: 'Duplicates', icon: Copy },
              { id: 'complexity', label: 'Complexity', icon: Network },
              { id: 'typescript', label: 'TypeScript', icon: FileText },
              { id: 'recommendations', label: 'AI Insights', icon: Brain }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold text-sm transition-all duration-300 ${
                  activeTab === tab.id
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/30'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="glass-strong rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center">
                        <Bug className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-white">
                          {analysisResult.detailedAnalysis.eslint.totalErrors}
                        </div>
                        <div className="text-gray-400 text-sm">ESLint Errors</div>
                      </div>
                    </div>
                  </div>

                  <div className="glass-strong rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                        <AlertTriangle className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-white">
                          {analysisResult.detailedAnalysis.eslint.totalWarnings}
                        </div>
                        <div className="text-gray-400 text-sm">Warnings</div>
                      </div>
                    </div>
                  </div>

                  <div className="glass-strong rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center">
                        <Copy className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-white">
                          {analysisResult.detailedAnalysis.duplicateCode.percentage.toFixed(1)}%
                        </div>
                        <div className="text-gray-400 text-sm">Duplicates</div>
                      </div>
                    </div>
                  </div>

                  <div className="glass-strong rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="text-2xl font-black text-white">
                          {analysisResult.detailedAnalysis.technicalDebt.hours}h
                        </div>
                        <div className="text-gray-400 text-sm">Tech Debt</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Critical Issues */}
                <div className="glass-strong rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                    Critical Issues
                  </h3>
                  <div className="space-y-3">
                    {analysisResult.summary.criticalIssues.map((issue, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 glass rounded-lg">
                        <AlertCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-300">{issue}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Plan */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="glass-strong rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-red-400" />
                      Immediate
                    </h4>
                    <div className="space-y-2">
                      {analysisResult.actionPlan.immediate.map((action, index) => (
                        <div key={index} className="text-gray-300 text-sm p-2 glass rounded">
                          {action}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-strong rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5 text-yellow-400" />
                      Short Term
                    </h4>
                    <div className="space-y-2">
                      {analysisResult.actionPlan.shortTerm.map((action, index) => (
                        <div key={index} className="text-gray-300 text-sm p-2 glass rounded">
                          {action}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="glass-strong rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-green-400" />
                      Long Term
                    </h4>
                    <div className="space-y-2">
                      {analysisResult.actionPlan.longTerm.map((action, index) => (
                        <div key={index} className="text-gray-300 text-sm p-2 glass rounded">
                          {action}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'eslint' && (
              <div className="space-y-8">
                {/* ESLint Overview */}
                <div className="glass-strong rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3">
                      <Code className="w-6 h-6 text-blue-400" />
                      ESLint Analysis
                    </h3>
                    <div className="text-gray-400 text-sm">
                      {analysisResult.detailedAnalysis.eslint.totalFiles} files analyzed
                    </div>
                  </div>

                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-2xl font-bold text-red-400">
                        {analysisResult.detailedAnalysis.eslint.totalErrors}
                      </div>
                      <div className="text-gray-400 text-sm">Errors</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-2xl font-bold text-yellow-400">
                        {analysisResult.detailedAnalysis.eslint.totalWarnings}
                      </div>
                      <div className="text-gray-400 text-sm">Warnings</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-2xl font-bold text-green-400">
                        {analysisResult.detailedAnalysis.eslint.fixableIssues}
                      </div>
                      <div className="text-gray-400 text-sm">Auto-fixable</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-2xl font-bold text-blue-400">
                        {analysisResult.detailedAnalysis.eslint.totalFiles}
                      </div>
                      <div className="text-gray-400 text-sm">Files</div>
                    </div>
                  </div>

                  {/* Fix Command */}
                  {analysisResult.detailedAnalysis.eslint.fixableIssues > 0 && (
                    <div className="p-4 bg-gray-900/50 rounded-lg mb-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-green-400 font-medium mb-1">Quick Fix Available</div>
                          <code className="text-green-400 font-mono text-sm">
                            {analysisResult.detailedAnalysis.eslint.fixCommand}
                          </code>
                        </div>
                        <button
                          onClick={() => copyToClipboard(analysisResult.detailedAnalysis.eslint.fixCommand, 'eslint-fix')}
                          className="p-2 glass rounded hover:bg-gray-700/20 transition-colors"
                        >
                          {copiedCommands.has('eslint-fix') ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-gray-400" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Top Rules */}
                {analysisResult.detailedAnalysis.eslint.topRules.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <button
                      onClick={() => toggleSection('eslint-rules')}
                      className="w-full flex items-center justify-between mb-4"
                    >
                      <h4 className="text-lg font-bold text-white">Top ESLint Rules</h4>
                      {expandedSections.has('eslint-rules') ? 
                        <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      }
                    </button>

                    <AnimatePresence>
                      {expandedSections.has('eslint-rules') && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-3"
                        >
                          {analysisResult.detailedAnalysis.eslint.topRules.map((rule, index) => (
                            <div key={index} className="flex items-center justify-between p-3 glass rounded-lg">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                  <code className="text-blue-400 font-mono text-sm">{rule.rule}</code>
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    rule.severity === 'error' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                                  }`}>
                                    {rule.severity}
                                  </span>
                                  {rule.fixable && (
                                    <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-medium">
                                      fixable
                                    </span>
                                  )}
                                </div>
                                <div className="text-gray-300 text-sm">{rule.description}</div>
                              </div>
                              <div className="text-white font-bold text-lg">{rule.count}</div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Worst Files */}
                {analysisResult.detailedAnalysis.eslint.worstFiles.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <button
                      onClick={() => toggleSection('eslint-files')}
                      className="w-full flex items-center justify-between mb-4"
                    >
                      <h4 className="text-lg font-bold text-white">Files with Most Issues</h4>
                      {expandedSections.has('eslint-files') ? 
                        <ChevronDown className="w-5 h-5 text-gray-400" /> : 
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      }
                    </button>

                    <AnimatePresence>
                      {expandedSections.has('eslint-files') && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-4"
                        >
                          {analysisResult.detailedAnalysis.eslint.worstFiles.map((file, index) => (
                            <div key={index} className="p-4 glass rounded-lg">
                              <div className="flex items-center justify-between mb-3">
                                <code className="text-blue-400 font-mono text-sm">{file.file}</code>
                                <div className="flex items-center gap-4 text-sm">
                                  <span className="text-red-400">{file.errors} errors</span>
                                  <span className="text-yellow-400">{file.warnings} warnings</span>
                                </div>
                              </div>
                              <div className="space-y-1">
                                {file.issues.slice(0, 3).map((issue, issueIndex) => (
                                  <div key={issueIndex} className="text-gray-300 text-sm">
                                    • {issue}
                                  </div>
                                ))}
                                {file.issues.length > 3 && (
                                  <div className="text-gray-500 text-sm">
                                    +{file.issues.length - 3} more issues
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'duplicates' && (
              <div className="space-y-8">
                {/* Duplicate Code Overview */}
                <div className="glass-strong rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <Copy className="w-6 h-6 text-purple-400" />
                    Duplicate Code Analysis
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-purple-400 mb-2">
                        {analysisResult.detailedAnalysis.duplicateCode.percentage.toFixed(1)}%
                      </div>
                      <div className="text-gray-400 text-sm">Duplication</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-white mb-2">
                        {analysisResult.detailedAnalysis.duplicateCode.duplicatedLines}
                      </div>
                      <div className="text-gray-400 text-sm">Duplicate Lines</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-blue-400 mb-2">
                        {analysisResult.detailedAnalysis.duplicateCode.blocks.length}
                      </div>
                      <div className="text-gray-400 text-sm">Blocks Found</div>
                    </div>
                  </div>

                  {analysisResult.detailedAnalysis.duplicateCode.percentage > 5 && (
                    <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                      <div className="flex items-center gap-2 text-yellow-400 font-medium mb-2">
                        <AlertTriangle className="w-4 h-4" />
                        High Duplication Detected
                      </div>
                      <div className="text-gray-300 text-sm">
                        Code duplication above 5% can impact maintainability. Consider refactoring duplicate blocks into shared utilities.
                      </div>
                    </div>
                  )}
                </div>

                {/* Duplicate Blocks */}
                {analysisResult.detailedAnalysis.duplicateCode.blocks.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-white mb-4">Duplicate Code Blocks</h4>
                    <div className="space-y-4">
                      {analysisResult.detailedAnalysis.duplicateCode.blocks.map((block, index) => (
                        <div key={index} className="p-4 glass rounded-lg">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <span className="text-purple-400 font-bold">Block {index + 1}</span>
                              <span className="text-gray-400 text-sm">{block.lines} lines</span>
                              <span className="text-gray-400 text-sm">{block.similarity}% similar</span>
                            </div>
                          </div>
                          <div className="mb-3">
                            <div className="text-gray-400 text-sm mb-1">Files:</div>
                            <div className="flex flex-wrap gap-2">
                              {block.files.map((file, fileIndex) => (
                                <code key={fileIndex} className="text-blue-400 bg-gray-900/50 px-2 py-1 rounded text-sm">
                                  {file}
                                </code>
                              ))}
                            </div>
                          </div>
                          <div className="mb-3">
                            <div className="text-gray-400 text-sm mb-1">Code Fragment:</div>
                            <pre className="text-gray-300 bg-gray-900/50 p-3 rounded text-sm overflow-x-auto">
                              {block.fragment}
                            </pre>
                          </div>
                          <div className="text-green-400 text-sm">
                            💡 {block.recommendation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'complexity' && (
              <div className="space-y-8">
                {/* Complexity Overview */}
                <div className="glass-strong rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <Network className="w-6 h-6 text-orange-400" />
                    Complexity Analysis
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-red-400 mb-2">
                        {analysisResult.detailedAnalysis.complexity.circularDependencies.length}
                      </div>
                      <div className="text-gray-400 text-sm">Circular Dependencies</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-yellow-400 mb-2">
                        {analysisResult.detailedAnalysis.complexity.orphanedFiles.length}
                      </div>
                      <div className="text-gray-400 text-sm">Orphaned Files</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-blue-400 mb-2">
                        {analysisResult.detailedAnalysis.complexity.dependencyCount}
                      </div>
                      <div className="text-gray-400 text-sm">Total Dependencies</div>
                    </div>
                  </div>
                </div>

                {/* Circular Dependencies */}
                {analysisResult.detailedAnalysis.complexity.circularDependencies.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-red-400" />
                      Circular Dependencies
                    </h4>
                    <div className="space-y-3">
                      {analysisResult.detailedAnalysis.complexity.circularDependencies.map((cycle, index) => (
                        <div key={index} className="p-3 glass rounded-lg">
                          <div className="text-red-400 font-medium mb-2">Cycle {index + 1}:</div>
                          <div className="flex items-center gap-2 text-sm">
                            {cycle.map((file, fileIndex) => (
                              <React.Fragment key={fileIndex}>
                                <code className="text-blue-400 bg-gray-900/50 px-2 py-1 rounded">
                                  {file}
                                </code>
                                {fileIndex < cycle.length - 1 && (
                                  <ChevronRight className="w-4 h-4 text-gray-400" />
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommendations */}
                {analysisResult.detailedAnalysis.complexity.recommendations.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-white mb-4">Recommendations</h4>
                    <div className="space-y-2">
                      {analysisResult.detailedAnalysis.complexity.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-lg">
                          <Lightbulb className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-300">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'typescript' && (
              <div className="space-y-8">
                {/* TypeScript Overview */}
                <div className="glass-strong rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                    <FileText className="w-6 h-6 text-blue-400" />
                    TypeScript Analysis
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-red-400 mb-2">
                        {analysisResult.detailedAnalysis.typescript.errors}
                      </div>
                      <div className="text-gray-400 text-sm">Errors</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-yellow-400 mb-2">
                        {analysisResult.detailedAnalysis.typescript.warnings}
                      </div>
                      <div className="text-gray-400 text-sm">Warnings</div>
                    </div>
                    <div className="text-center p-4 glass rounded-xl">
                      <div className="text-3xl font-bold text-blue-400 mb-2">
                        {analysisResult.detailedAnalysis.typescript.suggestions}
                      </div>
                      <div className="text-gray-400 text-sm">Suggestions</div>
                    </div>
                  </div>

                  {analysisResult.detailedAnalysis.typescript.errors === 0 && (
                    <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                      <div className="flex items-center gap-2 text-green-400 font-medium">
                        <CheckCircle className="w-4 h-4" />
                        No TypeScript compilation errors found!
                      </div>
                    </div>
                  )}
                </div>

                {/* TypeScript Issues */}
                {analysisResult.detailedAnalysis.typescript.issues.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <h4 className="text-lg font-bold text-white mb-4">TypeScript Issues</h4>
                    <div className="space-y-3">
                      {analysisResult.detailedAnalysis.typescript.issues.slice(0, 10).map((issue, index) => (
                        <div key={index} className="p-3 glass rounded-lg">
                          <div className="flex items-start gap-3">
                            <div className={`w-2 h-2 rounded-full mt-2 ${getSeverityColor(issue.severity)}`} />
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-1">
                                <code className="text-blue-400 font-mono text-sm">{issue.file}</code>
                                <span className="text-gray-400 text-sm">Line {issue.line}</span>
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                  issue.severity === 'error' ? 'bg-red-500/20 text-red-400' :
                                  issue.severity === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                                  'bg-blue-500/20 text-blue-400'
                                }`}>
                                  TS{issue.code}
                                </span>
                              </div>
                              <div className="text-gray-300 text-sm">{issue.message}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                      {analysisResult.detailedAnalysis.typescript.issues.length > 10 && (
                        <div className="text-center text-gray-400 text-sm">
                          +{analysisResult.detailedAnalysis.typescript.issues.length - 10} more issues
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'recommendations' && (
              <AIRecommendations 
                analysisData={analysisResult.detailedAnalysis}
                repoName={repo.name}
                repoDescription={repo.description}
                openaiKey={openaiKey}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default RepositoryAnalysis;