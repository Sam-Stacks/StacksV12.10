// Deep Code Analysis - Real file inspection with OpenAI semantic understanding
interface DeepCodeIssue {
  id: string;
  severity: 'critical' | 'major' | 'minor';
  category: 'functionality' | 'security' | 'performance' | 'architecture' | 'maintainability';
  title: string;
  description: string;
  whyIssue: string; // Detailed explanation of WHY this is a problem
  intendedBehavior: string; // What the code is SUPPOSED to do
  actualBehavior: string; // What the code ACTUALLY does
  businessImpact: string; // Real-world impact on users/business
  
  // Location context
  file: string;
  startLine: number;
  endLine: number;
  affectedCode: string; // The actual problematic code
  surroundingContext: string; // Code around the issue for context
  
  // Fix information
  fixStrategy: string; // High-level approach to fix
  detailedSteps: string[]; // Step-by-step instructions
  codeExample: string; // Exact code to implement
  testingSteps: string[]; // How to verify the fix
  
  // Dependencies and relationships
  relatedFiles: string[]; // Other files that might be affected
  dependencies: string[]; // What this issue depends on or affects
  riskLevel: 'low' | 'medium' | 'high'; // Risk of implementing fix
}

const analyzeRepositoryDeep = async (
  owner: string, 
  repo: string, 
  token: string, 
  openaiKey: string
): Promise<DeepCodeIssue[]> => {
  
  // 1. Fetch all source files with content
  const sourceFiles = await fetchAllSourceFiles(owner, repo, token);
  
  // 2. Build project context map
  const projectContext = await buildProjectContext(sourceFiles);
  
  // 3. Analyze each file for deep issues
  const issues: DeepCodeIssue[] = [];
  
  for (const file of sourceFiles) {
    const fileIssues = await analyzeFileDeep(file, projectContext, openaiKey);
    issues.push(...fileIssues);
  }
  
  // 4. Cross-reference and prioritize issues
  const prioritizedIssues = await prioritizeIssues(issues, projectContext, openaiKey);
  
  return prioritizedIssues;
};

