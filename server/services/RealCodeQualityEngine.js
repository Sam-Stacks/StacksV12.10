import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ESLint } from 'eslint';
import { glob } from 'glob';
import OpenAI from 'openai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class RealCodeQualityEngine {
  constructor() {
    this.tempDir = '';
    this.repoPath = '';
    this.openaiClient = null;
  }

  async performCompleteAnalysis(repoFullName, githubToken, openaiKey, cachedRepoData = null) {
    console.log('🚀 STARTING SMART REAL CODE QUALITY ANALYSIS...');
    
    if (cachedRepoData) {
      console.log('🎯 SMART CACHE: Using provided repository metadata');
      console.log('📊 Cached data available:', {
        name: cachedRepoData.name,
        language: cachedRepoData.language,
        size: cachedRepoData.size,
        stars: cachedRepoData.stargazers_count,
        description: cachedRepoData.description?.substring(0, 50) + '...'
      });
    }
    
    try {
      // Set OpenAI client if key provided
      if (openaiKey) {
        this.openaiClient = new OpenAI({ apiKey: openaiKey });
      }

      // Create temporary directory for analysis
      this.tempDir = path.join(process.cwd(), '.temp-analysis', Date.now().toString());
      this.repoPath = path.join(this.tempDir, 'repo');
      await fs.mkdir(this.tempDir, { recursive: true });
      
      console.log(`📁 Created temp directory: ${this.tempDir}`);
      
      // SMART OPTIMIZATION: Fetch files directly via GitHub API instead of cloning
      const sourceFiles = await this.fetchRepositoryFiles(repoFullName, githubToken);
      console.log(`📥 Fetched ${sourceFiles.length} files via GitHub API (no cloning needed)`);
      
      // Write files to temp directory for tool analysis
      await this.writeFilesToTemp(sourceFiles);
      
      console.log('🔧 RUNNING OPTIMIZED TOOLS IN PARALLEL...');
      
      // Run all real tools in parallel with timeout protection
      const analysisPromises = [
        this.runESLintAnalysis(),
        this.runOptimizedJSCPD(),
        this.runOptimizedMadge(),
        this.runOptimizedTypeScriptCheck(),
        this.analyzeFileStructure()
      ];

      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Analysis timeout after 60 seconds')), 60000)
      );

      const results = await Promise.race([
        Promise.allSettled(analysisPromises),
        timeoutPromise
      ]);

      // Extract results (use empty results for failed tools)
      const eslint = results[0].status === 'fulfilled' ? results[0].value : this.getEmptyESLintResults();
      const duplicates = results[1].status === 'fulfilled' ? results[1].value : this.getEmptyJSCPDResults();
      const complexity = results[2].status === 'fulfilled' ? results[2].value : this.getEmptyMadgeResults();
      const typescript = results[3].status === 'fulfilled' ? results[3].value : this.getEmptyTypeScriptResults();
      const fileAnalysis = results[4].status === 'fulfilled' ? results[4].value : this.getEmptyFileResults();

      console.log('📊 OPTIMIZED TOOL RESULTS COLLECTED:', {
        eslintFiles: eslint.totalFiles,
        eslintIssues: eslint.totalErrors + eslint.totalWarnings,
        duplicatePercentage: duplicates.percentage,
        circularDeps: complexity.circularDependencies.length,
        typescriptIssues: typescript.errors + typescript.warnings,
        totalFiles: fileAnalysis.totalFiles
      });

      // Calculate comprehensive metrics with smart caching
      const detailedAnalysis = this.synthesizeResults(eslint, duplicates, complexity, typescript, fileAnalysis, cachedRepoData);
      
      // Generate AI insights if OpenAI key is available (with timeout)
      let aiInsights = null;
      if (this.openaiClient) {
        try {
          console.log('🧠 Generating AI insights with smart context...');
          const aiPromise = this.generateOpenAIInsights(detailedAnalysis, repoFullName, cachedRepoData);
          const aiTimeout = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('AI analysis timeout')), 30000)
          );
          
          aiInsights = await Promise.race([aiPromise, aiTimeout]);
        } catch (error) {
          console.error('❌ OpenAI analysis failed:', error);
        }
      }

      // Create final report with smart caching context
      const report = this.createFinalReport(detailedAnalysis, aiInsights, repoFullName, cachedRepoData);
      
      // Cleanup
      await this.cleanup();
      
      console.log('✅ SMART ANALYSIS COMPLETE:', {
        overallScore: report.summary.overallScore,
        technicalDebtHours: report.detailedAnalysis.technicalDebt.hours,
        immediateActions: report.summary.recommendedActions.length,
        usedSmartCache: !!cachedRepoData,
        skippedCloning: true
      });

      return report;
    } catch (error) {
      console.error('❌ Smart analysis failed:', error);
      await this.cleanup();
      throw error;
    }
  }

  // NEW: Direct GitHub API file fetching (replaces git cloning)
  async fetchRepositoryFiles(repoFullName, githubToken) {
    console.log(`📥 Fetching files directly from GitHub API for ${repoFullName}...`);
    
    try {
      const headers = {
        'Accept': 'application/vnd.github.v3+json',
      };
      
      if (githubToken) {
        headers.Authorization = `token ${githubToken}`;
      }

      // Get repository tree (all files)
      const treeResponse = await fetch(
        `https://api.github.com/repos/${repoFullName}/git/trees/HEAD?recursive=1`,
        { headers }
      );

      if (!treeResponse.ok) {
        throw new Error(`Failed to fetch repository tree: ${treeResponse.statusText}`);
      }

      const treeData = await treeResponse.json();
      
      // Filter for source code files only
      const sourceFiles = treeData.tree.filter((item) => {
        const path = item.path.toLowerCase();
        const isSourceFile = /\.(js|jsx|ts|tsx|vue|svelte|py|java|cpp|c|go|rs|rb|php|cs|swift|kt|scala|clj|hs|ml|r|dart)$/.test(path);
        const isConfigFile = /\.(json|yaml|yml|toml|ini|cfg|conf|config|env|dockerfile|makefile)$/.test(path);
        const isDocFile = /\.(md|txt|rst|adoc)$/.test(path);
        const isPackageFile = /(package\.json|requirements\.txt|cargo\.toml|pom\.xml|build\.gradle|composer\.json|gemfile|setup\.py)$/i.test(path);
        
        return (isSourceFile || isConfigFile || isDocFile || isPackageFile) && 
               item.type === 'blob' && 
               item.size < 500000 && // Skip very large files
               !path.includes('node_modules') &&
               !path.includes('.git') &&
               !path.includes('dist/') &&
               !path.includes('build/');
      });

      console.log(`🔍 Found ${sourceFiles.length} relevant files to analyze`);

      // Fetch content for source files (limit to prevent rate limits)
      const filesToFetch = sourceFiles.slice(0, 50); // Limit for performance
      const files = [];
      
      for (const file of filesToFetch) {
        try {
          const contentResponse = await fetch(
            `https://api.github.com/repos/${repoFullName}/contents/${file.path}`,
            { headers }
          );

          if (contentResponse.ok) {
            const contentData = await contentResponse.json();
            if (contentData.content && contentData.encoding === 'base64') {
              const content = Buffer.from(contentData.content, 'base64').toString('utf8');
              files.push({
                path: file.path,
                content: content,
                size: file.size
              });
            }
          }
        } catch (error) {
          console.warn(`⚠️ Failed to fetch content for ${file.path}:`, error.message);
        }
      }

      console.log(`✅ Successfully fetched ${files.length} files via GitHub API`);
      return files;
    } catch (error) {
      console.error('❌ Failed to fetch repository files:', error);
      throw new Error(`Failed to fetch repository files: ${error.message}`);
    }
  }

  // NEW: Write fetched files to temp directory
  async writeFilesToTemp(files) {
    console.log('📝 Writing files to temporary directory for tool analysis...');
    
    for (const file of files) {
      try {
        const filePath = path.join(this.repoPath, file.path);
        const dirPath = path.dirname(filePath);
        
        // Create directory structure
        await fs.mkdir(dirPath, { recursive: true });
        
        // Write file content
        await fs.writeFile(filePath, file.content, 'utf8');
      } catch (error) {
        console.warn(`⚠️ Failed to write file ${file.path}:`, error.message);
      }
    }
    
    console.log(`✅ Files written to ${this.repoPath}`);
  }

  async runOptimizedESLint() {
    console.log('🔧 Running OPTIMIZED ESLint analysis...');
    
    try {
      // Create lightweight ESLint instance
      const eslint = new ESLint({
        baseConfig: {
          env: {
            browser: true,
            es2021: true,
            node: true
          },
          extends: [
            'eslint:recommended'
          ],
          parserOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            ecmaFeatures: {
              jsx: true
            }
          },
          rules: {
            'no-unused-vars': 'error',
            'no-console': 'warn',
            'prefer-const': 'warn',
            'no-var': 'error',
            'eqeqeq': 'error',
            'max-len': ['warn', { code: 120 }],
            'complexity': ['warn', { max: 10 }]
          }
        },
        useEslintrc: false,
        cwd: this.repoPath
      });

      // Find source files with size limit for speed
      const files = await glob('**/*.{js,jsx,ts,tsx}', {
        cwd: this.repoPath,
        ignore: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.git/**'],
        maxDepth: 5 // Limit depth for speed
      });

      // Limit files for speed (analyze max 50 files)
      const filesToAnalyze = files.slice(0, 50);
      console.log(`🔍 Analyzing ${filesToAnalyze.length} files (limited for speed)`);

      // Run ESLint with timeout
      const results = await Promise.race([
        eslint.lintFiles(filesToAnalyze),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('ESLint timeout')), 20000)
        )
      ]);

      // Process results quickly
      let totalErrors = 0;
      let totalWarnings = 0;
      let fixableIssues = 0;
      const ruleFrequency = new Map();
      const worstFiles = [];
      const detailedIssues = [];

      for (const result of results) {
        const fileErrors = result.errorCount || 0;
        const fileWarnings = result.warningCount || 0;
        totalErrors += fileErrors;
        totalWarnings += fileWarnings;
        fixableIssues += (result.fixableErrorCount || 0) + (result.fixableWarningCount || 0);

        if (fileErrors > 0 || fileWarnings > 0) {
          const issues = (result.messages || []).map(msg => `${msg.ruleId || 'unknown'}: ${msg.message}`);
          worstFiles.push({
            file: result.filePath ? result.filePath.replace(this.repoPath, '') : 'unknown',
            errors: fileErrors,
            warnings: fileWarnings,
            issues
          });

          // Add detailed issues (limit for speed)
          for (const message of (result.messages || []).slice(0, 10)) {
            detailedIssues.push({
              file: result.filePath ? result.filePath.replace(this.repoPath, '') : 'unknown',
              line: message.line || 0,
              column: message.column || 0,
              rule: message.ruleId || 'unknown',
              message: message.message || '',
              severity: message.severity === 2 ? 'error' : 'warning',
              fixable: !!message.fix
            });
          }
        }

        // Count rule frequency (limit for speed)
        for (const message of (result.messages || []).slice(0, 20)) {
          if (message.ruleId) {
            const existing = ruleFrequency.get(message.ruleId) || { count: 0, severity: 'warning', fixable: false };
            existing.count++;
            existing.severity = message.severity === 2 ? 'error' : 'warning';
            existing.fixable = !!message.fix;
            ruleFrequency.set(message.ruleId, existing);
          }
        }
      }

      // Get top rules
      const topRules = Array.from(ruleFrequency.entries())
        .sort(([,a], [,b]) => b.count - a.count)
        .slice(0, 10)
        .map(([rule, data]) => ({
          rule,
          count: data.count,
          severity: data.severity,
          fixable: data.fixable,
          description: this.getESLintRuleDescription(rule)
        }));

      // Sort worst files
      worstFiles.sort((a, b) => (b.errors + b.warnings) - (a.errors + a.warnings));

      return {
        totalFiles: results.length,
        totalErrors,
        totalWarnings,
        fixableIssues,
        topRules,
        worstFiles: worstFiles.slice(0, 10),
        detailedIssues: detailedIssues.slice(0, 50),
        fixCommand: `npx eslint . --fix${fixableIssues > 0 ? ` # Will fix ${fixableIssues} issues automatically` : ''}`
      };
    } catch (error) {
      console.error('ESLint analysis failed:', error);
      return this.getEmptyESLintResults();
    }
  }

  // Enhanced ESLint analysis with rule categorization and scoring
  async runESLintAnalysis() {
    console.log('🔧 Running ESLint analysis with enhanced rules...');

    try {
      const eslint = new ESLint({
        baseConfig: this.enhancedESLintConfig(),
        useEslintrc: false,
        cwd: this.repoPath
      });

      const files = await glob('**/*.{js,jsx,ts,tsx}', {
        cwd: this.repoPath,
        ignore: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.git/**'],
        maxDepth: 5
      });

      const filesToAnalyze = files.slice(0, 50);
      console.log(`🔍 Analyzing ${filesToAnalyze.length} files (enhanced)`);

      const results = await Promise.race([
        eslint.lintFiles(filesToAnalyze),
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('ESLint timeout')), 20000)
        )
      ]);

      const processed = this.processESLintResults(results);
      processed.qualityScore = this.calculateCodeQualityScore(processed);
      processed.fixCommand = `npx eslint . --fix${processed.fixableIssues > 0 ? ` # Will fix ${processed.fixableIssues} issues automatically` : ''}`;

      return processed;
    } catch (error) {
      console.error('ESLint analysis failed:', error);
      return this.getEmptyESLintResults();
    }
  }

  async runOptimizedJSCPD() {
    console.log('🔍 Running OPTIMIZED JSCPD duplicate detection...');
    
    try {
      // Run jscpd with optimized settings for speed
      const jscpdResult = await Promise.race([
        this.runCommand('npx', [
          'jscpd',
          '--min-lines', '10', // Increased for speed
          '--min-tokens', '100', // Increased for speed
          '--format', 'json',
          '--output', path.join(this.repoPath, 'jscpd-report.json'),
          '--limit', '20', // Limit results for speed
          'src'
        ]),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('JSCPD timeout')), 15000)
        )
      ]);

      // Read the JSON report
      let reportData = {};
      try {
        const reportContent = await fs.readFile(path.join(this.repoPath, 'jscpd-report.json'), 'utf8');
        reportData = JSON.parse(reportContent);
      } catch {
        // If JSON report fails, use default values
        reportData = {
          statistics: { total: { percentage: 0, duplicatedLines: 0, lines: 1000 } },
          duplicates: []
        };
      }

      const statistics = reportData.statistics?.total || { percentage: 0, duplicatedLines: 0, lines: 1000 };
      const duplicates = (reportData.duplicates || []).slice(0, 10); // Limit for speed

      // Process duplicate blocks quickly
      const blocks = duplicates.map(dup => ({
        files: [dup.firstFile?.name || '', dup.secondFile?.name || ''].filter(Boolean),
        lines: dup.lines || 0,
        similarity: 100,
        fragment: (dup.fragment || '').substring(0, 200),
        recommendation: `Extract ${dup.lines || 0} duplicate lines into shared utility function`
      }));

      // Find worst offenders (simplified)
      const worstOffenders = blocks.slice(0, 5).map((block, index) => ({
        file1: block.files[0] || '',
        file2: block.files[1] || '',
        duplicatedLines: block.lines,
        percentage: statistics.lines > 0 ? (block.lines / statistics.lines) * 100 : 0
      }));

      return {
        percentage: statistics.percentage || 0,
        totalLines: statistics.lines || 0,
        duplicatedLines: statistics.duplicatedLines || 0,
        blocks,
        worstOffenders
      };
    } catch (error) {
      console.error('JSCPD analysis failed:', error);
      return this.getEmptyJSCPDResults();
    }
  }

  async runOptimizedMadge() {
    console.log('🕸️ Running OPTIMIZED Madge dependency analysis...');
    
    try {
      // Run madge with timeout for speed
      const madgeResult = await Promise.race([
        this.runCommand('npx', [
          'madge',
          '--circular',
          '--json',
          '--exclude', 'node_modules',
          'src'
        ]),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Madge timeout')), 10000)
        )
      ]);

      let circularDependencies = [];
      
      if (madgeResult.stdout) {
        try {
          const result = JSON.parse(madgeResult.stdout);
          circularDependencies = Array.isArray(result) ? result.slice(0, 10) : []; // Limit for speed
        } catch {
          circularDependencies = [];
        }
      }

      const recommendations = [
        ...(circularDependencies.length > 0 ? [`Fix ${circularDependencies.length} circular dependencies`] : []),
        'Implement dependency injection to reduce coupling',
        'Consider using barrel exports to simplify imports'
      ];

      return {
        circularDependencies,
        orphanedFiles: [], // Skip for speed
        dependencyCount: 0, // Skip for speed
        recommendations
      };
    } catch (error) {
      console.error('Madge analysis failed:', error);
      return this.getEmptyMadgeResults();
    }
  }

  async runOptimizedTypeScriptCheck() {
    console.log('📘 Running OPTIMIZED TypeScript compiler check...');
    
    try {
      // Check if tsconfig.json exists
      const tsConfigPath = path.join(this.repoPath, 'tsconfig.json');
      let tsConfigExists = false;
      
      try {
        await fs.access(tsConfigPath);
        tsConfigExists = true;
      } catch {
        // Create minimal tsconfig.json for speed
        const tsConfig = {
          compilerOptions: {
            target: 'ES2020',
            lib: ['ES2020', 'DOM'],
            module: 'ESNext',
            moduleResolution: 'node',
            strict: false, // Disable strict for speed
            skipLibCheck: true,
            jsx: 'react-jsx'
          },
          include: ['src/**/*.ts', 'src/**/*.tsx'],
          exclude: ['node_modules', 'dist', 'build']
        };

        await fs.writeFile(tsConfigPath, JSON.stringify(tsConfig, null, 2));
      }

      // Run TypeScript compiler with timeout
      const tscResult = await Promise.race([
        this.runCommand('npx', [
          'tsc',
          '--noEmit',
          '--skipLibCheck',
          '--project', tsConfigPath
        ]),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('TypeScript timeout')), 15000)
        )
      ]);

      // Parse TypeScript output quickly
      const issues = [];
      let errors = 0;
      let warnings = 0;

      if (tscResult.stderr) {
        const lines = tscResult.stderr.split('\n').slice(0, 50); // Limit for speed
        
        for (const line of lines) {
          const match = line.match(/^(.+?)\((\d+),\d+\): (error|warning) TS(\d+): (.+)$/);
          if (match) {
            const [, file, lineNum, severity, code, message] = match;
            const issue = {
              file: file.replace(this.repoPath, ''),
              line: parseInt(lineNum),
              message,
              severity: severity,
              code: parseInt(code)
            };
            
            issues.push(issue);
            
            if (severity === 'error') errors++;
            else if (severity === 'warning') warnings++;
          }
        }
      }

      return {
        errors,
        warnings,
        suggestions: 0,
        issues: issues.slice(0, 20) // Limit for speed
      };
    } catch (error) {
      console.error('TypeScript analysis failed:', error);
      return this.getEmptyTypeScriptResults();
    }
  }

  async analyzeFileStructure() {
    console.log('📊 Analyzing file structure (optimized)...');
    
    try {
      // Find all source files with limits for speed
      const srcPath = path.join(this.repoPath, 'src');
      const files = await this.getAllFiles(srcPath, /\.(js|jsx|ts|tsx)$/, 30); // Limit to 30 files
      
      let totalSize = 0;
      const fileStats = [];
      
      for (const filePath of files) {
        try {
          const content = await fs.readFile(filePath, 'utf8');
          const lines = content.split('\n').length;
          const size = content.length;
          totalSize += size;
          
          fileStats.push({
            path: filePath.replace(this.repoPath, ''),
            lines,
            size,
            recommendation: lines > 300 ? 'Consider breaking into smaller modules' : 
                           lines > 200 ? 'Monitor file size, consider refactoring if it grows' :
                           'File size is acceptable'
          });
        } catch (error) {
          console.warn(`Failed to analyze file ${filePath}:`, error);
        }
      }

      const averageFileSize = fileStats.length > 0 ? totalSize / fileStats.length : 0;
      const largestFiles = fileStats
        .sort((a, b) => b.lines - a.lines)
        .slice(0, 5);

      return {
        totalFiles: fileStats.length,
        averageFileSize: Math.round(averageFileSize),
        largestFiles
      };
    } catch (error) {
      console.error('File structure analysis failed:', error);
      return this.getEmptyFileResults();
    }
  }

  async getAllFiles(dir, pattern, limit = 50) {
    const files = [];
    
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        if (files.length >= limit) break; // Speed limit
        
        const fullPath = path.join(dir, entry.name);
        
        if (entry.isDirectory() && !entry.name.includes('node_modules') && !entry.name.includes('.git')) {
          const subFiles = await this.getAllFiles(fullPath, pattern, limit - files.length);
          files.push(...subFiles);
        } else if (entry.isFile() && pattern.test(entry.name)) {
          files.push(fullPath);
        }
      }
    } catch (error) {
      console.warn(`Failed to read directory ${dir}:`, error);
    }
    
    return files;
  }

  synthesizeResults(eslint, duplicates, complexity, typescript, fileAnalysis, cachedRepoData = null) {
    // Calculate overall score using category-based weighting
    let score = this.calculateCodeQualityScore(eslint);
    score -= Math.min(20, duplicates.percentage * 2); // Max 20 points for duplicates
    score -= Math.min(15, complexity.circularDependencies.length * 5); // Max 15 points for circular deps
    score -= Math.min(10, typescript.errors * 2); // Max 10 points for TS errors
    
    const overallScore = Math.max(0, Math.round(score));

    // Calculate technical debt
    const eslintDebt = (eslint.totalErrors * 0.5) + (eslint.totalWarnings * 0.25);
    const duplicateDebt = duplicates.blocks.length * 1.5;
    const complexityDebt = complexity.circularDependencies.length * 2;
    const typescriptDebt = typescript.errors * 0.75;
    
    const totalDebtHours = eslintDebt + duplicateDebt + complexityDebt + typescriptDebt;
    const debtCost = `$${Math.round(totalDebtHours * 100)}`;

    // Add smart cache context to analysis
    const smartCacheContext = cachedRepoData ? {
      repoSize: cachedRepoData.size,
      language: cachedRepoData.language,
      stars: cachedRepoData.stargazers_count,
      forks: cachedRepoData.forks_count,
      isPrivate: cachedRepoData.private,
      lastUpdated: cachedRepoData.updated_at
    } : null;

    return {
      overallScore,
      maintainabilityIndex: overallScore,
      technicalDebt: {
        hours: Math.round(totalDebtHours),
        cost: debtCost,
        breakdown: {
          eslint: Math.round(eslintDebt),
          duplicates: Math.round(duplicateDebt),
          complexity: Math.round(complexityDebt),
          typescript: Math.round(typescriptDebt)
        }
      },
      eslint,
      duplicateCode: duplicates,
      complexity,
      typescript,
      fileAnalysis,
      smartCacheContext // Include cache context for AI insights
    };
  }

  async generateOpenAIInsights(analysisData, repoName, cachedRepoData = null) {
    console.log('🧠 Generating OpenAI insights with smart context...');
    
    try {
      // Enhanced prompt with cached repo context
      let prompt = `Analyze this REAL code quality data for repository "${repoName}":

ESLINT ANALYSIS:
- Total Files: ${analysisData.eslint.totalFiles}
- Errors: ${analysisData.eslint.totalErrors}
- Warnings: ${analysisData.eslint.totalWarnings}
- Fixable Issues: ${analysisData.eslint.fixableIssues}

DUPLICATE CODE:
- Percentage: ${analysisData.duplicateCode.percentage}%
- Blocks: ${analysisData.duplicateCode.blocks.length}

COMPLEXITY:
- Circular Dependencies: ${analysisData.complexity.circularDependencies.length}

TYPESCRIPT:
- Errors: ${analysisData.typescript.errors}
- Warnings: ${analysisData.typescript.warnings}

TECHNICAL DEBT:
- Total Hours: ${analysisData.technicalDebt.hours}
- Cost: ${analysisData.technicalDebt.cost}`;

      // Add smart cache context if available
      if (cachedRepoData) {
        prompt += `

SMART CACHE CONTEXT:
- Repository Size: ${cachedRepoData.size} KB
- Primary Language: ${cachedRepoData.language || 'Unknown'}
- Stars: ${cachedRepoData.stargazers_count}
- Forks: ${cachedRepoData.forks_count}
- Type: ${cachedRepoData.private ? 'Private' : 'Public'}
- Description: ${cachedRepoData.description || 'No description'}
- Last Updated: ${cachedRepoData.updated_at}`;
      }

      prompt += `

Provide specific, actionable insights in JSON format:
{
  "executiveSummary": "Brief summary of findings with smart context",
  "criticalIssues": ["List of most critical issues"],
  "quickWins": ["Easy fixes that provide immediate value"],
  "recommendations": ["Specific improvement recommendations"],
  "estimatedValue": "Business value of fixing these issues"
}`;

      const response = await this.openaiClient.chat.completions.create({
        model: 'gpt-3.5-turbo', // Faster model
        messages: [
          {
            role: 'system',
            content: 'You are a senior software architect analyzing real code quality data with smart caching context. Provide specific, actionable insights. Return valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1000 // Reduced for speed
      });

      const content = response.choices[0].message.content;
      
      // Extract JSON from response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Failed to parse OpenAI response');
    } catch (error) {
      console.error('OpenAI insights generation failed:', error);
      return null;
    }
  }

  createFinalReport(detailedAnalysis, aiInsights, repoName, cachedRepoData = null) {
    const immediate = [];
    const shortTerm = [];
    const longTerm = [];

    // Generate recommendations based on analysis
    if (detailedAnalysis.eslint.fixableIssues > 0) {
      immediate.push(`Run 'npx eslint . --fix' to auto-fix ${detailedAnalysis.eslint.fixableIssues} issues`);
    }
    if (detailedAnalysis.eslint.totalErrors > 0) {
      immediate.push(`Fix ${detailedAnalysis.eslint.totalErrors} ESLint errors manually`);
    }
    if (detailedAnalysis.typescript.errors > 0) {
      immediate.push(`Fix ${detailedAnalysis.typescript.errors} TypeScript compilation errors`);
    }

    if (detailedAnalysis.duplicateCode.blocks.length > 0) {
      shortTerm.push(`Refactor ${detailedAnalysis.duplicateCode.blocks.length} duplicate code blocks`);
    }
    if (detailedAnalysis.complexity.circularDependencies.length > 0) {
      shortTerm.push(`Resolve ${detailedAnalysis.complexity.circularDependencies.length} circular dependencies`);
    }

    longTerm.push('Set up pre-commit hooks for code quality');
    longTerm.push('Implement automated refactoring tools');
    longTerm.push('Establish code review guidelines');

    // Enhanced executive summary with smart cache context
    let executiveSummary = aiInsights?.executiveSummary || 
      `Analysis of ${repoName}: Overall score ${detailedAnalysis.overallScore}/100 with ${detailedAnalysis.technicalDebt.hours} hours of technical debt.`;

    if (cachedRepoData) {
      executiveSummary += ` Repository context: ${cachedRepoData.language || 'Unknown'} project with ${cachedRepoData.stargazers_count} stars, last updated ${new Date(cachedRepoData.updated_at).toLocaleDateString()}.`;
    }

    return {
      summary: {
        overallScore: detailedAnalysis.overallScore,
        criticalIssues: aiInsights?.criticalIssues || [
          `${detailedAnalysis.eslint.totalErrors} ESLint errors need immediate attention`,
          `${detailedAnalysis.duplicateCode.percentage}% code duplication detected`,
          `${detailedAnalysis.typescript.errors} TypeScript compilation errors`
        ],
        recommendedActions: aiInsights?.recommendations || immediate.concat(shortTerm).slice(0, 5)
      },
      detailedAnalysis,
      aiInsights: executiveSummary,
      actionPlan: {
        immediate,
        shortTerm,
        longTerm
      },
      estimatedValue: aiInsights?.estimatedValue || `Save ${detailedAnalysis.technicalDebt.hours} hours of technical debt = ${detailedAnalysis.technicalDebt.cost} in development efficiency`,
      generatedAt: new Date().toISOString(),
      smartCacheUsed: !!cachedRepoData,
      optimizations: {
        skippedCloning: true,
        usedGitHubAPI: true,
        filesAnalyzed: detailedAnalysis.fileAnalysis.totalFiles
      }
    };
  }

  async runCommand(command, args, cwd) {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd: cwd || this.repoPath,
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: true
      });

      let stdout = '';
      let stderr = '';

      child.stdout?.on('data', (data) => {
        stdout += data.toString();
      });

      child.stderr?.on('data', (data) => {
        stderr += data.toString();
      });

      child.on('close', (code) => {
        resolve({ stdout, stderr, code });
      });

      child.on('error', (error) => {
        reject(error);
      });

      // Reduced timeout for speed
      setTimeout(() => {
        child.kill();
        reject(new Error('Command timeout'));
      }, 30000);
    });
  }

  enhancedESLintConfig() {
    return {
      env: { browser: true, es2021: true, node: true },
      extends: [
        'eslint:recommended',
        'plugin:security/recommended',
        'plugin:jsx-a11y/recommended',
        'plugin:import/recommended'
      ],
      parser: '@typescript-eslint/parser',
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true }
      },
      plugins: ['security', 'jsx-a11y', 'react-hooks', 'import', 'unicorn', '@typescript-eslint'],
      rules: {
        'no-console': 'warn',
        'no-unused-vars': 'error',
        'prefer-const': 'warn',
        'eqeqeq': 'error',
        'react-hooks/rules-of-hooks': 'error',
        'react-hooks/exhaustive-deps': 'warn',
        'unicorn/prefer-query-selector': 'warn',
        'import/no-unresolved': 'error',
        '@typescript-eslint/no-unused-vars': 'warn'
      }
    };
  }

  categorizeRule(rule) {
    if (!rule) return 'other';
    if (rule.startsWith('security') || rule.includes('no-eval')) return 'security';
    if (rule.startsWith('jsx-a11y')) return 'accessibility';
    if (rule.startsWith('unicorn') || rule.startsWith('import')) return 'performance';
    if (rule.startsWith('@typescript-eslint')) return 'typescript';
    return 'other';
  }

  processESLintResults(results) {
    let totalErrors = 0;
    let totalWarnings = 0;
    let fixableIssues = 0;
    const ruleFrequency = new Map();
    const issuesByFile = {};
    const ruleBreakdown = { security: 0, accessibility: 0, performance: 0, typescript: 0, other: 0 };
    const worstFiles = [];

    for (const result of results) {
      const fileErrors = result.errorCount || 0;
      const fileWarnings = result.warningCount || 0;
      totalErrors += fileErrors;
      totalWarnings += fileWarnings;
      fixableIssues += (result.fixableErrorCount || 0) + (result.fixableWarningCount || 0);

      if (fileErrors > 0 || fileWarnings > 0) {
        const issues = [];
        for (const msg of result.messages) {
          const severity = msg.severity === 2 ? 'error' : 'warning';
          const category = this.categorizeRule(msg.ruleId);
          ruleBreakdown[category]++;
          ruleFrequency.set(msg.ruleId, (ruleFrequency.get(msg.ruleId) || 0) + 1);
          issues.push({
            line: msg.line || 0,
            column: msg.column || 0,
            rule: msg.ruleId || 'unknown',
            message: msg.message,
            severity,
            category,
            fixable: !!msg.fix
          });
        }
        issuesByFile[result.filePath.replace(this.repoPath, '')] = issues;
        worstFiles.push({
          file: result.filePath.replace(this.repoPath, ''),
          errors: fileErrors,
          warnings: fileWarnings,
          issues: issues.map(i => `${i.rule}: ${i.message}`)
        });
      }
    }

    const topRules = Array.from(ruleFrequency.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([rule, count]) => ({
        rule,
        count,
        severity: 'warning',
        fixable: false,
        description: this.getESLintRuleDescription(rule)
      }));

    worstFiles.sort((a, b) => (b.errors + b.warnings) - (a.errors + a.warnings));

    return {
      totalFiles: results.length,
      totalErrors,
      totalWarnings,
      fixableIssues,
      topRules,
      worstFiles: worstFiles.slice(0, 10),
      issuesByFile,
      ruleBreakdown
    };
  }

  calculateCodeQualityScore(eslintResults) {
    let score = 100;
    score -= Math.min(40, eslintResults.totalErrors * 2);
    score -= Math.min(20, eslintResults.totalWarnings);
    score -= Math.min(15, eslintResults.ruleBreakdown.security * 3);
    score -= Math.min(10, eslintResults.ruleBreakdown.accessibility * 2);
    return Math.max(0, Math.round(score));
  }

  getESLintRuleDescription(rule) {
    const descriptions = {
      'no-unused-vars': 'Variables declared but never used',
      'no-console': 'Console statements left in code',
      'max-len': 'Lines exceeding maximum length',
      'prefer-const': 'Variables that should be constants',
      'no-var': 'Use of var instead of let/const',
      'eqeqeq': 'Use of == instead of ===',
      'complexity': 'Functions with high cyclomatic complexity',
      '@typescript-eslint/no-explicit-any': 'Use of any type',
      '@typescript-eslint/no-unused-vars': 'Unused TypeScript variables',
      'react-hooks/exhaustive-deps': 'Missing dependencies in React hooks'
    };
    return descriptions[rule] || 'Code quality issue';
  }

  async cleanup() {
    try {
      if (this.tempDir) {
        await fs.rm(this.tempDir, { recursive: true, force: true });
        console.log(`🧹 Cleaned up temp directory: ${this.tempDir}`);
      }
    } catch (error) {
      console.warn('Failed to cleanup temp directory:', error);
    }
  }

  // Empty result fallbacks
  getEmptyESLintResults() {
    return {
      totalFiles: 0,
      totalErrors: 0,
      totalWarnings: 0,
      fixableIssues: 0,
      topRules: [],
      worstFiles: [],
      detailedIssues: [],
      issuesByFile: {},
      ruleBreakdown: { security: 0, accessibility: 0, performance: 0, typescript: 0, other: 0 },
      qualityScore: 0,
      fixCommand: 'npx eslint . --fix'
    };
  }

  getEmptyJSCPDResults() {
    return {
      percentage: 0,
      totalLines: 0,
      duplicatedLines: 0,
      blocks: [],
      worstOffenders: []
    };
  }

  getEmptyMadgeResults() {
    return {
      circularDependencies: [],
      orphanedFiles: [],
      dependencyCount: 0,
      recommendations: []
    };
  }

  getEmptyTypeScriptResults() {
    return {
      errors: 0,
      warnings: 0,
      suggestions: 0,
      issues: []
    };
  }

  getEmptyFileResults() {
    return {
      totalFiles: 0,
      averageFileSize: 0,
      largestFiles: []
    };
  }
}

export const realCodeQualityEngine = new RealCodeQualityEngine();