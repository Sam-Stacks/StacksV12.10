interface ESLintIssue {
  file: string;
  line: number;
  column: number;
  rule: string;
  message: string;
  severity: 'error' | 'warning';
  fixable: boolean;
}

interface DuplicateBlock {
  files: string[];
  lines: number;
  similarity: number;
  fragment: string;
  recommendation: string;
}

interface ComplexityIssue {
  file: string;
  function: string;
  complexity: number;
  recommendation: string;
}

interface TypeScriptIssue {
  file: string;
  line: number;
  message: string;
  severity: 'error' | 'warning' | 'suggestion';
  code: number;
}

interface GitHubTreeItem {
  path: string;
  type: string;
  sha: string;
  url: string;
}

interface ESLintResults {
  totalFiles: number;
  totalErrors: number;
  totalWarnings: number;
  fixableIssues: number;
  detailedIssues: ESLintIssue[];
}

interface DuplicateResults {
  percentage: number;
  totalLines: number;
  duplicatedLines: number;
  blocks: DuplicateBlock[];
}

interface ComplexityResults {
  circularDependencies: string[][];
  orphanedFiles: string[];
  dependencyCount: number;
  complexFunctions: ComplexityIssue[];
}

interface TypeScriptResults {
  errors: number;
  warnings: number;
  suggestions: number;
  issues: TypeScriptIssue[];
}

interface FileResults {
  totalFiles: number;
  averageFileSize: number;
  largestFiles: Array<{ file: string; size: number }>;
}

