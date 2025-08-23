import fetch from 'node-fetch';

interface GitHubFile {
  path: string;
  content: string;
  type: 'file' | 'dir';
  size?: number;
}

interface RateLimitInfo {
  remaining: number;
  reset: number;
  limit: number;
}

interface GitHubRateLimit {
  rate: {
    remaining: number;
    reset: number;
    limit: number;
  };
}

interface GitHubContentItem {
  name: string;
  path: string;
  type: 'file' | 'dir';
  download_url?: string;
}

export class GitHubService {
  private readonly baseUrl = 'https://api.github.com';

  private getHeaders(token?: string): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'GitHub-Repository-Analyzer'
    };

    if (token) {
      headers['Authorization'] = `token ${token}`;
    }

    return headers;
  }

  async checkRateLimit(token?: string): Promise<RateLimitInfo> {
    const response = await fetch(`${this.baseUrl}/rate_limit`, {
      headers: this.getHeaders(token)
    });

    if (!response.ok) {
      throw new Error(`Failed to check rate limit: ${response.statusText}`);
    }

    const data = await response.json() as GitHubRateLimit;
    return {
      remaining: data.rate.remaining,
      reset: data.rate.reset,
      limit: data.rate.limit
    };
  }

  async fetchRepositoryFiles(repoFullName: string, token?: string): Promise<GitHubFile[]> {
    const files: GitHubFile[] = [];
    const processedPaths = new Set<string>();

    // Check rate limit first
    const rateLimit = await this.checkRateLimit(token);
    if (rateLimit.remaining < 10) {
      throw new Error(`GitHub API rate limit low: ${rateLimit.remaining} requests remaining. Please provide a GitHub token.`);
    }

    // Get repository contents
    const response = await fetch(`${this.baseUrl}/repos/${repoFullName}/contents`, {
      headers: this.getHeaders(token)
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Repository not found. If this is a private repository, please provide a GitHub token.');
      } else if (response.status === 403) {
        throw new Error('Access denied. Please provide a valid GitHub token with repo access.');
      }
      throw new Error(`Failed to fetch repository: ${response.statusText}`);
    }

    const contents = await response.json() as GitHubContentItem[];
    
    // Process files recursively
    for (const item of contents) {
      if (processedPaths.has(item.path)) continue;
      processedPaths.add(item.path);

      if (item.type === 'file' && this.isAnalyzableFile(item.name)) {
        // Fetch file content
        const fileResponse = await fetch(item.download_url, {
          headers: this.getHeaders(token)
        });

        if (fileResponse.ok) {
          const content = await fileResponse.text();
          files.push({
            path: item.path,
            content: content.slice(0, 10000), // Limit content size
            type: 'file',
            size: item.size
          });
        }
      } else if (item.type === 'dir' && !this.shouldSkipDirectory(item.name)) {
        // Recursively fetch directory contents (limited depth)
        await this.fetchDirectoryContents(repoFullName, item.path, token, files, processedPaths, 2);
      }
    }

    return files;
  }

  private async fetchDirectoryContents(
    repoFullName: string,
    dirPath: string,
    token: string | undefined,
    files: GitHubFile[],
    processedPaths: Set<string>,
    maxDepth: number,
    currentDepth: number = 1
  ): Promise<void> {
    if (currentDepth > maxDepth) return;

    const response = await fetch(`${this.baseUrl}/repos/${repoFullName}/contents/${dirPath}`, {
      headers: this.getHeaders(token)
    });

    if (!response.ok) return;

    const contents = await response.json() as GitHubContentItem[];

    for (const item of contents) {
      if (processedPaths.has(item.path)) continue;
      processedPaths.add(item.path);

      if (item.type === 'file' && this.isAnalyzableFile(item.name)) {
        const fileResponse = await fetch(item.download_url, {
          headers: this.getHeaders(token)
        });

        if (fileResponse.ok) {
          const content = await fileResponse.text();
          files.push({
            path: item.path,
            content: content.slice(0, 10000), // Limit content size
            type: 'file',
            size: item.size
          });
        }
      } else if (item.type === 'dir' && !this.shouldSkipDirectory(item.name)) {
        await this.fetchDirectoryContents(repoFullName, item.path, token, files, processedPaths, maxDepth, currentDepth + 1);
      }
    }
  }

  private isAnalyzableFile(filename: string): boolean {
    const analyzableExtensions = [
      '.js', '.jsx', '.ts', '.tsx', '.py', '.java', '.cpp', '.c', '.h',
      '.go', '.rs', '.rb', '.php', '.swift', '.kt', '.scala', '.r',
      '.json', '.yaml', '.yml', '.toml', '.xml', '.md', '.txt',
      '.css', '.scss', '.less', '.html', '.vue', '.svelte'
    ];

    return analyzableExtensions.some(ext => filename.toLowerCase().endsWith(ext));
  }

  private shouldSkipDirectory(dirName: string): boolean {
    const skipDirs = [
      'node_modules', '.git', '.github', 'dist', 'build', 'out',
      'target', 'bin', 'obj', '.idea', '.vscode', '__pycache__',
      '.pytest_cache', 'venv', 'env', '.env', 'vendor', 'packages'
    ];

    return skipDirs.includes(dirName.toLowerCase());
  }
}

export const githubService = new GitHubService();