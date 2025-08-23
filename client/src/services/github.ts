import { GitHubUser, GitHubRepo, LanguageStats, RepoStats, SecurityAdvisory } from '../types/github';

const GITHUB_API_BASE = 'https://api.github.com';

interface SecurityAlert {
  id: number;
  state: 'open' | 'dismissed' | 'fixed';
  dependency: {
    package: {
      name: string;
      ecosystem: string;
    };
    manifest_path: string;
    scope: string;
  };
  security_advisory: {
    ghsa_id: string;
    cve_id?: string;
    summary: string;
    description: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    published_at: string;
    updated_at: string;
  };
  security_vulnerability: {
    package: {
      name: string;
      ecosystem: string;
    };
    severity: 'low' | 'medium' | 'high' | 'critical';
    vulnerable_version_range: string;
    first_patched_version?: {
      identifier: string;
    };
  };
  url: string;
  html_url: string;
  created_at: string;
  updated_at: string;
  dismissed_at?: string;
  dismissed_by?: GitHubUser;
  dismissed_reason?: string;
  dismissed_comment?: string;
  fixed_at?: string;
}

interface DependencyNode {
  package_name: string;
  package_manager: string;
  requirements: string;
  dependencies: DependencyNode[];
}

interface CodeScanningAlert {
  number: number;
  created_at: string;
  updated_at: string;
  url: string;
  html_url: string;
  state: 'open' | 'dismissed' | 'fixed';
  fixed_at?: string;
  dismissed_by?: GitHubUser;
  dismissed_at?: string;
  dismissed_reason?: string;
  dismissed_comment?: string;
  rule: {
    id: string;
    name: string;
    severity: 'note' | 'warning' | 'error';
    security_severity_level?: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    full_description?: string;
    tags: string[];
    help?: string;
  };
  tool: {
    name: string;
    guid?: string;
    version?: string;
  };
  most_recent_instance: {
    ref: string;
    analysis_key: string;
    environment: string;
    category: string;
    state: string;
    commit_sha: string;
    message: {
      text: string;
    };
    location: {
      path: string;
      start_line: number;
      end_line: number;
      start_column: number;
      end_column: number;
    };
    classifications: string[];
  };
}

interface SecurityData {
  vulnerabilityAlerts: SecurityAlert[];
  dependencyGraph: {
    dependencies: DependencyNode[];
    total_count: number;
  };
  codeScanningAlerts: CodeScanningAlert[];
  securityAdvisories: SecurityAdvisory[];
  summary: {
    total_vulnerabilities: number;
    critical_vulnerabilities: number;
    high_vulnerabilities: number;
    medium_vulnerabilities: number;
    low_vulnerabilities: number;
    total_code_scanning_alerts: number;
    open_code_scanning_alerts: number;
    dependency_count: number;
    last_updated: string;
  };
}

class GitHubService {
  private token?: string;