interface BrowserCodeQualityReport {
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
    detailedIssues: ESLintIssue[];
    fixCommand: string;
  };
  duplicateCode: {
    percentage: number;
    totalLines: number;
    duplicatedLines: number;
    blocks: DuplicateBlock[];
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
    complexFunctions: ComplexityIssue[];
    recommendations: string[];
  };
  typescript: {
    errors: number;
    warnings: number;
    suggestions: number;
    issues: TypeScriptIssue[];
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

interface FileContent {
  path: string;
  content: string;
  type: 'file' | 'dir';
  size?: number;
}

class BrowserCodeQualityAnalyzer {
  private files: FileContent[] = [];
  private eslintRules = new Map<string, { count: number; severity: 'error' | 'warning'; fixable: boolean }>();

  async analyzeRepository(repoFullName: string, githubToken?: string): Promise<BrowserCodeQualityReport> {
    console.log('🚀 Starting browser-compatible code quality analysis...');
    
    try {
      // Fetch repository files
      this.files = await this.fetchRepositoryFiles(repoFullName, githubToken);
      console.log(`📁 Analyzing ${this.files.length} files...`);

      // Run all analyses in parallel
      const [eslintResults, duplicateResults, complexityResults, typescriptResults, fileResults] = await Promise.all([
        this.analyzeESLintPatterns(),
        this.analyzeDuplicateCode(),
        this.analyzeComplexity(),
        this.analyzeTypeScriptIssues(),
        this.analyzeFileStructure()
      ]);

      // Synthesize results
      const report = this.synthesizeResults(eslintResults, duplicateResults, complexityResults, typescriptResults, fileResults);
      
      console.log('✅ Browser code quality analysis complete:', {
        overallScore: report.overallScore,
        technicalDebtHours: report.technicalDebt.hours,
        totalIssues: report.eslint.totalErrors + report.eslint.totalWarnings + report.typescript.errors
      });

      return report;
    } catch (error) {
      console.error('❌ Browser code quality analysis failed:', error);
      throw error;
    }
  }

  private async fetchRepositoryFiles(repoFullName: string, githubToken?: string): Promise<FileContent[]> {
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
      const files: FileContent[] = [];

      // Filter for source code files
      const sourceFiles = treeData.tree.filter((item: GitHubTreeItem) => {
        const path = item.path.toLowerCase();
        const isSourceFile = /\.(js|jsx|ts|tsx|vue|svelte)$/.test(path);
        const isConfigFile = /\.(json|eslintrc|prettierrc|tsconfig)$/.test(path);
        const isNotNodeModules = !path.includes('node_modules');
        const isNotDist = !path.includes('dist/') && !path.includes('build/');
        
        return (isSourceFile || isConfigFile) && isNotNodeModules && isNotDist && 
               item.type === 'blob' && item.size < 500000; // Skip very large files
      });

      // Fetch content for source files (limit to prevent rate limits)
      const filesToFetch = sourceFiles.slice(0, 30);
      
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
                type: 'file',
                size: file.size
              });
            }
          }
        } catch (error) {
          console.warn(`Failed to fetch content for ${file.path}:`, error);
        }
      }

      return files;
    } catch (error) {
      console.error('Failed to fetch repository files:', error);
      return [];
    }
  }

  private analyzeESLintPatterns(): Promise<{
    totalFiles: number;
    totalErrors: number;
    totalWarnings: number;
    fixableIssues: number;
    detailedIssues: ESLintIssue[];
  }> {
    console.log('🔧 Analyzing ESLint patterns...');
    
    const jsFiles = this.files.filter(f => f.path.match(/\.(js|jsx|ts|tsx)$/));
    const issues: ESLintIssue[] = [];
    let totalErrors = 0;
    let totalWarnings = 0;
    let fixableIssues = 0;

    for (const file of jsFiles) {
      const fileIssues = this.analyzeFileForESLintIssues(file);
      issues.push(...fileIssues);
      
      const errors = fileIssues.filter(i => i.severity === 'error').length;
      const warnings = fileIssues.filter(i => i.severity === 'warning').length;
      const fixable = fileIssues.filter(i => i.fixable).length;
      
      totalErrors += errors;
      totalWarnings += warnings;
      fixableIssues += fixable;
    }

    return {
      totalFiles: jsFiles.length,
      totalErrors,
      totalWarnings,
      fixableIssues,
      detailedIssues: issues
    };
  }

  private analyzeFileForESLintIssues(file: FileContent): ESLintIssue[] {
    const issues: ESLintIssue[] = [];
    const lines = file.content.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;

      // Check for common ESLint issues
      
      // no-console
      if (line.includes('console.')) {
        const match = line.match(/console\.(log|warn|error|info)/);
        if (match) {
          issues.push({
            file: file.path,
            line: lineNumber,
            column: line.indexOf('console'),
            rule: 'no-console',
            message: `Unexpected console statement`,
            severity: 'warning',
            fixable: true
          });
          this.incrementRule('no-console', 'warning', true);
        }
      }

      // no-unused-vars (basic detection)
      const varMatch = line.match(/(?:const|let|var)\s+(\w+)\s*=/);
      if (varMatch) {
        const varName = varMatch[1];
        const isUsed = file.content.includes(varName + '.') || 
                      file.content.includes(varName + '(') ||
                      file.content.includes(varName + '[') ||
                      new RegExp(`\\b${varName}\\b`).test(file.content.substring(file.content.indexOf(line) + line.length));
        
        if (!isUsed && !varName.startsWith('_')) {
          issues.push({
            file: file.path,
            line: lineNumber,
            column: line.indexOf(varName),
            rule: 'no-unused-vars',
            message: `'${varName}' is assigned a value but never used`,
            severity: 'error',
            fixable: false
          });
          this.incrementRule('no-unused-vars', 'error', false);
        }
      }

      // prefer-const
      const letMatch = line.match(/let\s+(\w+)\s*=/);
      if (letMatch) {
        const varName = letMatch[1];
        const isReassigned = new RegExp(`${varName}\\s*=(?!=)`).test(file.content.substring(file.content.indexOf(line) + line.length));
        
        if (!isReassigned) {
          issues.push({
            file: file.path,
            line: lineNumber,
            column: line.indexOf('let'),
            rule: 'prefer-const',
            message: `'${varName}' is never reassigned. Use 'const' instead`,
            severity: 'warning',
            fixable: true
          });
          this.incrementRule('prefer-const', 'warning', true);
        }
      }

      // eqeqeq (== vs ===)
      if (line.includes('==') && !line.includes('===') && !line.includes('!==')) {
        const match = line.match(/[^=!]==[^=]/);
        if (match) {
          issues.push({
            file: file.path,
            line: lineNumber,
            column: line.indexOf('=='),
            rule: 'eqeqeq',
            message: 'Expected === and instead saw ==',
            severity: 'error',
            fixable: true
          });
          this.incrementRule('eqeqeq', 'error', true);
        }
      }

      // max-len
      if (line.length > 120) {
        issues.push({
          file: file.path,
          line: lineNumber,
          column: 120,
          rule: 'max-len',
          message: `Line ${lineNumber} exceeds the maximum line length of 120`,
          severity: 'warning',
          fixable: false
        });
        this.incrementRule('max-len', 'warning', false);
      }

      // no-var
      if (line.includes('var ')) {
        issues.push({
          file: file.path,
          line: lineNumber,
          column: line.indexOf('var'),
          rule: 'no-var',
          message: 'Unexpected var, use let or const instead',
          severity: 'error',
          fixable: true
        });
        this.incrementRule('no-var', 'error', true);
      }

      // @typescript-eslint/no-explicit-any
      if (file.path.match(/\.tsx?$/) && line.includes(': any')) {
        issues.push({
          file: file.path,
          line: lineNumber,
          column: line.indexOf(': any'),
          rule: '@typescript-eslint/no-explicit-any',
          message: 'Unexpected any. Specify a different type',
          severity: 'warning',
          fixable: false
        });
        this.incrementRule('@typescript-eslint/no-explicit-any', 'warning', false);
      }

      // react-hooks/exhaustive-deps (basic detection)
      if (line.includes('useEffect') && !line.includes('[]') && !line.includes('[')) {
        const nextLine = lines[i + 1];
        if (nextLine && !nextLine.includes('[')) {
          issues.push({
            file: file.path,
            line: lineNumber,
            column: line.indexOf('useEffect'),
            rule: 'react-hooks/exhaustive-deps',
            message: 'React Hook useEffect has missing dependencies',
            severity: 'warning',
            fixable: false
          });
          this.incrementRule('react-hooks/exhaustive-deps', 'warning', false);
        }
      }
    }

    return issues;
  }

  private incrementRule(rule: string, severity: 'error' | 'warning', fixable: boolean) {
    const existing = this.eslintRules.get(rule) || { count: 0, severity, fixable };
    existing.count++;
    this.eslintRules.set(rule, existing);
  }

  private analyzeDuplicateCode(): Promise<{
    percentage: number;
    totalLines: number;
    duplicatedLines: number;
    blocks: DuplicateBlock[];
  }> {
    console.log('🔍 Analyzing duplicate code...');
    
    const jsFiles = this.files.filter(f => f.path.match(/\.(js|jsx|ts|tsx)$/));
    const blocks: DuplicateBlock[] = [];
    let totalLines = 0;
    let duplicatedLines = 0;

    // Calculate total lines
    for (const file of jsFiles) {
      totalLines += file.content.split('\n').length;
    }

    // Find duplicate blocks (simplified algorithm)
    for (let i = 0; i < jsFiles.length; i++) {
      for (let j = i + 1; j < jsFiles.length; j++) {
        const file1 = jsFiles[i];
        const file2 = jsFiles[j];
        
        const duplicates = this.findDuplicateBlocks(file1, file2);
        blocks.push(...duplicates);
        duplicatedLines += duplicates.reduce((sum, block) => sum + block.lines, 0);
      }
    }

    const percentage = totalLines > 0 ? (duplicatedLines / totalLines) * 100 : 0;

    return {
      percentage: Math.round(percentage * 100) / 100,
      totalLines,
      duplicatedLines,
      blocks: blocks.slice(0, 10) // Limit to top 10
    };
  }

  private findDuplicateBlocks(file1: FileContent, file2: FileContent): DuplicateBlock[] {
    const blocks: DuplicateBlock[] = [];
    const lines1 = file1.content.split('\n');
    const lines2 = file2.content.split('\n');
    
    // Look for sequences of 5+ identical lines
    for (let i = 0; i < lines1.length - 4; i++) {
      for (let j = 0; j < lines2.length - 4; j++) {
        let matchLength = 0;
        
        // Count consecutive matching lines
        while (
          i + matchLength < lines1.length &&
          j + matchLength < lines2.length &&
          this.normalizeCodeLine(lines1[i + matchLength]) === this.normalizeCodeLine(lines2[j + matchLength]) &&
          lines1[i + matchLength].trim().length > 0
        ) {
          matchLength++;
        }
        
        // If we found a significant duplicate block
        if (matchLength >= 5) {
          const fragment = lines1.slice(i, i + matchLength).join('\n');
          
          blocks.push({
            files: [file1.path, file2.path],
            lines: matchLength,
            similarity: 100, // Exact match
            fragment: fragment.substring(0, 200) + (fragment.length > 200 ? '...' : ''),
            recommendation: `Extract ${matchLength} duplicate lines into shared utility function`
          });
          
          // Skip ahead to avoid overlapping matches
          j += matchLength;
        }
      }
    }
    
    return blocks;
  }

  private normalizeCodeLine(line: string): string {
    return line.trim()
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/\/\/.*$/, '') // Remove comments
      .replace(/\/\*.*?\*\//g, ''); // Remove block comments
  }

  private analyzeComplexity(): Promise<{
    circularDependencies: string[][];
    orphanedFiles: string[];
    dependencyCount: number;
    complexFunctions: ComplexityIssue[];
  }> {
    console.log('🕸️ Analyzing complexity...');
    
    const jsFiles = this.files.filter(f => f.path.match(/\.(js|jsx|ts|tsx)$/));
    const dependencies = new Map<string, Set<string>>();
    const complexFunctions: ComplexityIssue[] = [];

    // Build dependency graph
    for (const file of jsFiles) {
      const fileDeps = this.extractDependencies(file);
      dependencies.set(file.path, fileDeps);
      
      // Analyze function complexity
      const functions = this.extractFunctions(file);
      for (const func of functions) {
        if (func.complexity > 10) {
          complexFunctions.push({
            file: file.path,
            function: func.name,
            complexity: func.complexity,
            recommendation: `Reduce complexity from ${func.complexity} to under 10 by extracting helper functions`
          });
        }
      }
    }

    // Find circular dependencies
    const circularDependencies = this.findCircularDependencies(dependencies);
    
    // Find orphaned files
    const allFiles = new Set(jsFiles.map(f => f.path));
    const referencedFiles = new Set<string>();
    
    for (const deps of dependencies.values()) {
      for (const dep of deps) {
        referencedFiles.add(dep);
      }
    }
    
    const orphanedFiles = Array.from(allFiles).filter(file => 
      !referencedFiles.has(file) && (!dependencies.get(file) || dependencies.get(file)!.size === 0)
    );

    return {
      circularDependencies,
      orphanedFiles,
      dependencyCount: dependencies.size,
      complexFunctions
    };
  }

  private extractDependencies(file: FileContent): Set<string> {
    const dependencies = new Set<string>();
    const lines = file.content.split('\n');
    
    for (const line of lines) {
      // Match import statements
      const importMatch = line.match(/import.*from\s+['"]([^'"]+)['"]/);
      if (importMatch) {
        const importPath = importMatch[1];
        if (importPath.startsWith('./') || importPath.startsWith('../')) {
          dependencies.add(this.resolvePath(file.path, importPath));
        }
      }
      
      // Match require statements
      const requireMatch = line.match(/require\(['"]([^'"]+)['"]\)/);
      if (requireMatch) {
        const requirePath = requireMatch[1];
        if (requirePath.startsWith('./') || requirePath.startsWith('../')) {
          dependencies.add(this.resolvePath(file.path, requirePath));
        }
      }
    }
    
    return dependencies;
  }

  private resolvePath(currentFile: string, relativePath: string): string {
    const currentDir = currentFile.split('/').slice(0, -1).join('/');
    const parts = relativePath.split('/');
    const resolved = currentDir.split('/');
    
    for (const part of parts) {
      if (part === '..') {
        resolved.pop();
      } else if (part !== '.') {
        resolved.push(part);
      }
    }
    
    return resolved.join('/');
  }

  private extractFunctions(file: FileContent): Array<{ name: string; complexity: number }> {
    const functions: Array<{ name: string; complexity: number }> = [];
    const lines = file.content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Match function declarations
      const funcMatch = line.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=.*(?:function|\(.*\)\s*=>)|(\w+)\s*\(.*\)\s*{)/);
      if (funcMatch) {
        const funcName = funcMatch[1] || funcMatch[2] || funcMatch[3] || 'anonymous';
        const complexity = this.calculateFunctionComplexity(file.content, i);
        functions.push({ name: funcName, complexity });
      }
    }
    
    return functions;
  }

  private calculateFunctionComplexity(content: string, startLine: number): number {
    const lines = content.split('\n');
    let complexity = 1; // Base complexity
    let braceCount = 0;
    let inFunction = false;
    
    for (let i = startLine; i < lines.length; i++) {
      const line = lines[i];
      
      // Track braces to know when function ends
      braceCount += (line.match(/{/g) || []).length;
      braceCount -= (line.match(/}/g) || []).length;
      
      if (braceCount > 0) {
        inFunction = true;
      } else if (inFunction && braceCount === 0) {
        break; // End of function
      }
      
      if (inFunction) {
        // Count complexity-increasing constructs
        const complexityPatterns = [
          /\bif\b/g,
          /\belse\b/g,
          /\bwhile\b/g,
          /\bfor\b/g,
          /\bswitch\b/g,
          /\bcase\b/g,
          /\bcatch\b/g,
          /&&/g,
          /\|\|/g,
          /\?/g // Ternary operator
        ];
        
        for (const pattern of complexityPatterns) {
          const matches = line.match(pattern);
          if (matches) {
            complexity += matches.length;
          }
        }
      }
    }
    
    return complexity;
  }

  private findCircularDependencies(dependencies: Map<string, Set<string>>): string[][] {
    const circular: string[][] = [];
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    
    const dfs = (file: string, path: string[]): void => {
      if (recursionStack.has(file)) {
        // Found circular dependency
        const cycleStart = path.indexOf(file);
        if (cycleStart !== -1) {
          circular.push([...path.slice(cycleStart), file]);
        }
        return;
      }
      
      if (visited.has(file)) {
        return;
      }
      
      visited.add(file);
      recursionStack.add(file);
      
      const deps = dependencies.get(file) || new Set();
      for (const dep of deps) {
        dfs(dep, [...path, file]);
      }
      
      recursionStack.delete(file);
    };
    
    for (const file of dependencies.keys()) {
      if (!visited.has(file)) {
        dfs(file, []);
      }
    }
    
    return circular;
  }

  private analyzeTypeScriptIssues(): Promise<{
    errors: number;
    warnings: number;
    suggestions: number;
    issues: TypeScriptIssue[];
  }> {
    console.log('📘 Analyzing TypeScript issues...');
    
    const tsFiles = this.files.filter(f => f.path.match(/\.tsx?$/));
    const issues: TypeScriptIssue[] = [];
    let errors = 0;
    let warnings = 0;
    let suggestions = 0;

    for (const file of tsFiles) {
      const fileIssues = this.analyzeTypeScriptFile(file);
      issues.push(...fileIssues);
      
      errors += fileIssues.filter(i => i.severity === 'error').length;
      warnings += fileIssues.filter(i => i.severity === 'warning').length;
      suggestions += fileIssues.filter(i => i.severity === 'suggestion').length;
    }

    return { errors, warnings, suggestions, issues };
  }

  private analyzeTypeScriptFile(file: FileContent): TypeScriptIssue[] {
    const issues: TypeScriptIssue[] = [];
    const lines = file.content.split('\n');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;

      // Check for common TypeScript issues
      
      // Missing return type annotations
      const funcMatch = line.match(/(?:function\s+\w+|const\s+\w+\s*=.*(?:function|\(.*\)\s*=>))\s*\([^)]*\)\s*{/);
      if (funcMatch && !line.includes('):') && !line.includes('=> void') && !line.includes('=> ')) {
        issues.push({
          file: file.path,
          line: lineNumber,
          message: 'Missing return type annotation',
          severity: 'warning',
          code: 2304
        });
      }

      // Implicit any parameters
      const paramMatch = line.match(/\(([^)]*)\)/);
      if (paramMatch && paramMatch[1].includes(',')) {
        const params = paramMatch[1].split(',');
        for (const param of params) {
          if (param.trim() && !param.includes(':') && !param.includes('=')) {
            issues.push({
              file: file.path,
              line: lineNumber,
              message: `Parameter '${param.trim()}' implicitly has an 'any' type`,
              severity: 'error',
              code: 7006
            });
          }
        }
      }

      // Non-null assertion operator
      if (line.includes('!.') || line.includes('![')) {
        issues.push({
          file: file.path,
          line: lineNumber,
          message: 'Forbidden non-null assertion',
          severity: 'warning',
          code: 2722
        });
      }

      // Unused imports
      const importMatch = line.match(/import\s+{([^}]+)}\s+from/);
      if (importMatch) {
        const imports = importMatch[1].split(',').map(imp => imp.trim());
        for (const imp of imports) {
          if (!file.content.includes(imp + '.') && !file.content.includes(imp + '(') && !file.content.includes('<' + imp)) {
            issues.push({
              file: file.path,
              line: lineNumber,
              message: `'${imp}' is declared but its value is never read`,
              severity: 'warning',
              code: 6133
            });
          }
        }
      }
    }

    return issues;
  }

  private analyzeFileStructure(): {
    totalFiles: number;
    averageFileSize: number;
    largestFiles: Array<{
      path: string;
      lines: number;
      size: number;
      recommendation: string;
    }>;
  } {
    console.log('📊 Analyzing file structure...');
    
    const jsFiles = this.files.filter(f => f.path.match(/\.(js|jsx|ts|tsx)$/));
    let totalSize = 0;
    
    const fileStats = jsFiles.map(file => {
      const lines = file.content.split('\n').length;
      const size = file.content.length;
      totalSize += size;
      
      return {
        path: file.path,
        lines,
        size,
        recommendation: lines > 300 ? 'Consider breaking into smaller modules' : 
                       lines > 200 ? 'Monitor file size, consider refactoring if it grows' :
                       'File size is acceptable'
      };
    });

    const averageFileSize = jsFiles.length > 0 ? totalSize / jsFiles.length : 0;
    const largestFiles = fileStats
      .sort((a, b) => b.lines - a.lines)
      .slice(0, 5);

    return {
      totalFiles: jsFiles.length,
      averageFileSize: Math.round(averageFileSize),
      largestFiles
    };
  }

  private synthesizeResults(
    eslintResults: ESLintResults,
    duplicateResults: DuplicateResults,
    complexityResults: ComplexityResults,
    typescriptResults: TypeScriptResults,
    fileResults: FileResults
  ): BrowserCodeQualityReport {
    // Calculate overall score
    let score = 100;
    score -= Math.min(50, eslintResults.totalErrors * 3);
    score -= Math.min(30, eslintResults.totalWarnings * 1);
    score -= Math.min(20, duplicateResults.percentage * 2);
    score -= Math.min(15, complexityResults.circularDependencies.length * 5);
    score -= Math.min(10, typescriptResults.errors * 2);
    
    const overallScore = Math.max(0, Math.round(score));

    // Calculate technical debt
    const eslintDebt = (eslintResults.totalErrors * 0.5) + (eslintResults.totalWarnings * 0.25);
    const duplicateDebt = duplicateResults.blocks.length * 1.5;
    const complexityDebt = complexityResults.circularDependencies.length * 2;
    const typescriptDebt = typescriptResults.errors * 0.75;
    
    const totalDebtHours = eslintDebt + duplicateDebt + complexityDebt + typescriptDebt;

    // Generate top rules
    const topRules = Array.from(this.eslintRules.entries())
      .sort(([,a], [,b]) => b.count - a.count)
      .slice(0, 10)
      .map(([rule, data]) => ({
        rule,
        count: data.count,
        severity: data.severity,
        fixable: data.fixable,
        description: this.getESLintRuleDescription(rule)
      }));

    // Generate worst files
    const fileIssueMap = new Map<string, { errors: number; warnings: number; issues: string[] }>();
    
    for (const issue of eslintResults.detailedIssues) {
      if (!fileIssueMap.has(issue.file)) {
        fileIssueMap.set(issue.file, { errors: 0, warnings: 0, issues: [] });
      }
      const fileData = fileIssueMap.get(issue.file)!;
      if (issue.severity === 'error') fileData.errors++;
      else fileData.warnings++;
      fileData.issues.push(`${issue.rule}: ${issue.message}`);
    }

    const worstFiles = Array.from(fileIssueMap.entries())
      .map(([file, data]) => ({ file, ...data }))
      .sort((a, b) => (b.errors + b.warnings) - (a.errors + a.warnings))
      .slice(0, 10);

    // Find worst duplicate offenders
    const duplicateMap = new Map<string, { duplicatedLines: number; files: Set<string> }>();
    
    for (const block of duplicateResults.blocks) {
      for (const file of block.files) {
        if (!duplicateMap.has(file)) {
          duplicateMap.set(file, { duplicatedLines: 0, files: new Set() });
        }
        const data = duplicateMap.get(file)!;
        data.duplicatedLines += block.lines;
        block.files.forEach(f => f !== file && data.files.add(f));
      }
    }

    const worstOffenders = Array.from(duplicateMap.entries())
      .map(([file, data]) => ({
        file1: file,
        file2: Array.from(data.files)[0] || '',
        duplicatedLines: data.duplicatedLines,
        percentage: duplicateResults.totalLines > 0 ? (data.duplicatedLines / duplicateResults.totalLines) * 100 : 0
      }))
      .sort((a, b) => b.duplicatedLines - a.duplicatedLines)
      .slice(0, 5);

    // Generate recommendations
    const immediate: string[] = [];
    const shortTerm: string[] = [];
    const longTerm: string[] = [];

    if (eslintResults.fixableIssues > 0) {
      immediate.push(`Run 'npx eslint . --fix' to auto-fix ${eslintResults.fixableIssues} issues`);
    }
    if (eslintResults.totalErrors > 0) {
      immediate.push(`Fix ${eslintResults.totalErrors} ESLint errors manually`);
    }
    if (typescriptResults.errors > 0) {
      immediate.push(`Fix ${typescriptResults.errors} TypeScript compilation errors`);
    }

    if (duplicateResults.blocks.length > 0) {
      shortTerm.push(`Refactor ${duplicateResults.blocks.length} duplicate code blocks`);
    }
    if (complexityResults.circularDependencies.length > 0) {
      shortTerm.push(`Resolve ${complexityResults.circularDependencies.length} circular dependencies`);
    }
    if (complexityResults.complexFunctions.length > 0) {
      shortTerm.push(`Simplify ${complexityResults.complexFunctions.length} complex functions`);
    }

    longTerm.push('Set up pre-commit hooks for code quality');
    longTerm.push('Implement automated refactoring tools');
    longTerm.push('Establish code review guidelines');

    // Generate commands
    const commands = {
      eslintFix: `npx eslint . --fix${eslintResults.fixableIssues > 0 ? ` # Will fix ${eslintResults.fixableIssues} issues automatically` : ''}`,
      duplicateRefactor: duplicateResults.blocks.map((block: DuplicateBlock) => 
        `# Extract duplicate code from: ${block.files.join(', ')}`
      ),
      complexityFix: complexityResults.complexFunctions.map((func: ComplexityIssue) => 
        `# Simplify ${func.function} in ${func.file} (complexity: ${func.complexity})`
      ),
      typescriptFix: typescriptResults.issues.slice(0, 5).map((issue: TypeScriptIssue) => 
        `# Fix TS${issue.code} in ${issue.file}:${issue.line}`
      )
    };

    return {
      overallScore,
      maintainabilityIndex: overallScore,
      technicalDebt: {
        hours: Math.round(totalDebtHours),
        cost: `$${Math.round(totalDebtHours * 100)}`,
        breakdown: {
          eslint: Math.round(eslintDebt),
          duplicates: Math.round(duplicateDebt),
          complexity: Math.round(complexityDebt),
          typescript: Math.round(typescriptDebt)
        }
      },
      eslint: {
        totalFiles: eslintResults.totalFiles,
        totalErrors: eslintResults.totalErrors,
        totalWarnings: eslintResults.totalWarnings,
        fixableIssues: eslintResults.fixableIssues,
        topRules,
        worstFiles,
        detailedIssues: eslintResults.detailedIssues,
        fixCommand: commands.eslintFix
      },
      duplicateCode: {
        percentage: duplicateResults.percentage,
        totalLines: duplicateResults.totalLines,
        duplicatedLines: duplicateResults.duplicatedLines,
        blocks: duplicateResults.blocks,
        worstOffenders
      },
      complexity: {
        circularDependencies: complexityResults.circularDependencies,
        orphanedFiles: complexityResults.orphanedFiles,
        dependencyCount: complexityResults.dependencyCount,
        complexFunctions: complexityResults.complexFunctions,
        recommendations: [
          ...(complexityResults.circularDependencies.length > 0 ? [`Fix ${complexityResults.circularDependencies.length} circular dependencies`] : []),
          ...(complexityResults.orphanedFiles.length > 0 ? [`Review ${complexityResults.orphanedFiles.length} orphaned files`] : []),
          'Implement dependency injection to reduce coupling',
          'Consider using barrel exports to simplify imports'
        ]
      },
      typescript: typescriptResults,
      fileAnalysis: fileResults,
      recommendations: { immediate, shortTerm, longTerm },
      commands
    };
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
      '@typescript-eslint/no-unused-vars': 'Unused TypeScript variables',
      'react-hooks/exhaustive-deps': 'Missing dependencies in React hooks'
    };
    return descriptions[rule] || 'Code quality issue';
  }
}

export const browserCodeQualityAnalyzer = new BrowserCodeQualityAnalyzer();
export type { BrowserCodeQualityReport, ESLintIssue, DuplicateBlock, ComplexityIssue, TypeScriptIssue };