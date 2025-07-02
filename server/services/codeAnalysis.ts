interface FileAnalysis {
  path: string;
  lines: number;
  complexity: number;
  issues: string[];
}

interface CodeQualityMetrics {
  totalFiles: number;
  totalLines: number;
  averageComplexity: number;
  codeSmells: string[];
  securityIssues: string[];
  performanceIssues: string[];
  maintainabilityScore: number;
}

export class CodeAnalysisService {
  analyzeRepository(files: Array<{ path: string; content: string; type: string; size?: number }>): CodeQualityMetrics {
    const fileAnalyses: FileAnalysis[] = [];
    const codeSmells: string[] = [];
    const securityIssues: string[] = [];
    const performanceIssues: string[] = [];

    // Analyze each file
    for (const file of files) {
      if (file.type === 'file') {
        const analysis = this.analyzeFile(file);
        fileAnalyses.push(analysis);

        // Collect issues
        codeSmells.push(...this.detectCodeSmells(file));
        securityIssues.push(...this.detectSecurityIssues(file));
        performanceIssues.push(...this.detectPerformanceIssues(file));
      }
    }

    // Calculate metrics
    const totalFiles = fileAnalyses.length;
    const totalLines = fileAnalyses.reduce((sum, fa) => sum + fa.lines, 0);
    const averageComplexity = fileAnalyses.length > 0 
      ? fileAnalyses.reduce((sum, fa) => sum + fa.complexity, 0) / fileAnalyses.length 
      : 0;

    // Calculate maintainability score
    const maintainabilityScore = this.calculateMaintainabilityScore({
      averageComplexity,
      codeSmellCount: codeSmells.length,
      fileCount: totalFiles,
      averageFileSize: totalLines / Math.max(totalFiles, 1)
    });

    return {
      totalFiles,
      totalLines,
      averageComplexity,
      codeSmells: Array.from(new Set(codeSmells)), // Remove duplicates
      securityIssues: Array.from(new Set(securityIssues)),
      performanceIssues: Array.from(new Set(performanceIssues)),
      maintainabilityScore
    };
  }

  private analyzeFile(file: { path: string; content: string }): FileAnalysis {
    const lines = file.content.split('\n');
    const complexity = this.calculateCyclomaticComplexity(file.content);
    const issues: string[] = [];

    // Check for common issues
    if (lines.length > 300) {
      issues.push(`File ${file.path} is too long (${lines.length} lines)`);
    }

    if (complexity > 10) {
      issues.push(`High complexity in ${file.path} (score: ${complexity})`);
    }

    // Check for TODO/FIXME comments
    const todoCount = (file.content.match(/TODO|FIXME|HACK/gi) || []).length;
    if (todoCount > 0) {
      issues.push(`${todoCount} TODO/FIXME comments in ${file.path}`);
    }

    return {
      path: file.path,
      lines: lines.length,
      complexity,
      issues
    };
  }

  private detectCodeSmells(file: { path: string; content: string }): string[] {
    const smells: string[] = [];
    const content = file.content;

    // Long functions
    const functionMatches = content.match(/function\s+\w+\s*\([^)]*\)\s*{|const\s+\w+\s*=\s*(?:async\s*)?\([^)]*\)\s*=>\s*{/g);
    if (functionMatches && functionMatches.length > 0) {
      const longFunctions = this.findLongFunctions(content);
      if (longFunctions.length > 0) {
        smells.push(`Long functions detected in ${file.path}: ${longFunctions.join(', ')}`);
      }
    }

    // Duplicate code patterns
    const duplicatePatterns = this.findDuplicatePatterns(content);
    if (duplicatePatterns.length > 0) {
      smells.push(`Duplicate code patterns in ${file.path}`);
    }

    // Deep nesting
    const maxNesting = this.calculateMaxNesting(content);
    if (maxNesting > 4) {
      smells.push(`Deep nesting (${maxNesting} levels) in ${file.path}`);
    }

    // God class detection
    if (this.isGodClass(content)) {
      smells.push(`Potential God class in ${file.path}`);
    }

    return smells;
  }

