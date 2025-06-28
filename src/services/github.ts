import { GitHubUser, GitHubRepo, LanguageStats, RepoStats } from '../types/github';

const GITHUB_API_BASE = 'https://api.github.com';

class GitHubService {
  private token?: string;

  setToken(token: string) {
    this.token = token;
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
    const response = await fetch(`${GITHUB_API_BASE}/users/${username}`, {
      headers: this.getHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch user: ${response.statusText}`);
    }
    
    return response.json();
  }

  async getRepos(username: string, type: 'public' | 'all' = 'public'): Promise<GitHubRepo[]> {
    const url = type === 'public' 
      ? `${GITHUB_API_BASE}/users/${username}/repos`
      : `${GITHUB_API_BASE}/user/repos`;
    
    const params = new URLSearchParams({
      per_page: '100',
      sort: 'updated',
      direction: 'desc',
    });

    if (type === 'public') {
      params.append('type', 'public');
    }

    const response = await fetch(`${url}?${params}`, {
      headers: this.getHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch repositories: ${response.statusText}`);
    }
    
    return response.json();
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
}

export const githubService = new GitHubService();