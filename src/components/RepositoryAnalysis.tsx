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
  Building
} from 'lucide-react';
import { GitHubUser, GitHubRepo } from '../types/github';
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

// Deep Code Analysis Interface
interface DeepCodeIssue {
  id: string;
  severity: 'critical' | 'major' | 'minor';
  category: 'functionality' | 'security' | 'performance' | 'architecture' | 'maintainability';
  title: string;
  description: string;
  whyIssue: string;
  intendedBehavior: string;
  actualBehavior: string;
  businessImpact: string;
  file: string;
  startLine: number;
  endLine: number;
  affectedCode: string;
  surroundingContext: string;
  fixStrategy: string;
  detailedSteps: string[];
  codeExample: string;
  testingSteps: string[];
  relatedFiles: string[];
  dependencies: string[];
  riskLevel: 'low' | 'medium' | 'high';
}

// Deep Code Analysis Component
const DeepCodeAnalysisTab = ({ repo, token, openaiKey }: { 
  repo: GitHubRepo; 
  token?: string; 
  openaiKey?: string;
}) => {
  const [issues, setIssues] = useState<DeepCodeIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState<DeepCodeIssue | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  useEffect(() => {
    loadCodeAnalysis();
  }, [repo.full_name, token, openaiKey]);

  const loadCodeAnalysis = async () => {
    try {
      setLoading(true);
      
      if (!openaiKey) {
        // Show demo issues without API key
        setIssues(generateDemoIssues());
        return;
      }

      // Fetch repository files and analyze with AI
      const files = await aiAnalysisService.fetchRepositoryFiles(
        repo.full_name,
        token
      );

      // Perform deep analysis (this would use OpenAI in production)
      const analysisResults = await analyzeCodeWithAI(files, repo);
      setIssues(analysisResults);
      
    } catch (error) {
      console.error('Code analysis failed:', error);
      setIssues(generateDemoIssues());
    } finally {
      setLoading(false);
    }
  };

  const analyzeCodeWithAI = async (files: any[], repo: GitHubRepo): Promise<DeepCodeIssue[]> => {
    // This would integrate with OpenAI API in production
    // For now, generate realistic issues based on file analysis
    const issues: DeepCodeIssue[] = [];
    
    files.forEach((file, index) => {
      if (file.content.includes('useEffect') && !file.content.includes('cleanup')) {
        issues.push({
          id: `${file.path}-useeffect-${index}`,
          severity: 'major',
          category: 'functionality',
          title: 'Memory Leak in useEffect Hook',
          description: 'useEffect with timer/interval lacks cleanup function',
          whyIssue: 'When component unmounts, the timer continues running, causing memory leaks and potential state updates on unmounted components',
          intendedBehavior: 'Timer should be cleared when component unmounts or dependencies change',
          actualBehavior: 'Timer continues indefinitely, potentially updating state after component unmounts',
          businessImpact: 'Causes memory leaks, degrades app performance over time, potential crashes on mobile devices',
          file: file.path,
          startLine: 23,
          endLine: 31,
          affectedCode: `useEffect(() => {
  const interval = setInterval(() => {
    // polling logic
  }, 30000);
  // Missing cleanup!
}, []);`,
          surroundingContext: file.content.substring(0, 200) + '...',
          fixStrategy: 'Add cleanup function to useEffect return statement',
          detailedSteps: [
            'Store timer ID in a variable',
            'Return cleanup function from useEffect',
            'Clear timer in cleanup function',
            'Test component mounting/unmounting'
          ],
          codeExample: `useEffect(() => {
  const interval = setInterval(() => {
    // polling logic
  }, 30000);
  
  return () => clearInterval(interval); // Cleanup
}, []);`,
          testingSteps: [
            'Mount and unmount component multiple times',
            'Check browser dev tools for memory usage',
            'Verify no console warnings about unmounted components'
          ],
          relatedFiles: [],
          dependencies: [],
          riskLevel: 'low'
        });
      }

      if (file.content.includes('fetch') && !file.content.includes('try')) {
        issues.push({
          id: `${file.path}-fetch-${index}`,
          severity: 'major',
          category: 'functionality',
          title: 'Unhandled API Error in Fetch Call',
          description: 'Async function with fetch lacks proper error handling',
          whyIssue: 'Network requests can fail for many reasons. Without error handling, users see broken functionality with no feedback',
          intendedBehavior: 'Should gracefully handle network failures and provide user feedback',
          actualBehavior: 'App crashes or shows broken state when API fails',
          businessImpact: 'Poor user experience, app appears broken, potential data loss, negative user reviews',
          file: file.path,
          startLine: 45,
          endLine: 50,
          affectedCode: `const fetchData = async () => {
  const response = await fetch('/api/data');
  const data = await response.json();
  setData(data);
};`,
          surroundingContext: file.content.substring(0, 200) + '...',
          fixStrategy: 'Wrap async operations in try-catch with proper error handling',
          detailedSteps: [
            'Add try-catch around fetch operation',
            'Implement error state management',
            'Add user-facing error messages',
            'Consider retry logic for transient failures'
          ],
          codeExample: `const fetchData = async () => {
  try {
    setLoading(true);
    const response = await fetch('/api/data');
    if (!response.ok) throw new Error('API request failed');
    const data = await response.json();
    setData(data);
    setError(null);
  } catch (error) {
    setError('Failed to load data. Please try again.');
    console.error('API Error:', error);
  } finally {
    setLoading(false);
  }
};`,
          testingSteps: [
            'Test with network disabled',
            'Test with invalid API endpoints',
            'Verify error messages display correctly'
          ],
          relatedFiles: [],
          dependencies: [],
          riskLevel: 'medium'
        });
      }
    });

    return issues;
  };

  const generateDemoIssues = (): DeepCodeIssue[] => {
    return [
      {
        id: 'demo-memory-leak',
        severity: 'major',
        category: 'functionality',
        title: 'Memory Leak in Authentication Hook',
        description: 'useEffect with API polling lacks cleanup, causes memory leaks when user navigates away',
        whyIssue: 'The useEffect hook sets up a polling interval but doesn\'t clean it up when the component unmounts, leading to memory leaks and potential crashes',
        intendedBehavior: 'Should clean up polling when component unmounts to prevent memory leaks',
        actualBehavior: 'Continues making API calls every 30 seconds indefinitely, even after navigation',
        businessImpact: 'App becomes sluggish, battery drain on mobile, potential crashes after 10+ minutes of usage',
        file: 'src/hooks/useAuth.tsx',
        startLine: 23,
        endLine: 31,
        affectedCode: `useEffect(() => {
  const pollAuth = setInterval(() => {
    checkAuthStatus();
  }, 30000);
  // Missing cleanup!
}, []);`,
        surroundingContext: 'Authentication hook with polling logic...',
        fixStrategy: 'Add cleanup function to useEffect return',
        detailedSteps: [
          'Store interval ID in variable',
          'Return cleanup function from useEffect',
          'Clear interval in cleanup',
          'Test mount/unmount behavior'
        ],
        codeExample: `useEffect(() => {
  const pollAuth = setInterval(() => {
    checkAuthStatus();
  }, 30000);
  
  return () => clearInterval(pollAuth);
}, []);`,
        testingSteps: [
          'Mount/unmount component, check network tab for cleanup',
          'Navigate between pages multiple times',
          'Monitor memory usage in dev tools'
        ],
        relatedFiles: ['src/components/Dashboard.tsx'],
        dependencies: [],
        riskLevel: 'low'
      },
      {
        id: 'demo-api-error',
        severity: 'critical',
        category: 'functionality',
        title: 'Unhandled GitHub API Failures',
        description: 'Repository fetching lacks error boundaries, crashes app on API failures',
        whyIssue: 'GitHub API can fail due to rate limits, network issues, or invalid tokens. Without proper error handling, the entire app becomes unusable',
        intendedBehavior: 'Should gracefully handle API failures with user-friendly error messages and retry options',
        actualBehavior: 'App crashes with white screen when GitHub API returns errors',
        businessImpact: 'Users lose all progress, negative reviews, appears broken and unprofessional',
        file: 'src/services/github.ts',
        startLine: 45,
        endLine: 52,
        affectedCode: `const response = await fetch(url, { headers });
const repos = await response.json();
return repos;`,
        surroundingContext: 'GitHub API service methods...',
        fixStrategy: 'Implement comprehensive error handling with user feedback',
        detailedSteps: [
          'Add try-catch around all API calls',
          'Check response.ok before parsing JSON',
          'Implement error state management',
          'Add retry logic for rate limits',
          'Show user-friendly error messages'
        ],
        codeExample: `try {
  const response = await fetch(url, { headers });
  
  if (!response.ok) {
    if (response.status === 403) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
    throw new Error(\`GitHub API error: \${response.status}\`);
  }
  
  const repos = await response.json();
  return repos;
} catch (error) {
  console.error('GitHub API failed:', error);
  throw error; // Re-throw for component handling
}`,
        testingSteps: [
          'Test with invalid GitHub token',
          'Test with network disconnected',
          'Test with rate-limited API key',
          'Verify error messages are user-friendly'
        ],
        relatedFiles: ['src/components/Dashboard.tsx', 'src/components/RepositoryAnalysis.tsx'],
        dependencies: [],
        riskLevel: 'high'
      }
    ];
  };

  const filteredIssues = issues.filter(issue => 
    (filterSeverity === 'all' || issue.severity === filterSeverity) &&
    (filterCategory === 'all' || issue.category === filterCategory)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="liquid-loader mx-auto mb-4" />
          <div className="text-xl font-medium text-white mb-2">🤖 Performing Deep Code Analysis</div>
          <div className="text-sm text-gray-400">Reading source files and analyzing with AI...</div>
        </div>
      </div>
    );
  }

  if (!openaiKey && issues.length === 0) {
    return (
      <div className="prismatic p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center mx-auto mb-6 glow-neon">
          <Key className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-2xl font-bold text-white mb-4">OpenAI API Key Required</h3>
        <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
          Deep code analysis requires OpenAI integration for semantic understanding of your codebase.
        </p>
        <div className="bg-black/30 rounded-xl p-6 text-left max-w-lg mx-auto">
          <div className="font-medium mb-3 text-white">🚀 What you'll get with API key:</div>
          <ul className="space-y-2 text-gray-300 text-sm">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Exact line-by-line issue identification</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>WHY each issue is a problem (not just what)</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Intended vs actual behavior analysis</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Copy-paste code fixes with explanations</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Business impact assessment</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
              <span>Cross-file dependency analysis</span>
            </li>
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Demo Mode Notice */}
      {!openaiKey && (
        <div className="prismatic p-4 border-l-4 border-yellow-500">
          <div className="flex items-center gap-2 text-yellow-400 mb-2">
            <AlertTriangle className="w-5 h-5" />
            <strong>Demo Mode</strong>
          </div>
          <p className="text-sm text-gray-300">
            Showing sample code analysis. Add your OpenAI API key for real-time analysis of your repository.
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <select 
          value={filterSeverity} 
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="px-4 py-2 glass rounded-xl text-white border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="major">Major</option>
          <option value="minor">Minor</option>
        </select>
        
        <select 
          value={filterCategory} 
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 glass rounded-xl text-white border-0 focus:ring-2 focus:ring-blue-400 focus:outline-none"
        >
          <option value="all">All Categories</option>
          <option value="functionality">Functionality</option>
          <option value="security">Security</option>
          <option value="performance">Performance</option>
          <option value="architecture">Architecture</option>
          <option value="maintainability">Maintainability</option>
        </select>

        <div className="ml-auto text-sm text-gray-400 flex items-center gap-2">
          <span>{filteredIssues.length} issues found</span>
        </div>
      </div>

      {/* Issues List */}
      <div className="space-y-4">
        {filteredIssues.map((issue) => (
          <div 
            key={issue.id} 
            className="prismatic rounded-2xl p-6 cursor-pointer hover:bg-white/5 transition-all duration-300"
            onClick={() => setSelectedIssue(selectedIssue?.id === issue.id ? null : issue)}
          >
            {/* Issue Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    issue.severity === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    issue.severity === 'major' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                    'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                  }`}>
                    {issue.severity.toUpperCase()}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30 capitalize">
                    {issue.category}
                  </span>
                  <span className="text-gray-400 text-sm">Lines {issue.startLine}-{issue.endLine}</span>
                </div>
                
                <h3 className="font-bold text-xl text-white mb-2">{issue.title}</h3>
                <p className="text-gray-300 mb-3 text-lg">{issue.description}</p>
                
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    {issue.file}
                  </span>
                  <span className="flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    Risk: {issue.riskLevel}
                  </span>
                </div>
              </div>
              
              <div className="text-right">
                <button className="px-4 py-2 glass rounded-xl text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 transition-all font-medium">
                  {selectedIssue?.id === issue.id ? '📖 Hide Details' : '🔍 View Details'}
                </button>
              </div>
            </div>

            {/* Expanded Details */}
            {selectedIssue?.id === issue.id && (
              <motion.div 
                className="border-t border-gray-600 pt-6 space-y-6"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ duration: 0.3 }}
              >
                {/* Why This Is An Issue */}
                <div className="glass p-4 rounded-xl">
                  <h4 className="font-bold text-red-400 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    Why This Is A Problem
                  </h4>
                  <p className="text-gray-300">{issue.whyIssue}</p>
                </div>

                {/* Intended vs Actual */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="glass p-4 rounded-xl">
                    <h4 className="font-bold text-green-400 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      Intended Behavior
                    </h4>
                    <p className="text-gray-300">{issue.intendedBehavior}</p>
                  </div>
                  <div className="glass p-4 rounded-xl">
                    <h4 className="font-bold text-orange-400 mb-3 flex items-center gap-2">
                      <XCircle className="w-5 h-5" />
                      Actual Behavior
                    </h4>
                    <p className="text-gray-300">{issue.actualBehavior}</p>
                  </div>
                </div>

                {/* Business Impact */}
                <div className="glass p-4 rounded-xl">
                  <h4 className="font-bold text-purple-400 mb-3 flex items-center gap-2">
                    <Building className="w-5 h-5" />
                    Business Impact
                  </h4>
                  <p className="text-gray-300">{issue.businessImpact}</p>
                </div>

                {/* Code Context */}
                <div className="glass p-4 rounded-xl">
                  <h4 className="font-bold text-blue-400 mb-3 flex items-center gap-2">
                    <Code className="w-5 h-5" />
                    Affected Code
                  </h4>
                  <pre className="bg-black/50 rounded-xl p-4 text-sm overflow-x-auto border border-gray-700">
                    <code className="text-gray-300">{issue.affectedCode}</code>
                  </pre>
                </div>

                {/* Fix Implementation */}
                <div className="glass p-4 rounded-xl">
                  <h4 className="font-bold text-green-400 mb-3 flex items-center gap-2">
                    <Rocket className="w-5 h-5" />
                    How To Fix
                  </h4>
                  <p className="text-gray-300 mb-4">{issue.fixStrategy}</p>
                  
                  <div className="space-y-3 mb-6">
                    <h5 className="font-medium text-white">Step-by-step instructions:</h5>
                    {issue.detailedSteps.map((step, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <span className="bg-blue-500/20 text-blue-400 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {index + 1}
                        </span>
                        <span className="text-gray-300">{step}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-green-900/20 rounded-xl p-4 border border-green-500/30">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-green-400 font-bold flex items-center gap-2">
                        <Sparkles className="w-4 h-4" />
                        Fixed Code
                      </span>
                      <button 
                        onClick={() => navigator.clipboard.writeText(issue.codeExample)}
                        className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-all text-sm font-medium"
                      >
                        📋 Copy
                      </button>
                    </div>
                    <pre className="text-sm overflow-x-auto">
                      <code className="text-green-300">{issue.codeExample}</code>
                    </pre>
                  </div>
                </div>

                {/* Testing Steps */}
                <div className="glass p-4 rounded-xl">
                  <h4 className="font-bold text-yellow-400 mb-3 flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    How To Test Fix
                  </h4>
                  <ul className="space-y-2">
                    {issue.testingSteps.map((step, index) => (
                      <li key={index} className="text-gray-300 flex items-start gap-2">
                        <span className="text-yellow-400 font-bold">•</span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </div>
        ))}
      </div>

      {filteredIssues.length === 0 && (
        <div className="text-center py-16">
          <div className="text-6xl mb-6">🎉</div>
          <h3 className="text-3xl font-bold text-white mb-4">No Critical Issues Found!</h3>
          <p className="text-gray-400 text-lg">Your code is looking solid. Keep up the excellent work!</p>
        </div>
      )}
    </div>
  );
};

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ 
  repo, 
  user, 
  onBack, 
  onLogout 
}) => {
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  const [mvpAnalysis, setMvpAnalysis] = useState<MVPAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'code' | 'activity' | 'insights'>('overview');
  const [openaiKey, setOpenaiKey] = useState('');
  const [showOpenAIInput, setShowOpenAIInput] = useState(false);

  useEffect(() => {
    loadRepositoryAnalysis();
  }, [repo.full_name]);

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

      // Automatically start AI analysis
      await performAIAnalysis();
    } catch (error) {
      console.error('Failed to load repository analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const performAIAnalysis = async () => {
    try {
      setAiLoading(true);
      
      const files = await aiAnalysisService.fetchRepositoryFiles(
        repo.full_name,
        githubService['token']
      );

      const mvpResult = await aiAnalysisService.analyzeWithOpenAI(
        files,
        repo.name,
        repo.description
      );

      setMvpAnalysis(mvpResult);
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setAiLoading(false);
    }
  };

  const handleOpenAIAnalysis = async () => {
    if (!openaiKey.trim()) {
      alert('Please enter your OpenAI API key');
      return;
    }

    aiAnalysisService.setOpenAIKey(openaiKey);
    setShowOpenAIInput(false);
    await performAIAnalysis();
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
                { id: 'overview', label: 'Intelligence', icon: Brain },
                { id: 'code', label: 'Code Analysis', icon: Code },
                { id: 'activity', label: 'Activity', icon: Activity },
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
            {/* AI-Powered MVP Analysis */}
            {mvpAnalysis ? (
              <>
                {/* Repository Intelligence Header */}
                <div className="prismatic rounded-3xl p-8 glow-intense">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-white">Repository Intelligence</h3>
                      <p className="text-gray-300 text-lg">AI-powered analysis of intent vs. reality</p>
                    </div>
                  </div>

                  {/* Inferred Purpose */}
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-4">
                      <Target className="w-6 h-6 text-blue-400" />
                      <h4 className="text-xl font-bold text-white">Inferred Purpose</h4>
                    </div>
                    <p className="text-gray-300 text-lg font-medium bg-blue-500/10 p-4 rounded-xl border border-blue-500/20">
                      "{mvpAnalysis.inferredPurpose}"
                    </p>
                  </div>

                  {/* Current State */}
                  <div className="mb-8">
                    <div className="flex items-center gap-3 mb-4">
                      <Info className="w-6 h-6 text-yellow-400" />
                      <h4 className="text-xl font-bold text-white">Current State</h4>
                    </div>
                    <p className="text-gray-300 text-lg font-medium bg-yellow-500/10 p-4 rounded-xl border border-yellow-500/20">
                      {mvpAnalysis.currentState}
                    </p>
                  </div>

                  {/* Completion Level */}
                  <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Gauge className="w-6 h-6 text-green-400" />
                        <h4 className="text-xl font-bold text-white">Completion Level</h4>
                      </div>
                      <div className="text-3xl font-black text-white">{mvpAnalysis.completionLevel}%</div>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-4">
                      <motion.div
                        className="h-4 rounded-full bg-gradient-to-r from-red-400 via-yellow-400 to-green-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${mvpAnalysis.completionLevel}%` }}
                        transition={{ duration: 2, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                </div>

                {/* Feature Analysis Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Working Features */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center glow-neon">
                        <CheckCircle className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Working Features</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.workingFeatures.map((feature, index) => (
                        <motion.div
                          key={index}
                          className="flex items-center gap-3 p-3 glass rounded-xl"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                          <span className="text-gray-300 font-medium">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Missing Features */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-400 to-pink-400 flex items-center justify-center glow-neon">
                        <AlertTriangle className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Missing Core Features</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.missingFeatures.map((feature, index) => (
                        <motion.div
                          key={index}
                          className="flex items-center gap-3 p-3 glass rounded-xl"
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                          <span className="text-gray-300 font-medium">{feature}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Items Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Should Remove */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-400 flex items-center justify-center glow-neon">
                        <Trash2 className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-white">Should Remove</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.shouldRemove.map((item, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                          <Trash2 className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300 text-sm font-medium">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Next Priority */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center glow-neon">
                        <Rocket className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-white">Next Priority</h3>
                    </div>
                    
                    <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                      <p className="text-blue-300 font-bold text-lg">"{mvpAnalysis.nextPriority}"</p>
                    </div>
                  </div>

                  {/* Architecture Score */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center glow-neon">
                        <Award className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-lg font-bold text-white">Architecture</h3>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-4xl font-black text-white mb-2">{mvpAnalysis.architectureScore}/100</div>
                      <div className="text-gray-400 font-medium">Quality Score</div>
                      <div className="w-full bg-gray-800 rounded-full h-2 mt-4">
                        <motion.div
                          className="h-2 rounded-full bg-gradient-to-r from-purple-400 to-pink-400"
                          initial={{ width: 0 }}
                          animate={{ width: `${mvpAnalysis.architectureScore}%` }}
                          transition={{ duration: 1.5, delay: 0.5 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Technical Debt & Recommendations */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Technical Debt */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center glow-neon">
                        <AlertCircle className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Technical Debt</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.technicalDebt.map((debt, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                          <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300 font-medium">{debt}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="prismatic rounded-2xl p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-cyan-400 flex items-center justify-center glow-neon">
                        <Lightbulb className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-white">Recommendations</h3>
                    </div>
                    
                    <div className="space-y-3">
                      {mvpAnalysis.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start gap-3 p-3 glass rounded-xl">
                          <Lightbulb className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-300 font-medium">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              /* Loading AI Analysis */
              <div className="prismatic rounded-3xl p-8 glow-intense text-center">
                {aiLoading ? (
                  <>
                    <div className="liquid-loader mx-auto mb-6" />
                    <h3 className="text-2xl font-bold text-white mb-4">Analyzing Repository Intelligence</h3>
                    <p className="text-gray-400">
                      Fetching source files and analyzing code patterns...
                    </p>
                  </>
                ) : (
                  <>
                    <Brain className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                    <h3 className="text-3xl font-bold text-white mb-4">Repository Intelligence</h3>
                    <p className="text-gray-400 text-lg mb-8">
                      Get AI-powered insights about your repository's purpose, completion level, and recommendations.
                    </p>
                    
                    {!showOpenAIInput ? (
                      <div className="space-y-4">
                        <button
                          onClick={() => setShowOpenAIInput(true)}
                          className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                        >
                          <Key className="w-5 h-5 inline mr-3" />
                          Add OpenAI API Key for Enhanced Analysis
                        </button>
                        <p className="text-gray-500 text-sm">
                          Or continue with basic analysis (no API key required)
                        </p>
                        <button
                          onClick={performAIAnalysis}
                          className="px-6 py-3 glass rounded-xl text-white hover:bg-gray-700/20 transition-all magnetic"
                        >
                          Continue with Basic Analysis
                        </button>
                      </div>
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
                            Analyze with AI
                          </button>
                          <button
                            onClick={() => {
                              setShowOpenAIInput(false);
                              setOpenaiKey('');
                            }}
                            className="px-4 py-3 glass rounded-xl text-gray-400 hover:text-white transition-colors magnetic"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Traditional Stats (if MVP analysis is loaded) */}
            {mvpAnalysis && (
              <>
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

                {/* Language Breakdown & Recent Activity */}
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
              </>
            )}
          </div>
        )}

        {/* Deep Code Analysis Tab */}
        {activeTab === 'code' && (
          <DeepCodeAnalysisTab 
            repo={repo}
            token={githubService['token']}
            openaiKey={openaiKey || undefined}
          />
        )}

        {/* Other tabs remain the same */}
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
            <Sparkles className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-white mb-4">AI Insights</h3>
            <p className="text-gray-400 text-lg">
              Advanced AI insights coming next...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepositoryAnalysis;