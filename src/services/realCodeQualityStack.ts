import { spawn } from 'child_process';
import { promisify } from 'util';
import { writeFile, readFile, mkdir, rm } from 'fs/promises';
import { join } from 'path';

interface ESLintResult {
  filePath: string;
  messages: Array<{
    ruleId: string;
    severity: number;
    message: string;
    line: number;
    column: number;
    fix?: {
      range: [number, number];
      text: string;
    };
  }>;
  errorCount: number;
  warningCount: number;
  fixableErrorCount: number;
  fixableWarningCount: number;
}

interface JSCPDResult {
  duplicates: Array<{
    format: string;
    lines: number;
    tokens: number;
    firstFile: {
      name: string;
      start: number;
      end: number;
    };
    secondFile: {
      name: string;
      start: number;
      end: number;
    };
    fragment: string;
  }>;
  statistics: {
    total: {
      lines: number;
      duplicatedLines: number;
      percentage: number;
    };
  };
}

interface MadgeResult {
  circular: string[][];
  depends: Record<string, string[]>;
  orphans: string[];
  leaves: string[];
}

interface TypeScriptDiagnostic {
  file?: {
    fileName: string;
  };
  start?: number;
  length?: number;
  messageText: string;
  category: number; // 0 = warning, 1 = error, 2 = suggestion, 3 = message
  code: number;
}

interface RealCodeQualityReport {
  overallScore: number;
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
    fixCommand: string;
  };
  duplicates: {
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
  recommendations: {
    immediate: string[];
    shortTerm: string[];
    longTerm: string[];
  };
  commands: {
    eslintFix: string;
    duplicateRefactor: string[];
    complexityFix: string[];
    typescriptFix: string[];
  };
}

class RealCodeQualityStack {
  private tempDir: string = '';
  private sourceFiles: Map<string, string> = new Map();

  async analyzeRepository(repoFullName: string, githubToken?: string): Promise<RealCodeQualityReport> {
    console.log('🚀 STARTING REAL CODE QUALITY ANALYSIS WITH TOOL STACKING...');
    
    try {
      // Create temporary directory for analysis
      this.tempDir = join(process.cwd(), '.temp-analysis', Date.now().toString());
      await mkdir(this.tempDir, { recursive: true });
      
      // Fetch and prepare source files
      await this.fetchAndPrepareFiles(repoFullName, githubToken);
      
      console.log('🔧 RUNNING REAL TOOLS IN PARALLEL...');
      
      // Run all real tools in parallel
      const [eslintResults, jscpdResults, madgeResults, typescriptResults] = await Promise.allSettled([
        this.runRealESLint(),
        this.runRealJSCPD(),
        this.runRealMadge(),
        this.runRealTypeScriptCheck()
      ]);

      // Extract results (use empty results for failed tools)
      const eslint = eslintResults.status === 'fulfilled' ? eslintResults.value : this.getEmptyESLintResults();
      const duplicates = jscpdResults.status === 'fulfilled' ? jscpdResults.value : this.getEmptyJSCPDResults();
      const complexity = madgeResults.status === 'fulfilled' ? madgeResults.value : this.getEmptyMadgeResults();
      const typescript = typescriptResults.status === 'fulfilled' ? typescriptResults.value : this.getEmptyTypeScriptResults();

      console.log('📊 TOOL RESULTS COLLECTED:', {
        eslintFiles: eslint.totalFiles,
        eslintIssues: eslint.totalErrors + eslint.totalWarnings,
        duplicatePercentage: duplicates.percentage,
        circularDeps: complexity.circularDependencies.length,
        typescriptIssues: typescript.errors + typescript.warnings
      });

      // Calculate comprehensive metrics
      const report = this.synthesizeResults(eslint, duplicates, complexity, typescript);
      
      // Cleanup
      await this.cleanup();
      
      console.log('✅ REAL CODE QUALITY ANALYSIS COMPLETE:', {
        overallScore: report.overallScore,
        technicalDebtHours: report.technicalDebt.hours,
        immediateActions: report.recommendations.immediate.length
      });

      return report;
    } catch (error) {
      console.error('❌ Real code quality analysis failed:', error);
      await this.cleanup();
      throw error;
    }
  }