const fetchAllSourceFiles = async (owner: string, repo: string, token: string) => {
  // Get repository tree
  const treeResponse = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`,
    { headers: { Authorization: `token ${token}` } }
  );
  
  const tree = await treeResponse.json();
  
  // Filter for source files
  const sourceExtensions = ['.tsx', '.ts', '.js', '.jsx', '.vue', '.py', '.java', '.go', '.rs'];
  const sourceFiles = tree.tree.filter((file: any) => 
    sourceExtensions.some(ext => file.path.endsWith(ext)) &&
    !file.path.includes('node_modules') &&
    !file.path.includes('.git') &&
    file.type === 'blob'
  );
  
  // Fetch content for each file
  const filesWithContent = await Promise.all(
    sourceFiles.slice(0, 20).map(async (file: any) => { // Limit to avoid API limits
      try {
        const contentResponse = await fetch(file.url, {
          headers: { Authorization: `token ${token}` }
        });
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
  
  return filesWithContent.filter(Boolean);
};

const buildProjectContext = async (sourceFiles: any[]) => {
  // Analyze project structure and dependencies
  const imports = new Map();
  const exports = new Map();
  const components = new Map();
  const functions = new Map();
  
  sourceFiles.forEach(file => {
    const lines = file.content.split('\n');
    
    lines.forEach((line: string, index: number) => {
      // Track imports
      if (line.includes('import')) {
        const importMatch = line.match(/import.*from ['"](.+)['"]/);
        if (importMatch) {
          if (!imports.has(file.path)) imports.set(file.path, []);
          imports.get(file.path).push({
            module: importMatch[1],
            line: index + 1,
            statement: line.trim()
          });
        }
      }
      
      // Track exports
      if (line.includes('export')) {
        if (!exports.has(file.path)) exports.set(file.path, []);
        exports.get(file.path).push({
          line: index + 1,
          statement: line.trim()
        });
      }
      
      // Track React components
      if (line.match(/const\s+\w+.*=.*\(.*\)\s*=>/)) {
        const componentMatch = line.match(/const\s+(\w+)/);
        if (componentMatch) {
          components.set(componentMatch[1], {
            file: file.path,
            line: index + 1,
            definition: line.trim()
          });
        }
      }
      
      // Track functions
      if (line.match(/function\s+\w+|const\s+\w+.*=.*async/)) {
        const funcMatch = line.match(/(?:function\s+(\w+)|const\s+(\w+))/);
        if (funcMatch) {
          const funcName = funcMatch[1] || funcMatch[2];
          functions.set(funcName, {
            file: file.path,
            line: index + 1,
            definition: line.trim()
          });
        }
      }
    });
  });
  
  return {
    imports,
    exports,
    components,
    functions,
    fileCount: sourceFiles.length,
    totalLines: sourceFiles.reduce((sum, f) => sum + f.lines.length, 0)
  };
};

const analyzeFileDeep = async (
  file: any, 
  projectContext: any, 
  openaiKey: string
): Promise<DeepCodeIssue[]> => {
  
  const analysisPrompt = `
DEEP CODE ANALYSIS REQUEST

File: ${file.path}
Project Context: React/TypeScript application with ${projectContext.fileCount} files

Code to analyze:
\`\`\`typescript
${file.content}
\`\`\`

Project imports map: ${JSON.stringify(Array.from(projectContext.imports.entries()).slice(0, 5))}
Available components: ${JSON.stringify(Array.from(projectContext.components.keys()).slice(0, 10))}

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
- Related files that might be affected

Focus on actionable issues that developers can immediately fix.
Be specific about line numbers and provide surrounding context.
Explain the root cause, not just symptoms.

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

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content || '';
    
    // Parse JSON response
    try {
      const parsed = JSON.parse(aiResponse);
      return parsed.issues.map((issue: any, index: number) => ({
        id: `${file.path}-${index}`,
        file: file.path,
        ...issue
      }));
    } catch (parseError) {
      console.error('Failed to parse AI response:', parseError);
      return [];
    }

  } catch (error) {
    console.error('OpenAI analysis failed:', error);
    
    // Fallback to pattern-based analysis with deep context
    return await performFallbackAnalysis(file, projectContext);
  }
};

const performFallbackAnalysis = async (file: any, projectContext: any): Promise<DeepCodeIssue[]> => {
  const issues: DeepCodeIssue[] = [];
  const lines = file.content.split('\n');
  
  lines.forEach((line: string, index: number) => {
    const lineNumber = index + 1;
    const surroundingLines = lines.slice(Math.max(0, index - 3), Math.min(lines.length, index + 4));
    const surroundingContext = surroundingLines.join('\n');
    
    // Deep useEffect analysis
    if (line.includes('useEffect') && !line.includes('cleanup')) {
      const effectContent = getBlockContent(lines, index);
      
      if (effectContent.includes('setInterval') || effectContent.includes('setTimeout')) {
        issues.push({
          id: `${file.path}-useeffect-${lineNumber}`,
          severity: 'major',
          category: 'functionality',
          title: 'Memory Leak in useEffect',
          description: 'useEffect with timer/interval lacks cleanup function',
          whyIssue: 'When component unmounts, the timer continues running, causing memory leaks and potential state updates on unmounted components',
          intendedBehavior: 'Timer should be cleared when component unmounts or dependencies change',
          actualBehavior: 'Timer continues indefinitely, potentially updating state after component unmounts',
          businessImpact: 'Causes memory leaks, degrades app performance over time, potential crashes on mobile devices',
          file: file.path,
          startLine: lineNumber,
          endLine: lineNumber + effectContent.split('\n').length,
          affectedCode: effectContent,
          surroundingContext,
          fixStrategy: 'Add cleanup function to useEffect return statement',
          detailedSteps: [
            'Store timer ID in a variable',
            'Return cleanup function from useEffect',
            'Clear timer in cleanup function',
            'Test component mounting/unmounting'
          ],
          codeExample: `useEffect(() => {
  const timer = setInterval(() => {
    // your logic
  }, 1000);
  
  return () => clearInterval(timer); // Cleanup
}, [dependencies]);`,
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
    }
    
    // Async function without error handling
    if (line.includes('async') && line.includes('fetch') && !surroundingContext.includes('try')) {
      issues.push({
        id: `${file.path}-async-${lineNumber}`,
        severity: 'major',
        category: 'functionality',
        title: 'Unhandled Async Error in API Call',
        description: 'Async function with fetch lacks proper error handling',
        whyIssue: 'Network requests can fail for many reasons (connectivity, server errors, timeouts). Without error handling, users see broken functionality with no feedback',
        intendedBehavior: 'Should gracefully handle network failures and provide user feedback',
        actualBehavior: 'App crashes or shows broken state when API fails',
        businessImpact: 'Poor user experience, app appears broken, potential data loss, negative user reviews',
        file: file.path,
        startLine: lineNumber,
        endLine: lineNumber + 5,
        affectedCode: line,
        surroundingContext,
        fixStrategy: 'Wrap async operations in try-catch with proper error handling',
        detailedSteps: [
          'Add try-catch around fetch operation',
          'Implement error state management',
          'Add user-facing error messages',
          'Consider retry logic for transient failures',
          'Add loading states'
        ],
        codeExample: `try {
  setLoading(true);
  const response = await fetch(url);
  if (!response.ok) throw new Error('API request failed');
  const data = await response.json();
  setData(data);
  setError(null);
} catch (error) {
  setError('Failed to load data. Please try again.');
  console.error('API Error:', error);
} finally {
  setLoading(false);
}`,
        testingSteps: [
          'Test with network disabled',
          'Test with invalid API endpoints',
          'Verify error messages display correctly',
          'Test retry functionality'
        ],
        relatedFiles: [],
        dependencies: [],
        riskLevel: 'medium'
      });
    }
  });
  
  return issues;
};

const getBlockContent = (lines: string[], startIndex: number): string => {
  let braceCount = 0;
  let endIndex = startIndex;
  
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    braceCount += (line.match(/{/g) || []).length;
    braceCount -= (line.match(/}/g) || []).length;
    
    if (braceCount === 0 && i > startIndex) {
      endIndex = i;
      break;
    }
  }
  
  return lines.slice(startIndex, endIndex + 1).join('\n');
};

// Enhanced UI Component
const DeepCodeAnalysisTab = ({ owner, repo, token, openaiKey }: { 
  owner: string; 
  repo: string; 
  token: string; 
  openaiKey?: string;
}) => {
  const [issues, setIssues] = useState<DeepCodeIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState<DeepCodeIssue | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  useEffect(() => {
    if (!openaiKey) {
      setLoading(false);
      return;
    }
    
    analyzeRepositoryDeep(owner, repo, token, openaiKey)
      .then(setIssues)
      .finally(() => setLoading(false));
  }, [owner, repo, token, openaiKey]);

  const filteredIssues = issues.filter(issue => 
    (filterSeverity === 'all' || issue.severity === filterSeverity) &&
    (filterCategory === 'all' || issue.category === filterCategory)
  );

  if (!openaiKey) {
    return (
      <div className="prismatic p-6 text-center">
        <div className="text-yellow-400 text-xl mb-4">🔑 OpenAI API Key Required</div>
        <p className="text-gray-300 mb-4">
          Deep code analysis requires OpenAI integration for semantic understanding.
        </p>
        <div className="bg-black/30 rounded p-4 text-left text-sm">
          <div className="font-medium mb-2">What you'll get with API key:</div>
          <ul className="space-y-1 text-gray-400">
            <li>• Exact line-by-line issue identification</li>
            <li>• WHY each issue is a problem (not just what)</li>
            <li>• Intended vs actual behavior analysis</li>
            <li>• Copy-paste code fixes with explanations</li>
            <li>• Business impact assessment</li>
            <li>• Cross-file dependency analysis</li>
          </ul>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-pulse text-center">
          <div className="text-2xl mb-2">🤖</div>
          <div>Performing deep code analysis...</div>
          <div className="text-sm text-gray-400 mt-2">Reading source files and analyzing with AI</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex gap-4">
        <select 
          value={filterSeverity} 
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="bg-black/30 border border-gray-600 rounded px-3 py-2"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="major">Major</option>
          <option value="minor">Minor</option>
        </select>
        
        <select 
          value={filterCategory} 
          onChange={(e) => setFilterCategory(e.target.value)}
          className="bg-black/30 border border-gray-600 rounded px-3 py-2"
        >
          <option value="all">All Categories</option>
          <option value="functionality">Functionality</option>
          <option value="security">Security</option>
          <option value="performance">Performance</option>
          <option value="architecture">Architecture</option>
          <option value="maintainability">Maintainability</option>
        </select>
      </div>

      {/* Issues List */}
      <div className="grid gap-4">
        {filteredIssues.map((issue) => (
          <div 
            key={issue.id} 
            className="prismatic p-6 cursor-pointer hover:bg-white/5 transition-all"
            onClick={() => setSelectedIssue(selectedIssue?.id === issue.id ? null : issue)}
          >
            {/* Issue Header */}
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
                
                <h3 className="font-bold text-lg mb-2">{issue.title}</h3>
                <p className="text-gray-300 mb-2">{issue.description}</p>
                
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span>📁 {issue.file}</span>
                  <span>⚠️ Risk: {issue.riskLevel}</span>
                </div>
              </div>
              
              <div className="text-right">
                <button className="text-blue-400 hover:text-blue-300 text-sm">
                  {selectedIssue?.id === issue.id ? '📖 Hide Details' : '🔍 View Details'}
                </button>
              </div>
            </div>

            {/* Expanded Details */}
            {selectedIssue?.id === issue.id && (
              <div className="border-t border-gray-600 pt-4 space-y-4">
                {/* Why This Is An Issue */}
                <div>
                  <h4 className="font-medium text-red-400 mb-2">🚨 Why This Is A Problem</h4>
                  <p className="text-gray-300 text-sm">{issue.whyIssue}</p>
                </div>

                {/* Intended vs Actual */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-green-400 mb-2">✅ Intended Behavior</h4>
                    <p className="text-gray-300 text-sm">{issue.intendedBehavior}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-orange-400 mb-2">❌ Actual Behavior</h4>
                    <p className="text-gray-300 text-sm">{issue.actualBehavior}</p>
                  </div>
                </div>

                {/* Business Impact */}
                <div>
                  <h4 className="font-medium text-purple-400 mb-2">💼 Business Impact</h4>
                  <p className="text-gray-300 text-sm">{issue.businessImpact}</p>
                </div>

                {/* Code Context */}
                <div>
                  <h4 className="font-medium text-blue-400 mb-2">💻 Affected Code</h4>
                  <pre className="bg-black/50 rounded p-3 text-sm overflow-x-auto">
                    <code>{issue.affectedCode}</code>
                  </pre>
                </div>

                {/* Fix Implementation */}
                <div>
                  <h4 className="font-medium text-green-400 mb-2">🔧 How To Fix</h4>
                  <p className="text-gray-300 text-sm mb-3">{issue.fixStrategy}</p>
                  
                  <div className="space-y-2 mb-4">
                    {issue.detailedSteps.map((step, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <span className="bg-blue-500/20 text-blue-400 rounded px-2 py-1 text-xs">
                          {index + 1}
                        </span>
                        <span className="text-sm text-gray-300">{step}</span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-green-900/20 rounded p-3">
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
                </div>

                {/* Testing Steps */}
                <div>
                  <h4 className="font-medium text-yellow-400 mb-2">🧪 How To Test Fix</h4>
                  <ul className="space-y-1">
                    {issue.testingSteps.map((step, index) => (
                      <li key={index} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-yellow-400">•</span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredIssues.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🎉</div>
          <div className="text-xl font-bold mb-2">No Critical Issues Found!</div>
          <p className="text-gray-400">Your code is looking solid. Keep up the good work!</p>
        </div>
      )}
    </div>
  );
};