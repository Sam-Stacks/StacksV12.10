import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import simpleGit from 'simple-git';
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

  async performCompleteAnalysis(repoFullName, githubToken, openaiKey) {
    console.log('🚀 STARTING REAL CODE QUALITY ANALYSIS WITH TOOL STACKING...');
    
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
      
      // Clone repository
      await this.cloneRepository(repoFullName, githubToken);
      
      console.log('🔧 RUNNING REAL TOOLS IN PARALLEL...');
      
      // Run all real tools in parallel
      const [eslintResults, jscpdResults, madgeResults, typescriptResults, fileResults] = await Promise.allSettled([
        this.runRealESLint(),
        this.runRealJSCPD(),
        this.runRealMadge(),
        this.runRealTypeScriptCheck(),
        this.analyzeFileStructure()
      ]);

      // Extract results (use empty results for failed tools)
      const eslint = eslintResults.status === 'fulfilled' ? eslintResults.value : this.getEmptyESLintResults();
      const duplicates = jscpdResults.status === 'fulfilled' ? jscpdResults.value : this.getEmptyJSCPDResults();
      const complexity = madgeResults.status === 'fulfilled' ? madgeResults.value : this.getEmptyMadgeResults();
      const typescript = typescriptResults.status === 'fulfilled' ? typescriptResults.value : this.getEmptyTypeScriptResults();
      const fileAnalysis = fileResults.status === 'fulfilled' ? fileResults.value : this.getEmptyFileResults();

      console.log('📊 REAL TOOL RESULTS COLLECTED:', {
        eslintFiles: eslint.totalFiles,
        eslintIssues: eslint.totalErrors + eslint.totalWarnings,
        duplicatePercentage: duplicates.percentage,
        circularDeps: complexity.circularDependencies.length,
        typescriptIssues: typescript.errors + typescript.warnings,
        totalFiles: fileAnalysis.totalFiles
      });

      // Calculate comprehensive metrics
      const detailedAnalysis = this.synthesizeResults(eslint, duplicates, complexity, typescript, fileAnalysis);
      
      // Generate AI insights if OpenAI key is available
      let aiInsights = null;
      if (this.openaiClient) {
        try {
          aiInsights = await this.generateOpenAIInsights(detailedAnalysis, repoFullName);
        } catch (error) {
          console.error('❌ OpenAI analysis failed:', error);
        }
      }

      // Create final report
      const report = this.createFinalReport(detailedAnalysis, aiInsights, repoFullName);
      
      // Cleanup
      await this.cleanup();
      
      console.log('✅ REAL CODE QUALITY ANALYSIS COMPLETE:', {
        overallScore: report.summary.overallScore,
        technicalDebtHours: report.detailedAnalysis.technicalDebt.hours,
        immediateActions: report.summary.recommendedActions.length
      });

      return report;
    } catch (error) {
      console.error('❌ Real code quality analysis failed:', error);
      await this.cleanup();
      throw error;
    }
  }

  async cloneRepository(repoFullName, githubToken) {
    console.log(`📥 Cloning repository: ${repoFullName}`);
    
    try {
      const git = simpleGit();
      
      // Construct clone URL with token if provided
      let cloneUrl;
      if (githubToken) {
        cloneUrl = `https://${githubToken}@github.com/${repoFullName}.git`;
      } else {
        cloneUrl = `https://github.com/${repoFullName}.git`;
      }
      
      await git.clone(cloneUrl, this.repoPath, ['--depth', '1']);
      console.log(`✅ Repository cloned to: ${this.repoPath}`);
    } catch (error) {
      console.error('❌ Failed to clone repository:', error);
      throw new Error(`Failed to clone repository: ${error.message}`);
    }
  }

  async runRealESLint() {
    console.log('🔧 Running REAL ESLint analysis...');
    
    try {
      // Create ESLint instance with comprehensive configuration
      const eslint = new ESLint({
        baseConfig: {
          env: {
            browser: true,
            es2021: true,
            node: true
          },
          extends: [
            'eslint:recommended',
            '@typescript-eslint/recommended'
          ],
          parser: '@typescript-eslint/parser',
          parserOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            ecmaFeatures: {
              jsx: true
            }
          },
          plugins: ['@typescript-eslint', 'react-hooks'],
          rules: {
            'no-unused-vars': 'error',
            'no-console': 'warn',
            'prefer-const': 'warn',
            'no-var': 'error',
            'eqeqeq': 'error',
            'max-len': ['warn', { code: 120 }],
            'complexity': ['warn', { max: 10 }],
            '@typescript-eslint/no-explicit-any': 'warn',
            '@typescript-eslint/no-unused-vars': 'error',
            '@typescript-eslint/explicit-function-return-type': 'warn',
            'react-hooks/rules-of-hooks': 'error',
            'react-hooks/exhaustive-deps': 'warn'
          }
        },
        useEslintrc: false,
        cwd: this.repoPath
      });

      // Find all source files
      const files = await glob('**/*.{js,jsx,ts,tsx}', {
        cwd: this.repoPath,
        ignore: ['**/node_modules/**', '**/dist/**', '**/build/**', '**/.git/**']
      });

      console.log(`🔍 Found ${files.length} files to analyze`);

      // Run ESLint on files
      const results = await eslint.lintFiles(files);

      // Process results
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

          // Add detailed issues
          for (const message of result.messages || []) {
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

        // Count rule frequency
        for (const message of result.messages || []) {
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
        detailedIssues,
        fixCommand: `npx eslint . --fix${fixableIssues > 0 ? ` # Will fix ${fixableIssues} issues automatically` : ''}`
      };
    } catch (error) {
      console.error('ESLint analysis failed:', error);
      return this.getEmptyESLintResults();
    }
  }

  async runRealJSCPD() {
    console.log('🔍 Running REAL JSCPD duplicate detection...');
    
    try {
      // Run jscpd command
      const jscpdResult = await this.runCommand('npx', [
        'jscpd',
        '--min-lines', '5',
        '--min-tokens', '50',
        '--format', 'json',
        '--output', path.join(this.repoPath, 'jscpd-report.json'),
        'src'
      ], this.repoPath);

      // Read the JSON report
      let reportData = {};
      try {
        const reportContent = await fs.readFile(path.join(this.repoPath, 'jscpd-report.json'), 'utf8');
        reportData = JSON.parse(reportContent);
      } catch {
        // If JSON report fails, parse stdout
        if (jscpdResult.stdout) {
          const lines = jscpdResult.stdout.split('\n');
          const duplicatesLine = lines.find(line => line.includes('duplicates') || line.includes('%'));
          if (duplicatesLine) {
            const match = duplicatesLine.match(/(\d+\.?\d*)%/);
            if (match) {
              reportData = {
                statistics: {
                  total: {
                    percentage: parseFloat(match[1]),
                    duplicatedLines: 0,
                    lines: 1000
                  }
                },
                duplicates: []
              };
            }
          }
        }
      }

      const statistics = reportData.statistics?.total || { percentage: 0, duplicatedLines: 0, lines: 1000 };
      const duplicates = reportData.duplicates || [];

      // Process duplicate blocks
      const blocks = duplicates.map(dup => ({
        files: [dup.firstFile?.name || '', dup.secondFile?.name || ''].filter(Boolean),
        lines: dup.lines || 0,
        similarity: 100, // JSCPD finds exact duplicates
        fragment: (dup.fragment || '').substring(0, 200),
        recommendation: `Extract ${dup.lines || 0} duplicate lines into shared utility function`
      }));

      // Find worst offenders
      const fileMap = new Map();
      
      for (const dup of duplicates) {
        const file1 = dup.firstFile?.name;
        const file2 = dup.secondFile?.name;
        const lines = dup.lines || 0;
        
        if (file1 && file2) {
          if (!fileMap.has(file1)) fileMap.set(file1, { duplicatedLines: 0, files: new Set() });
          if (!fileMap.has(file2)) fileMap.set(file2, { duplicatedLines: 0, files: new Set() });
          
          fileMap.get(file1).duplicatedLines += lines;
          fileMap.get(file1).files.add(file2);
          fileMap.get(file2).duplicatedLines += lines;
          fileMap.get(file2).files.add(file1);
        }
      }

      const worstOffenders = Array.from(fileMap.entries())
        .map(([file, data]) => ({
          file1: file,
          file2: Array.from(data.files)[0] || '',
          duplicatedLines: data.duplicatedLines,
          percentage: statistics.lines > 0 ? (data.duplicatedLines / statistics.lines) * 100 : 0
        }))
        .sort((a, b) => b.duplicatedLines - a.duplicatedLines)
        .slice(0, 5);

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

  async runRealMadge() {
    console.log('🕸️ Running REAL Madge dependency analysis...');
    
    try {
      // Run madge for circular dependency detection
      const madgeResult = await this.runCommand('npx', [
        'madge',
        '--circular',
        '--json',
        'src'
      ], this.repoPath);

      let circularDependencies = [];
      
      if (madgeResult.stdout) {
        try {
          const result = JSON.parse(madgeResult.stdout);
          circularDependencies = Array.isArray(result) ? result : [];
        } catch {
          // Parse text output if JSON fails
          const lines = madgeResult.stdout.split('\n');
          const circularLines = lines.filter(line => line.includes('->'));
          circularDependencies = circularLines.map(line => line.split(' -> '));
        }
      }

      // Run madge for dependency graph
      const dependencyResult = await this.runCommand('npx', [
        'madge',
        '--json',
        'src'
      ], this.repoPath);

      let dependencyCount = 0;
      let orphanedFiles = [];

      if (dependencyResult.stdout) {
        try {
          const deps = JSON.parse(dependencyResult.stdout);
          dependencyCount = Object.keys(deps).length;
          
          // Find orphaned files
          const allFiles = new Set(Object.keys(deps));
          const referencedFiles = new Set();
          
          for (const fileDeps of Object.values(deps)) {
            if (Array.isArray(fileDeps)) {
              fileDeps.forEach(dep => referencedFiles.add(dep));
            }
          }
          
          orphanedFiles = Array.from(allFiles).filter(file => 
            !referencedFiles.has(file) && (!deps[file] || deps[file].length === 0)
          );
        } catch (error) {
          console.warn('Failed to parse madge dependency output:', error);
        }
      }

      const recommendations = [
        ...(circularDependencies.length > 0 ? [`Fix ${circularDependencies.length} circular dependencies`] : []),
        ...(orphanedFiles.length > 0 ? [`Review ${orphanedFiles.length} orphaned files`] : []),
        'Implement dependency injection to reduce coupling',
        'Consider using barrel exports to simplify imports'
      ];

      return {
        circularDependencies,
        orphanedFiles,
        dependencyCount,
        recommendations
      };
    } catch (error) {
      console.error('Madge analysis failed:', error);
      return this.getEmptyMadgeResults();
    }
  }

  async runRealTypeScriptCheck() {
    console.log('📘 Running REAL TypeScript compiler check...');
    
    try {
      // Check if tsconfig.json exists
      const tsConfigPath = path.join(this.repoPath, 'tsconfig.json');
      let tsConfigExists = false;
      
      try {
        await fs.access(tsConfigPath);
        tsConfigExists = true;
      } catch {
        // Create basic tsconfig.json
        const tsConfig = {
          compilerOptions: {
            target: 'ES2020',
            lib: ['ES2020', 'DOM'],
            module: 'ESNext',
            moduleResolution: 'node',
            strict: true,
            noUnusedLocals: true,
            noUnusedParameters: true,
            noImplicitReturns: true,
            noFallthroughCasesInSwitch: true,
            skipLibCheck: true,
            jsx: 'react-jsx'
          },
          include: ['src/**/*.ts', 'src/**/*.tsx'],
          exclude: ['node_modules', 'dist', 'build']
        };

        await fs.writeFile(tsConfigPath, JSON.stringify(tsConfig, null, 2));
      }

      // Run TypeScript compiler
      const tscResult = await this.runCommand('npx', [
        'tsc',
        '--noEmit',
        '--project', tsConfigPath
      ], this.repoPath);

      // Parse TypeScript output
      const issues = [];
      let errors = 0;
      let warnings = 0;
      let suggestions = 0;

      if (tscResult.stderr) {
        const lines = tscResult.stderr.split('\n');
        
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
            else suggestions++;
          }
        }
      }

      return {
        errors,
        warnings,
        suggestions,
        issues: issues.slice(0, 50) // Limit to top 50 issues
      };
    } catch (error) {
      console.error('TypeScript analysis failed:', error);
      return this.getEmptyTypeScriptResults();
    }
  }

  async analyzeFileStructure() {
    console.log('📊 Analyzing file structure...');
    
    try {
      // Find all source files
      const srcPath = path.join(this.repoPath, 'src');
      const files = await this.getAllFiles(srcPath, /\.(js|jsx|ts|tsx)$/);
      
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

  async getAllFiles(dir, pattern) {
    const files = [];
    
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        
        if (entry.isDirectory() && !entry.name.includes('node_modules') && !entry.name.includes('.git')) {
          const subFiles = await this.getAllFiles(fullPath, pattern);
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

  synthesizeResults(eslint, duplicates, complexity, typescript, fileAnalysis) {
    // Calculate overall score
    let score = 100;
    score -= Math.min(50, eslint.totalErrors * 3); // Max 50 points for errors
    score -= Math.min(30, eslint.totalWarnings * 1); // Max 30 points for warnings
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
      fileAnalysis
    };
  }

  async generateOpenAIInsights(analysisData, repoName) {
    console.log('🧠 Generating OpenAI insights...');
    
    try {
      const prompt = `Analyze this REAL code quality data for repository "${repoName}":

ESLINT ANALYSIS:
- Total Files: ${analysisData.eslint.totalFiles}
- Errors: ${analysisData.eslint.totalErrors}
- Warnings: ${analysisData.eslint.totalWarnings}
- Fixable Issues: ${analysisData.eslint.fixableIssues}
- Top Rules: ${analysisData.eslint.topRules.map(r => `${r.rule} (${r.count})`).join(', ')}

DUPLICATE CODE:
- Percentage: ${analysisData.duplicateCode.percentage}%
- Blocks: ${analysisData.duplicateCode.blocks.length}
- Duplicated Lines: ${analysisData.duplicateCode.duplicatedLines}

COMPLEXITY:
- Circular Dependencies: ${analysisData.complexity.circularDependencies.length}
- Orphaned Files: ${analysisData.complexity.orphanedFiles.length}

TYPESCRIPT:
- Errors: ${analysisData.typescript.errors}
- Warnings: ${analysisData.typescript.warnings}

TECHNICAL DEBT:
- Total Hours: ${analysisData.technicalDebt.hours}
- Cost: ${analysisData.technicalDebt.cost}

Provide specific, actionable insights in JSON format:
{
  "executiveSummary": "Brief summary of findings",
  "criticalIssues": ["List of most critical issues"],
  "quickWins": ["Easy fixes that provide immediate value"],
  "recommendations": ["Specific improvement recommendations"],
  "estimatedValue": "Business value of fixing these issues"
}`;

      const response = await this.openaiClient.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are a senior software architect analyzing real code quality data. Provide specific, actionable insights. Return valid JSON only.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 1500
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

  createFinalReport(detailedAnalysis, aiInsights, repoName) {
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
      aiInsights: aiInsights?.executiveSummary || `Analysis of ${repoName}: Overall score ${detailedAnalysis.overallScore}/100 with ${detailedAnalysis.technicalDebt.hours} hours of technical debt.`,
      actionPlan: {
        immediate,
        shortTerm,
        longTerm
      },
      estimatedValue: aiInsights?.estimatedValue || `Save ${detailedAnalysis.technicalDebt.hours} hours of technical debt = ${detailedAnalysis.technicalDebt.cost} in development efficiency`,
      generatedAt: new Date().toISOString()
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

      // Timeout after 60 seconds
      setTimeout(() => {
        child.kill();
        reject(new Error('Command timeout'));
      }, 60000);
    });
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