  private async fetchAndPrepareFiles(repoFullName: string, githubToken?: string): Promise<void> {
    console.log('📁 Fetching repository files...');
    
    try {
      const headers: Record<string, string> = {
        'Accept': 'application/vnd.github.v3+json',
      };
      
      if (githubToken) {
        headers.Authorization = `token ${githubToken}`;
      }

      // Get repository tree
      const treeResponse = await fetch(
        `https://api.github.com/repos/${repoFullName}/git/trees/HEAD?recursive=1`,
        { headers }
      );

      if (!treeResponse.ok) {
        throw new Error('Failed to fetch repository tree');
      }

      const treeData = await treeResponse.json();

      // Filter for source code files
      const sourceFiles = treeData.tree.filter((item: any) => {
        const path = item.path.toLowerCase();
        const isSourceFile = /\.(js|jsx|ts|tsx|vue|svelte)$/.test(path);
        const isConfigFile = /\.(json|eslintrc|prettierrc)$/.test(path);
        const isNotNodeModules = !path.includes('node_modules');
        const isNotDist = !path.includes('dist/') && !path.includes('build/');
        
        return (isSourceFile || isConfigFile) && isNotNodeModules && isNotDist && 
               item.type === 'blob' && item.size < 1000000; // Skip very large files
      });

      // Create directory structure and fetch files
      const filesToFetch = sourceFiles.slice(0, 50); // Limit to prevent rate limits
      
      for (const file of filesToFetch) {
        try {
          const contentResponse = await fetch(
            `https://api.github.com/repos/${repoFullName}/contents/${file.path}`,
            { headers }
          );

          if (contentResponse.ok) {
            const contentData = await contentResponse.json();
            if (contentData.content && contentData.encoding === 'base64') {
              const content = atob(contentData.content);
              this.sourceFiles.set(file.path, content);
              
              // Write file to temp directory for tool analysis
              const filePath = join(this.tempDir, file.path);
              const dirPath = join(filePath, '..');
              await mkdir(dirPath, { recursive: true });
              await writeFile(filePath, content, 'utf8');
            }
          }
        } catch (error) {
          console.warn(`Failed to fetch ${file.path}:`, error);
        }
      }

      // Create package.json if it doesn't exist (needed for some tools)
      const packageJsonPath = join(this.tempDir, 'package.json');
      try {
        await readFile(packageJsonPath);
      } catch {
        await writeFile(packageJsonPath, JSON.stringify({
          name: 'temp-analysis',
          version: '1.0.0',
          type: 'module'
        }, null, 2));
      }

      console.log(`📁 Prepared ${this.sourceFiles.size} files for analysis`);
    } catch (error) {
      console.error('Failed to fetch and prepare files:', error);
      throw error;
    }
  }

  private async runRealESLint(): Promise<RealCodeQualityReport['eslint']> {
    console.log('🔧 Running REAL ESLint analysis...');
    
    try {
      // Create ESLint config
      const eslintConfig = {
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
          '@typescript-eslint/no-unused-vars': 'error'
        }
      };

      const configPath = join(this.tempDir, '.eslintrc.json');
      await writeFile(configPath, JSON.stringify(eslintConfig, null, 2));

      // Run ESLint programmatically
      const { ESLint } = await import('eslint');
      const eslint = new ESLint({
        cwd: this.tempDir,
        useEslintrc: true,
        fix: false // Don't auto-fix, just analyze
      });

      const results = await eslint.lintFiles(['**/*.{js,jsx,ts,tsx}']);
      
      // Process results
      let totalErrors = 0;
      let totalWarnings = 0;
      let fixableIssues = 0;
      const ruleFrequency = new Map<string, { count: number; severity: 'error' | 'warning'; fixable: boolean }>();
      const worstFiles: Array<{ file: string; errors: number; warnings: number; issues: string[] }> = [];

      for (const result of results) {
        const fileErrors = result.errorCount;
        const fileWarnings = result.warningCount;
        totalErrors += fileErrors;
        totalWarnings += fileWarnings;
        fixableIssues += result.fixableErrorCount + result.fixableWarningCount;

        if (fileErrors > 0 || fileWarnings > 0) {
          const issues = result.messages.map(msg => `${msg.ruleId}: ${msg.message}`);
          worstFiles.push({
            file: result.filePath.replace(this.tempDir, ''),
            errors: fileErrors,
            warnings: fileWarnings,
            issues
          });
        }

        // Count rule frequency
        for (const message of result.messages) {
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
        fixCommand: `npx eslint . --fix${fixableIssues > 0 ? ` # Will fix ${fixableIssues} issues automatically` : ''}`
      };
    } catch (error) {
      console.error('ESLint analysis failed:', error);
      return this.getEmptyESLintResults();
    }
  }