  private detectSecurityIssues(file: { path: string; content: string }): string[] {
    const issues: string[] = [];
    const content = file.content;

    // SQL injection risks
    if (/query.*\+.*\$|query.*\+.*input|query.*\+.*req\./i.test(content)) {
      issues.push(`Potential SQL injection risk in ${file.path}`);
    }

    // Hardcoded secrets
    if (/api[_-]?key\s*[:=]\s*["'][^"']+["']|password\s*[:=]\s*["'][^"']+["']/i.test(content)) {
      issues.push(`Hardcoded credentials detected in ${file.path}`);
    }

    // eval() usage
    if (/\beval\s*\(/g.test(content)) {
      issues.push(`Dangerous eval() usage in ${file.path}`);
    }

    // Insecure random
    if (/Math\.random\(\)/g.test(content) && /crypto|security|token|password/i.test(content)) {
      issues.push(`Math.random() used in security context in ${file.path}`);
    }

    return issues;
  }

  private detectPerformanceIssues(file: { path: string; content: string }): string[] {
    const issues: string[] = [];
    const content = file.content;

    // N+1 query patterns
    if (/for.*await.*query|\.map.*async.*fetch/i.test(content)) {
      issues.push(`Potential N+1 query pattern in ${file.path}`);
    }

    // Large synchronous operations
    if (/readFileSync|execSync/g.test(content)) {
      issues.push(`Synchronous operations detected in ${file.path}`);
    }

    // Missing pagination
    if (/findAll|getAll|fetchAll/i.test(content) && !/limit|pagination|page/i.test(content)) {
      issues.push(`Missing pagination for bulk operations in ${file.path}`);
    }

    return issues;
  }

  private calculateCyclomaticComplexity(content: string): number {
    let complexity = 1;

    // Count decision points
    const patterns = [
      /\bif\b/g,
      /\belse\s+if\b/g,
      /\bwhile\b/g,
      /\bfor\b/g,
      /\bcase\b/g,
      /\bcatch\b/g,
      /\?\s*[^:]+\s*:/g, // ternary operators
      /\&\&/g,
      /\|\|/g
    ];

    for (const pattern of patterns) {
      const matches = content.match(pattern);
      if (matches) {
        complexity += matches.length;
      }
    }

    return complexity;
  }

  private findLongFunctions(content: string): string[] {
    const longFunctions: string[] = [];
    const functionRegex = /(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>)/g;
    
    let match;
    while ((match = functionRegex.exec(content)) !== null) {
      const functionName = match[1] || match[2];
      const startIndex = match.index;
      
      // Find the end of the function
      let braceCount = 0;
      let inFunction = false;
      let lineCount = 0;
      
      for (let i = startIndex; i < content.length; i++) {
        if (content[i] === '{') {
          braceCount++;
          inFunction = true;
        } else if (content[i] === '}') {
          braceCount--;
          if (braceCount === 0 && inFunction) {
            const functionContent = content.substring(startIndex, i + 1);
            lineCount = functionContent.split('\n').length;
            break;
          }
        }
      }
      
      if (lineCount > 50) {
        longFunctions.push(`${functionName} (${lineCount} lines)`);
      }
    }
    
    return longFunctions;
  }

  private findDuplicatePatterns(content: string): string[] {
    const duplicates: string[] = [];
    const lines = content.split('\n').filter(line => line.trim().length > 10);
    const patterns = new Map<string, number>();

    // Look for duplicate lines
    for (const line of lines) {
      const trimmed = line.trim();
      patterns.set(trimmed, (patterns.get(trimmed) || 0) + 1);
    }

    // Find patterns that appear more than 3 times
    patterns.forEach((count, pattern) => {
      if (count > 3 && !pattern.match(/^(import|export|\/\/|\/\*|\*)/)) {
        duplicates.push(pattern);
      }
    });

    return duplicates;
  }

  private calculateMaxNesting(content: string): number {
    let maxNesting = 0;
    let currentNesting = 0;

    for (let i = 0; i < content.length; i++) {
      if (content[i] === '{') {
        currentNesting++;
        maxNesting = Math.max(maxNesting, currentNesting);
      } else if (content[i] === '}') {
        currentNesting = Math.max(0, currentNesting - 1);
      }
    }

    return maxNesting;
  }

  private isGodClass(content: string): boolean {
    // Simple heuristic: count methods and properties
    const methodCount = (content.match(/(?:function\s+\w+|(?:async\s+)?(?:get|set)?\s*\w+\s*\([^)]*\)\s*{)/g) || []).length;
    const propertyCount = (content.match(/(?:this\.\w+|private\s+\w+|public\s+\w+|protected\s+\w+)/g) || []).length;

    return methodCount > 20 || propertyCount > 30;
  }

  private calculateMaintainabilityScore(metrics: {
    averageComplexity: number;
    codeSmellCount: number;
    fileCount: number;
    averageFileSize: number;
  }): number {
    let score = 100;

    // Deduct points for complexity
    score -= Math.min(30, metrics.averageComplexity * 2);

    // Deduct points for code smells
    score -= Math.min(20, metrics.codeSmellCount * 2);

    // Deduct points for large files
    if (metrics.averageFileSize > 200) {
      score -= 10;
    }

    // Deduct points for too many files
    if (metrics.fileCount > 100) {
      score -= 5;
    }

    return Math.max(0, Math.round(score));
  }
}

export const codeAnalysisService = new CodeAnalysisService();