  setToken(token: string) {
    // Validate token contains only printable ASCII characters to prevent encoding issues
    if (token && !/^[\x20-\x7F]*$/.test(token)) {
      console.warn('GitHub token contains non-ASCII characters, which may cause issues');
    }
    this.token = token.trim();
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

  private getSecurityHeaders() {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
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

  getLanguageStats(repos: GitHubRepo[]): Promise<LanguageStats> {
    const languages: LanguageStats = {};
    
    for (const repo of repos) {
      if (repo.language) {
        languages[repo.language] = (languages[repo.language] || 0) + 1;
      }
    }
    
    return languages;
  }

  async getRepoStats(_username: string, repos: GitHubRepo[]): Promise<RepoStats> {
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

  // NEW SECURITY METHODS

  async getSecurityData(repoFullName: string): Promise<SecurityData> {
    console.log(`🔍 Fetching security data for ${repoFullName}...`);
    
    try {
      const [
        vulnerabilityAlerts,
        dependencyGraph,
        codeScanningAlerts,
        securityAdvisories
      ] = await Promise.allSettled([
        this.getVulnerabilityAlerts(repoFullName),
        this.getDependencyGraph(repoFullName),
        this.getCodeScanningAlerts(repoFullName),
        this.getSecurityAdvisories()
      ]);

      // Extract successful results, use empty arrays for failed requests
      const vulnAlerts = vulnerabilityAlerts.status === 'fulfilled' ? vulnerabilityAlerts.value : [];
      const depGraph = dependencyGraph.status === 'fulfilled' ? dependencyGraph.value : { dependencies: [], total_count: 0 };
      const codeAlerts = codeScanningAlerts.status === 'fulfilled' ? codeScanningAlerts.value : [];
      const secAdvisories = securityAdvisories.status === 'fulfilled' ? securityAdvisories.value : [];

      // Calculate summary statistics
      const vulnerabilityCounts = vulnAlerts.reduce((acc, alert) => {
        const severity = alert.security_vulnerability.severity;
        acc[`${severity}_vulnerabilities`] = (acc[`${severity}_vulnerabilities`] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const summary = {
        total_vulnerabilities: vulnAlerts.length,
        critical_vulnerabilities: vulnerabilityCounts.critical_vulnerabilities || 0,
        high_vulnerabilities: vulnerabilityCounts.high_vulnerabilities || 0,
        medium_vulnerabilities: vulnerabilityCounts.medium_vulnerabilities || 0,
        low_vulnerabilities: vulnerabilityCounts.low_vulnerabilities || 0,
        total_code_scanning_alerts: codeAlerts.length,
        open_code_scanning_alerts: codeAlerts.filter(alert => alert.state === 'open').length,
        dependency_count: depGraph.total_count,
        last_updated: new Date().toISOString()
      };

      const securityData: SecurityData = {
        vulnerabilityAlerts: vulnAlerts,
        dependencyGraph: depGraph,
        codeScanningAlerts: codeAlerts,
        securityAdvisories: secAdvisories,
        summary
      };

      console.log('🔒 Security Data Summary:', {
        vulnerabilities: summary.total_vulnerabilities,
        codeAlerts: summary.total_code_scanning_alerts,
        dependencies: summary.dependency_count,
        criticalVulns: summary.critical_vulnerabilities,
        highVulns: summary.high_vulnerabilities
      });

      return securityData;
    } catch (error) {
      console.error('❌ Failed to fetch security data:', error);
      throw error;
    }
  }

  async getVulnerabilityAlerts(repoFullName: string): Promise<SecurityAlert[]> {
    if (!this.token) {
      console.warn('⚠️ Token required for vulnerability alerts');
      return [];
    }

    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/repos/${repoFullName}/dependabot/alerts?state=open&per_page=100`,
        {
          headers: this.getSecurityHeaders(),
        }
      );

      if (response.status === 404) {
        console.log('ℹ️ Dependabot alerts not available (may be disabled or no access)');
        return [];
      }

      if (response.status === 403) {
        console.log('ℹ️ Insufficient permissions for vulnerability alerts');
        return [];
      }

      if (!response.ok) {
        throw new Error(`Vulnerability alerts API error: ${response.status} ${response.statusText}`);
      }

      const alerts = await response.json();
      console.log(`🚨 Found ${alerts.length} vulnerability alerts`);
      return alerts;
    } catch (error) {
      console.error('❌ Failed to fetch vulnerability alerts:', error);
      return [];
    }
  }

  async getDependencyGraph(repoFullName: string): Promise<{ dependencies: DependencyNode[]; total_count: number }> {
    if (!this.token) {
      console.warn('⚠️ Token required for dependency graph');
      return { dependencies: [], total_count: 0 };
    }

    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/repos/${repoFullName}/dependency-graph/dependencies`,
        {
          headers: {
            ...this.getSecurityHeaders(),
            'Accept': 'application/vnd.github.dependency-graph-preview+json',
          },
        }
      );

      if (response.status === 404) {
        console.log('ℹ️ Dependency graph not available');
        return { dependencies: [], total_count: 0 };
      }

      if (response.status === 403) {
        console.log('ℹ️ Insufficient permissions for dependency graph');
        return { dependencies: [], total_count: 0 };
      }

      if (!response.ok) {
        throw new Error(`Dependency graph API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log(`📦 Found ${data.dependencies?.length || 0} dependencies`);
      
      return {
        dependencies: data.dependencies || [],
        total_count: data.dependencies?.length || 0
      };
    } catch (error) {
      console.error('❌ Failed to fetch dependency graph:', error);
      return { dependencies: [], total_count: 0 };
    }
  }

  async getCodeScanningAlerts(repoFullName: string): Promise<CodeScanningAlert[]> {
    if (!this.token) {
      console.warn('⚠️ Token required for code scanning alerts');
      return [];
    }

    try {
      const response = await fetch(
        `${GITHUB_API_BASE}/repos/${repoFullName}/code-scanning/alerts?state=open&per_page=100`,
        {
          headers: this.getSecurityHeaders(),
        }
      );

      if (response.status === 404) {
        console.log('ℹ️ Code scanning not available (may not be enabled)');
        return [];
      }

      if (response.status === 403) {
        console.log('ℹ️ Insufficient permissions for code scanning alerts');
        return [];
      }

      if (!response.ok) {
        throw new Error(`Code scanning API error: ${response.status} ${response.statusText}`);
      }

      const alerts = await response.json();
      console.log(`🔍 Found ${alerts.length} code scanning alerts`);
      return alerts;
    } catch (error) {
      console.error('❌ Failed to fetch code scanning alerts:', error);
      return [];
    }
  }

  async getSecurityAdvisories(): Promise<SecurityAdvisory[]> {
    try {
      // This endpoint is for global security advisories, not repo-specific
      // We'll fetch advisories that might affect this repo's ecosystem
      const response = await fetch(
        `${GITHUB_API_BASE}/advisories?per_page=10&sort=published&direction=desc`,
        {
          headers: this.getSecurityHeaders(),
        }
      );

      if (!response.ok) {
        console.log('ℹ️ Security advisories not available');
        return [];
      }

      const advisories = await response.json();
      console.log(`📋 Found ${advisories.length} recent security advisories`);
      return advisories;
    } catch (error) {
      console.error('❌ Failed to fetch security advisories:', error);
      return [];
    }
  }
}

export const githubService = new GitHubService();