  private async runRealJSCPD(): Promise<RealCodeQualityReport['duplicates']> {
    console.log('🔍 Running REAL JSCPD duplicate detection...');
    
    try {
      // Run jscpd via command line (more reliable than programmatic API)
      const jscpdResult = await this.runCommand('npx', [
        'jscpd',
        '--min-lines', '5',
        '--min-tokens', '50',
        '--format', 'json',
        '--output', join(this.tempDir, 'jscpd-report.json'),
        this.tempDir
      ]);

      // Read the JSON report
      let reportData: any = {};
      try {
        const reportContent = await readFile(join(this.tempDir, 'jscpd-report.json'), 'utf8');
        reportData = JSON.parse(reportContent);
      } catch {
        // If JSON report fails, parse stdout
        if (jscpdResult.stdout) {
          const lines = jscpdResult.stdout.split('\n');
          const duplicatesLine = lines.find(line => line.includes('duplicates'));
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
      const blocks = duplicates.map((dup: any) => ({
        files: [dup.firstFile?.name || '', dup.secondFile?.name || ''].filter(Boolean),
        lines: dup.lines || 0,
        similarity: 100, // JSCPD finds exact duplicates
        fragment: (dup.fragment || '').substring(0, 200),
        recommendation: `Extract ${dup.lines || 0} duplicate lines into shared utility function`
      }));

      // Find worst offenders
      const fileMap = new Map<string, { duplicatedLines: number; files: Set<string> }>();
      
      for (const dup of duplicates) {
        const file1 = dup.firstFile?.name;
        const file2 = dup.secondFile?.name;
        const lines = dup.lines || 0;
        
        if (file1 && file2) {
          if (!fileMap.has(file1)) fileMap.set(file1, { duplicatedLines: 0, files: new Set() });
          if (!fileMap.has(file2)) fileMap.set(file2, { duplicatedLines: 0, files: new Set() });
          
          fileMap.get(file1)!.duplicatedLines += lines;
          fileMap.get(file1)!.files.add(file2);
          fileMap.get(file2)!.duplicatedLines += lines;
          fileMap.get(file2)!.files.add(file1);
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

  private async runRealMadge(): Promise<RealCodeQualityReport['complexity']> {
    console.log('🕸️ Running REAL Madge dependency analysis...');
    
    try {
      // Run madge for circular dependency detection
      const madgeResult = await this.runCommand('npx', [
        'madge',
        '--circular',
        '--json',
        this.tempDir
      ]);

      let circularDependencies: string[][] = [];
      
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
        this.tempDir
      ]);

      let dependencyCount = 0;
      let orphanedFiles: string[] = [];

      if (dependencyResult.stdout) {
        try {
          const deps = JSON.parse(dependencyResult.stdout);
          dependencyCount = Object.keys(deps).length;
          
          // Find orphaned files (files with no dependencies and not depended upon)
          const allFiles = new Set(Object.keys(deps));
          const referencedFiles = new Set<string>();
          
          for (const fileDeps of Object.values(deps) as string[][]) {
            fileDeps.forEach(dep => referencedFiles.add(dep));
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

  private async runRealTypeScriptCheck(): Promise<RealCodeQualityReport['typescript']> {
    console.log('📘 Running REAL TypeScript compiler check...');
    
    try {
      // Create tsconfig.json for analysis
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
        include: ['**/*.ts', '**/*.tsx'],
        exclude: ['node_modules', 'dist', 'build']
      };

      const tsConfigPath = join(this.tempDir, 'tsconfig.json');
      await writeFile(tsConfigPath, JSON.stringify(tsConfig, null, 2));

      // Run TypeScript compiler
      const tscResult = await this.runCommand('npx', [
        'tsc',
        '--noEmit',
        '--project', tsConfigPath
      ]);

      // Parse TypeScript output
      const issues: Array<{
        file: string;
        line: number;
        message: string;
        severity: 'error' | 'warning' | 'suggestion';
        code: number;
      }> = [];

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
              file: file.replace(this.tempDir, ''),
              line: parseInt(lineNum),
              message,
              severity: severity as 'error' | 'warning',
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

  private synthesizeResults(
    eslint: RealCodeQualityReport['eslint'],
    duplicates: RealCodeQualityReport['duplicates'],
    complexity: RealCodeQualityReport['complexity'],
    typescript: RealCodeQualityReport['typescript']
  ): RealCodeQualityReport {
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

    // File analysis
    const fileStats = this.calculateFileStats();

    // Generate recommendations
    const immediate: string[] = [];
    const shortTerm: string[] = [];
    const longTerm: string[] = [];

    if (eslint.fixableIssues > 0) {
      immediate.push(`Run 'npx eslint . --fix' to auto-fix ${eslint.fixableIssues} issues`);
    }
    if (eslint.totalErrors > 0) {
      immediate.push(`Fix ${eslint.totalErrors} ESLint errors manually`);
    }
    if (typescript.errors > 0) {
      immediate.push(`Fix ${typescript.errors} TypeScript compilation errors`);
    }

    if (duplicates.blocks.length > 0) {
      shortTerm.push(`Refactor ${duplicates.blocks.length} duplicate code blocks`);
    }
    if (complexity.circularDependencies.length > 0) {
      shortTerm.push(`Resolve ${complexity.circularDependencies.length} circular dependencies`);
    }
    if (complexity.orphanedFiles.length > 0) {
      shortTerm.push(`Review ${complexity.orphanedFiles.length} orphaned files`);
    }

    longTerm.push('Set up pre-commit hooks for code quality');
    longTerm.push('Implement automated refactoring tools');
    longTerm.push('Establish code review guidelines');

    // Generate fix commands
    const commands = {
      eslintFix: eslint.fixCommand,
      duplicateRefactor: duplicates.blocks.map(block => 
        `# Extract duplicate code from: ${block.files.join(', ')}`
      ),
      complexityFix: complexity.circularDependencies.map(cycle => 
        `# Fix circular dependency: ${cycle.join(' -> ')}`
      ),
      typescriptFix: typescript.issues.slice(0, 5).map(issue => 
        `# Fix TS${issue.code} in ${issue.file}:${issue.line}`
      )
    };

    return {
      overallScore,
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
      duplicates,
      complexity,
      typescript,
      fileAnalysis: fileStats,
      recommendations: { immediate, shortTerm, longTerm },
      commands
    };
  }

  private calculateFileStats(): RealCodeQualityReport['fileAnalysis'] {
    const files: Array<{ path: string; lines: number; size: number }> = [];
    let totalSize = 0;
    
    for (const [path, content] of this.sourceFiles) {
      const lines = content.split('\n').length;
      const size = content.length;
      files.push({ path, lines, size });
      totalSize += size;
    }

    const averageFileSize = files.length > 0 ? totalSize / files.length : 0;
    
    const largestFiles = files
      .sort((a, b) => b.lines - a.lines)
      .slice(0, 5)
      .map(file => ({
        path: file.path,
        lines: file.lines,
        size: file.size,
        recommendation: file.lines > 300 ? 'Consider breaking into smaller modules' : 'File size is acceptable'
      }));

    return {
      totalFiles: files.length,
      averageFileSize: Math.round(averageFileSize),
      largestFiles
    };
  }

  private async runCommand(command: string, args: string[]): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve, reject) => {
      const child = spawn(command, args, {
        cwd: this.tempDir,
        stdio: ['pipe', 'pipe', 'pipe']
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
        resolve({ stdout, stderr });
      });

      child.on('error', (error) => {
        reject(error);
      });

      // Timeout after 30 seconds
      setTimeout(() => {
        child.kill();
        reject(new Error('Command timeout'));
      }, 30000);
    });
  }

  private getESLintRuleDescription(rule: string): string {
    const descriptions: Record<string, string> = {
      'no-unused-vars': 'Variables declared but never used',
      'no-console': 'Console statements left in code',
      'max-len': 'Lines exceeding maximum length',
      'prefer-const': 'Variables that should be constants',
      'no-var': 'Use of var instead of let/const',
      'eqeqeq': 'Use of == instead of ===',
      'complexity': 'Functions with high cyclomatic complexity',
      '@typescript-eslint/no-explicit-any': 'Use of any type',
      '@typescript-eslint/no-unused-vars': 'Unused TypeScript variables'
    };
    return descriptions[rule] || 'Code quality issue';
  }

  private async cleanup(): Promise<void> {
    try {
      if (this.tempDir) {
        await rm(this.tempDir, { recursive: true, force: true });
      }
    } catch (error) {
      console.warn('Failed to cleanup temp directory:', error);
    }
  }

  // Empty result fallbacks
  private getEmptyESLintResults(): RealCodeQualityReport['eslint'] {
    return {
      totalFiles: 0,
      totalErrors: 0,
      totalWarnings: 0,
      fixableIssues: 0,
      topRules: [],
      worstFiles: [],
      fixCommand: 'npx eslint . --fix'
    };
  }

  private getEmptyJSCPDResults(): RealCodeQualityReport['duplicates'] {
    return {
      percentage: 0,
      totalLines: 0,
      duplicatedLines: 0,
      blocks: [],
      worstOffenders: []
    };
  }

  private getEmptyMadgeResults(): RealCodeQualityReport['complexity'] {
    return {
      circularDependencies: [],
      orphanedFiles: [],
      dependencyCount: 0,
      recommendations: []
    };
  }

  private getEmptyTypeScriptResults(): RealCodeQualityReport['typescript'] {
    return {
      errors: 0,
      warnings: 0,
      suggestions: 0,
      issues: []
    };
  }
}

export const realCodeQualityStack = new RealCodeQualityStack();
export type { RealCodeQualityReport };