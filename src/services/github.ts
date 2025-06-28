import { GitHubUser, GitHubRepo, LanguageStats, RepoStats } from '../types/github';

const GITHUB_API_BASE = 'https://api.github.com';

class GitHubService {
  private token?: string;

  setToken(token: string) {
    this.token = token;
  }

  // Add getter method to access stored token
  getToken(): string | undefined {
    return this.token;
  }

  private getHeaders() {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
    };
    
    if (this.token) {
      headers.Authorization = `token ${this.token}`;
    }
    
    return headers;
  }

  async getUser(username: string): Promise<GitHubUser> {
    // If we have a token, get the authenticated user's info
    const url = this.token 
      ? `${GITHUB_API_BASE}/user`
      : `${GITHUB_API_BASE}/users/${username}`;
    
    const response = await fetch(url, {
      headers: this.getHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }
    
    return response.json();
  }

  async getRepos(username: string, type: 'public' | 'all' = 'public'): Promise<GitHubRepo[]> {
    // If we have a token and want all repos, use the authenticated endpoint
    const url = (this.token && type === 'all')
      ? `${GITHUB_API_BASE}/user/repos`
      : `${GITHUB_API_BASE}/users/${username}/repos`;
    
    const params = new URLSearchParams({
      per_page: '100',
      sort: 'updated',
      direction: 'desc',
    });

    // Only add type parameter for public repos on user endpoint
    if (!this.token || type === 'public') {
      params.append('type', 'public');
    } else if (this.token && type === 'all') {
      params.append('type', 'all');
    }

    const response = await fetch(`${url}?${params}`, {
      headers: this.getHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch repositories: ${response.statusText}`);
    }
    
    const repos = await response.json();
    
    // If we requested all repos but got public endpoint, filter appropriately
    if (type === 'public') {
      return repos.filter((repo: GitHubRepo) => !repo.private);
    }
    
    return repos;
  }

  async getLanguageStats(repos: GitHubRepo[]): Promise<LanguageStats> {
    const languages: LanguageStats = {};
    
    for (const repo of repos) {
      if (repo.language) {
        languages[repo.language] = (languages[repo.language] || 0) + 1;
      }
    }
    
    return languages;
  }

  async getRepoStats(username: string, repos: GitHubRepo[]): Promise<RepoStats> {
    const totalRepos = repos.length;
    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
    
    const languages = await this.getLanguageStats(repos);
    const topLanguage = Object.entries(languages).sort(([,a], [,b]) => b - a)[0]?.[0] || 'Unknown';
    
    const recentActivity = repos
      .filter(repo => !repo.fork)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .slice(0, 5);

    return {
      totalRepos,
      totalStars,
      totalForks,
      languages,
      topLanguage,
      recentActivity,
    };
  }

  async validateToken(token: string): Promise<boolean> {
    try {
      const response = await fetch(`${GITHUB_API_BASE}/user`, {
        headers: {
          'Accept': 'application/vnd.github.v3+json',
          'Authorization': `token ${token}`,
        },
      });
      
      return response.ok;
    } catch {
      return false;
    }
  }

  async getUserFromToken(token: string): Promise<GitHubUser> {
    const response = await fetch(`${GITHUB_API_BASE}/user`, {
      headers: {
        'Accept': 'application/vnd.github.v3+json',
        'Authorization': `token ${token}`,
      },
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch authenticated user: ${response.statusText}`);
    }
    
    return response.json();
  }
}

export const githubService = new GitHubService();