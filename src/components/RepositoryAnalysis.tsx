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
  riskLevel: 'low' | 'medium' | 'high';
}

const RepositoryAnalysis: React.FC<RepositoryAnalysisProps> = ({ 
  repo, 
  user, 
  onBack, 
  onLogout 
}) => {
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  const [mvpAnalysis, setMvpAnalysis] = useState<MVPAnalysis | null>(null);
  const [codeIssues, setCodeIssues] = useState<DeepCodeIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [codeAnalysisLoading, setCodeAnalysisLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'code' | 'activity' | 'insights'>('overview');
  const [openaiKey, setOpenaiKey] = useState(import.meta.env.VITE_OPENAI_API_KEY || '');
  const [githubToken, setGithubToken] = useState(import.meta.env.VITE_GITHUB_TOKEN || '');
  const [showOpenAIInput, setShowOpenAIInput] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadRepositoryAnalysis();
  }, [repo.full_name]);

  // Get headers for GitHub API calls
  const getGitHubHeaders = () => {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
    };
    if (githubToken) {
      headers['Authorization'] = `token ${githubToken}`;
    }
    return headers;
  };

  const loadRepositoryAnalysis = async () => {
    try {
      setLoading(true);
      setError(null);
      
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

      // Auto-start AI analysis if we have an API key
      if (openaiKey) {
        await performAIAnalysis();
      }
    } catch (error) {
      console.error('Failed to load repository analysis:', error);
      setError(`Failed to load repository data: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const performAIAnalysis = async () => {
    if (!openaiKey) {
      setError('OpenAI API key is required for AI analysis');
      return;
    }

    try {
      setAiLoading(true);
      setError(null);
      
      // Fetch repository files for analysis
      const files = await fetchRepositoryFiles();
      
      if (files.length === 0) {
        throw new Error('No source files found for analysis');
      }

      // Generate AI analysis
      const mvpResult = await generateAIAnalysis(files);
      setMvpAnalysis(mvpResult);

    } catch (error) {
      console.error('AI analysis failed:', error);
      setError(`AI analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setAiLoading(false);
    }
  };

  const performCodeAnalysis = async () => {
    if (!openaiKey) {
      setError('OpenAI API key is required for code analysis');
      return;
    }

    try {
      setCodeAnalysisLoading(true);
      setError(null);

      // Fetch source files for deep analysis
      const sourceFiles = await fetchSourceFiles();
      
      if (sourceFiles.length === 0) {
        throw new Error('No source files found for code analysis');
      }

      // Analyze each file for issues
      const issues: DeepCodeIssue[] = [];
      
      for (const file of sourceFiles.slice(0, 10)) { // Limit to avoid API costs
        const fileIssues = await analyzeFileDeep(file);
        issues.push(...fileIssues);
      }

      setCodeIssues(issues);

    } catch (error) {
      console.error('Code analysis failed:', error);
      setError(`Code analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setCodeAnalysisLoading(false);
    }
  };

  const fetchRepositoryFiles = async () => {
    const response = await fetch(`https://api.github.com/repos/${repo.full_name}/git/trees/main?recursive=1`, {
      headers: getGitHubHeaders()
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch repository tree: ${response.status}`);
    }
    
    const tree = await response.json();
    
    // Filter for relevant files
    const relevantFiles = tree.tree.filter((file: any) => 
      file.type === 'blob' &&
      (file.path.endsWith('.tsx') || 
       file.path.endsWith('.ts') || 
       file.path.endsWith('.js') || 
       file.path.endsWith('.jsx') ||
       file.path === 'package.json' ||
       file.path === 'README.md') &&
      !file.path.includes('node_modules') &&
      !file.path.includes('.git')
    );

    return relevantFiles.slice(0, 20); // Limit files to analyze
  };

  const fetchSourceFiles = async () => {
    const files = await fetchRepositoryFiles();
    
    // Fetch content for source files only
    const sourceFiles = await Promise.all(
      files.filter(file => 
        file.path.endsWith('.tsx') || 
        file.path.endsWith('.ts') || 
        file.path.endsWith('.js') || 
        file.path.endsWith('.jsx')
      ).slice(0, 10).map(async (file: any) => {
        try {
          const contentResponse = await fetch(file.url, {
            headers: getGitHubHeaders()
          });
          
          if (!contentResponse.ok) {
            throw new Error(`Failed to fetch file content: ${contentResponse.status}`);
          }
          
          const contentData = await contentResponse.json();
          const content = atob(contentData.content.replace(/\n/g, ''));
          
          return {
            path: file.path,
            content,
            size: file.size,
            lines: content.split('\n')
          };
        } catch (error) {
          console.error(`Failed to fetch ${file.path}:`, error);
          return null;
        }
      })
    );

    return sourceFiles.filter(Boolean);
  };

  const generateAIAnalysis = async (files: any[]): Promise<MVPAnalysis> => {
    const analysisPrompt = `
Analyze this GitHub repository and provide a comprehensive assessment:

Repository: ${repo.name}
Description: ${repo.description || 'No description provided'}
Language: ${repo.language}
Size: ${repo.size}KB
Stars: ${repo.stargazers_count}
Forks: ${repo.forks_count}
Files analyzed: ${files.length}
File types: ${files.map(f => f.path).join(', ')}

Provide analysis in this exact JSON format:
{
  "inferredPurpose": "What this repository is intended to be",
  "currentState": "What the repository actually contains right now",
  "completionLevel": number between 0-100,
  "workingFeatures": ["list of working features"],
  "missingFeatures": ["list of missing core features"],
  "shouldRemove": ["elements that should be removed"],
  "nextPriority": "most important next step",
  "architectureScore": number between 0-100,
  "technicalDebt": ["specific technical debt items"],
  "recommendations": ["specific actionable recommendations"]
}

Base your analysis on actual evidence from the repository data provided.
Be honest about completion status and realistic about what needs work.
`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a senior software architect analyzing GitHub repositories. Provide specific, actionable insights based on actual repository data. Be honest about completion status and realistic about what needs work.'
          },
          {
            role: 'user',
            content: analysisPrompt
          }
        ],
        max_tokens: 1500,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content || '';
    
    try {
      return JSON.parse(aiResponse);
    } catch (parseError) {
      throw new Error('Failed to parse AI analysis response');
    }
  };

  const analyzeFileDeep = async (file: any): Promise<DeepCodeIssue[]> => {
    const analysisPrompt = `
DEEP CODE ANALYSIS REQUEST

File: ${file.path}
Code to analyze:
\`\`\`typescript
${file.content}
\`\`\`

ANALYSIS REQUIREMENTS:
1. Identify specific functionality issues - what's broken and WHY
2. Find architectural problems - coupling, responsibility violations
3. Detect security vulnerabilities with real impact assessment
4. Performance issues with actual bottleneck identification
5. Maintainability problems that will cause future pain

For each issue found, provide:
- EXACT line numbers and code snippets
- WHY it's a problem (technical explanation)
- INTENDED vs ACTUAL behavior
- Business/user impact
- Step-by-step fix with code examples

Return as JSON array with this structure:
{
  "issues": [
    {
      "severity": "critical|major|minor",
      "category": "functionality|security|performance|architecture|maintainability",
      "title": "Specific issue title",
      "description": "What exactly is wrong",
      "whyIssue": "Technical explanation of why this is a problem",
      "intendedBehavior": "What this code should do",
      "actualBehavior": "What this code actually does",
      "businessImpact": "Real-world impact on users",
      "startLine": number,
      "endLine": number,
      "affectedCode": "exact code snippet",
      "surroundingContext": "code context around the issue",
      "fixStrategy": "high-level approach",
      "detailedSteps": ["step 1", "step 2"],
      "codeExample": "exact replacement code",
      "testingSteps": ["how to verify fix"],
      "relatedFiles": ["files that might be affected"],
      "riskLevel": "low|medium|high"
    }
  ]
}
`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-4',
          messages: [
            {
              role: 'system',
              content: 'You are a senior software architect and code reviewer. Provide deep, actionable analysis of code issues with specific line numbers, explanations, and fixes. Always include WHY something is an issue and provide exact code solutions.'
            },
            {
              role: 'user',
              content: analysisPrompt
            }
          ],
          max_tokens: 2000,
          temperature: 0.3
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0]?.message?.content || '';
      
      try {
        const parsed = JSON.parse(aiResponse);
        return parsed.issues.map((issue: any, index: number) => ({
          id: `${file.path}-${index}`,
          file: file.path,
          ...issue
        }));
      } catch (parseError) {
        console.error('Failed to parse AI response for file:', file.path, parseError);
        return [];
      }

    } catch (error) {
      console.error('Code analysis failed for file:', file.path, error);
      return [];
    }
  };

  const fetchCommits = async () => {
    try {
      const response = await fetch(`https://api.github.com/repos/${repo.full_name}/commits?per_page=100`, {
        headers: getGitHubHeaders()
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
        headers: getGitHubHeaders()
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
        headers: getGitHubHeaders()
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
        headers: getGitHubHeaders()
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
        headers: getGitHubHeaders()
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
        headers: getGitHubHeaders()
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

  const handleOpenAIAnalysis = async () => {
    if (!openaiKey.trim()) {
      alert('Please enter your OpenAI API key');
      return;
    }
    setShowOpenAIInput(false);
    await performAIAnalysis();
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

  if (error && !analysis) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center cyber-grid">
        <div className="animated-bg" />
        <div className="text-center relative z-10">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Analysis Failed</h2>
          <p className="text-red-400 mb-4">{error}</p>
          <button 
            onClick={onBack}
            className="px-6 py-3 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-colors"
          >
            ← Back to Dashboard
          </button>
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
        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span className="font-medium">Warning:</span>
              {error}
            </div>
          </div>
        )}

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
                      Fetching source files and analyzing code patterns with AI...
                    </p>
                  </>
                ) : (
                  <>
                    <Brain className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                    <h3 className="text-3xl font-bold text-white mb-4">Repository Intelligence</h3>
                    <p className="text-gray-400 text-lg mb-8">
                      Get AI-powered insights about your repository's purpose, completion level, and recommendations.
                    </p>
                    
                    {!openaiKey ? (
                      <div className="space-y-4">
                        <button
                          onClick={() => setShowOpenAIInput(true)}
                          className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                        >
                          <Key className="w-5 h-5 inline mr-3" />
                          Add OpenAI API Key for Analysis
                        </button>
                        <p className="text-gray-500 text-sm">
                          OpenAI API key required for intelligent code analysis
                        </p>
                      </div>
                    ) : !showOpenAIInput ? (
                      <button
                        onClick={performAIAnalysis}
                        className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                      >
                        <Brain className="w-5 h-5 inline mr-3" />
                        Start AI Analysis
                      </button>
                    ) : null}
                    
                    {showOpenAIInput && (
                      <div className="max-w-md mx-auto space-y-4">
                        <input
                          type="password"
                          placeholder="sk-proj-..."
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

            {/* Real GitHub Stats */}
            {analysis && (
              <>
                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { 
                      icon: GitBranch, 
                      label: "Branches", 
                      value: analysis.branches.length, 
                      color: "from-blue-400 to-cyan-400" 
                    },
                    { 
                      icon: Hash, 
                      label: "Issues", 
                      value: analysis.issues.length, 
                      color: "from-red-400 to-pink-400" 
                    },
                    { 
                      icon: FileText, 
                      label: "Pull Requests", 
                      value: analysis.pullRequests.length, 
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
                      {analysis.commits.slice(0, 5).map((commit, index) => (
                        <div key={commit.sha} className="glass p-4 rounded-xl">
                          <div className="flex items-start gap-3">
                            <img
                              src={commit.author?.avatar_url || commit.committer?.avatar_url}
                              alt={commit.commit.author.name}
                              className="w-8 h-8 rounded-full"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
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

        {/* Code Analysis Tab */}
        {activeTab === 'code' && (
          <div className="space-y-8">
            {codeIssues.length > 0 ? (
              <>
                <div className="prismatic rounded-2xl p-6">
                  <h3 className="text-2xl font-bold text-white mb-4">🔍 Deep Code Analysis</h3>
                  <p className="text-gray-300 mb-6">AI-powered analysis of your source code with specific fixes</p>
                  
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    {['critical', 'major', 'minor'].map(severity => {
                      const count = codeIssues.filter(issue => issue.severity === severity).length;
                      return (
                        <div key={severity} className="text-center p-4 glass rounded-lg">
                          <div className={`text-2xl font-bold ${
                            severity === 'critical' ? 'text-red-400' :
                            severity === 'major' ? 'text-orange-400' : 'text-yellow-400'
                          }`}>
                            {count}
                          </div>
                          <div className="text-sm text-gray-400 capitalize">{severity}</div>
                        </div>
                      );
                    })}
                    <div className="text-center p-4 glass rounded-lg">
                      <div className="text-2xl font-bold text-blue-400">{codeIssues.length}</div>
                      <div className="text-sm text-gray-400">Total Issues</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {codeIssues.map((issue) => (
                    <div key={issue.id} className="prismatic rounded-2xl p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              issue.severity === 'critical' ? 'bg-red-500/30 text-red-400' :
                              issue.severity === 'major' ? 'bg-orange-500/30 text-orange-400' :
                              'bg-yellow-500/30 text-yellow-400'
                            }`}>
                              {issue.severity.toUpperCase()}
                            </span>
                            <span className="text-purple-400 text-sm capitalize">{issue.category}</span>
                            <span className="text-gray-400 text-sm">Lines {issue.startLine}-{issue.endLine}</span>
                          </div>
                          
                          <h3 className="font-bold text-lg mb-2 text-white">{issue.title}</h3>
                          <p className="text-gray-300 mb-4">{issue.description}</p>
                          
                          <div className="grid md:grid-cols-2 gap-4 mb-4">
                            <div>
                              <h4 className="font-medium text-green-400 mb-2">✅ Intended Behavior</h4>
                              <p className="text-gray-300 text-sm">{issue.intendedBehavior}</p>
                            </div>
                            <div>
                              <h4 className="font-medium text-red-400 mb-2">❌ Actual Behavior</h4>
                              <p className="text-gray-300 text-sm">{issue.actualBehavior}</p>
                            </div>
                          </div>

                          <div className="mb-4">
                            <h4 className="font-medium text-purple-400 mb-2">💼 Business Impact</h4>
                            <p className="text-gray-300 text-sm">{issue.businessImpact}</p>
                          </div>

                          <div className="mb-4">
                            <h4 className="font-medium text-blue-400 mb-2">💻 Affected Code</h4>
                            <pre className="bg-black/50 rounded p-3 text-sm overflow-x-auto">
                              <code>{issue.affectedCode}</code>
                            </pre>
                          </div>

                          <div className="bg-green-900/20 rounded p-3 mb-4">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-green-400 text-sm font-medium">✨ Fixed Code</span>
                              <button 
                                onClick={() => navigator.clipboard.writeText(issue.codeExample)}
                                className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded hover:bg-green-500/30"
                              >
                                📋 Copy
                              </button>
                            </div>
                            <pre className="text-sm overflow-x-auto">
                              <code>{issue.codeExample}</code>
                            </pre>
                          </div>

                          <div className="space-y-2">
                            <h4 className="font-medium text-yellow-400">🧪 Testing Steps</h4>
                            {issue.testingSteps.map((step, index) => (
                              <div key={index} className="text-sm text-gray-300 flex items-start gap-2">
                                <span className="text-yellow-400">•</span>
                                {step}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="prismatic rounded-2xl p-8 text-center">
                {codeAnalysisLoading ? (
                  <>
                    <div className="liquid-loader mx-auto mb-6" />
                    <h3 className="text-2xl font-bold text-white mb-4">Analyzing Source Code</h3>
                    <p className="text-gray-400">
                      Performing deep code analysis with AI...
                    </p>
                  </>
                ) : !openaiKey ? (
                  <>
                    <Code className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                    <h3 className="text-3xl font-bold text-white mb-4">Deep Code Analysis</h3>
                    <p className="text-gray-400 text-lg mb-8">
                      AI-powered analysis of your source code with specific line-by-line fixes.
                    </p>
                    <button
                      onClick={() => setShowOpenAIInput(true)}
                      className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                    >
                      <Key className="w-5 h-5 inline mr-3" />
                      Add OpenAI API Key for Code Analysis
                    </button>
                  </>
                ) : (
                  <>
                    <Code className="w-24 h-24 text-gray-600 mx-auto mb-6" />
                    <h3 className="text-3xl font-bold text-white mb-4">Deep Code Analysis</h3>
                    <p className="text-gray-400 text-lg mb-8">
                      Analyze your source code for specific issues with AI-powered fixes.
                    </p>
                    <button
                      onClick={performCodeAnalysis}
                      className="px-8 py-4 bg-gradient-to-r from-green-500 to-blue-500 rounded-xl font-bold text-white hover:scale-105 transition-transform glow-neon morph-button"
                    >
                      <Code className="w-5 h-5 inline mr-3" />
                      Start Code Analysis
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div className="text-center py-16">
            <Activity className="w-24 h-24 text-gray-600 mx-auto mb-6" />
            <h3 className="text-3xl font-bold text-white mb-4">Activity Timeline</h3>
            <p className="text-gray-400 text-lg">
              Detailed activity analysis coming next...
            </p>
          </div>
        )}

        {/* Insights Tab */}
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