export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name: string;
  company?: string;
  blog?: string;
  location?: string;
  email?: string;
  bio?: string;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  description?: string;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  size: number;
  stargazers_count: number;
  watchers_count: number;
  language?: string;
  forks_count: number;
  open_issues_count: number;
  license?: {
    name: string;
    spdx_id: string;
  };
  topics: string[];
  visibility: string;
  default_branch: string;
}

export interface LanguageStats {
  [language: string]: number;
}

export interface RepoStats {
  totalRepos: number;
  totalStars: number;
  totalForks: number;
  languages: LanguageStats;
  topLanguage: string;
  recentActivity: GitHubRepo[];
}

// Security-related types
export interface SecurityAlert {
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

export interface DependencyNode {
  package_name: string;
  package_manager: string;
  requirements: string;
  dependencies: DependencyNode[];
}

export interface CodeScanningAlert {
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

export interface SecurityAdvisory {
  ghsa_id: string;
  summary: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  published_at: string;
  updated_at: string;
}

export interface SecurityData {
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