/*
  # STACKS GitHub Profile Intelligence - Complete Database Schema

  1. New Tables
    - `user_profiles` - GitHub user profile data with OAuth integration
    - `repositories` - Cached repository metadata for instant access
    - `analysis_results` - Complete code quality analysis results
    - `analysis_progress` - Real-time analysis progress tracking

  2. Security
    - Enable RLS on all tables
    - User-specific policies for data isolation
    - Secure OAuth integration with GitHub profiles

  3. Features
    - Smart repository caching for instant selection
    - Real-time analysis progress tracking
    - Comprehensive analysis result storage
    - User statistics and history tracking
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user_profiles table for GitHub OAuth integration
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  github_id bigint UNIQUE NOT NULL,
  github_login text UNIQUE NOT NULL,
  github_name text,
  avatar_url text,
  email text,
  bio text,
  location text,
  company text,
  blog text,
  public_repos integer DEFAULT 0,
  followers integer DEFAULT 0,
  following integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create repositories table for smart caching
CREATE TABLE IF NOT EXISTS repositories (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  github_id bigint NOT NULL,
  name text NOT NULL,
  full_name text NOT NULL,
  description text,
  private boolean DEFAULT false,
  fork boolean DEFAULT false,
  language text,
  size integer DEFAULT 0,
  stargazers_count integer DEFAULT 0,
  watchers_count integer DEFAULT 0,
  forks_count integer DEFAULT 0,
  open_issues_count integer DEFAULT 0,
  topics text[] DEFAULT '{}',
  license_name text,
  license_spdx_id text,
  default_branch text DEFAULT 'main',
  created_at timestamptz,
  updated_at timestamptz,
  pushed_at timestamptz,
  cached_at timestamptz DEFAULT now(),
  UNIQUE(user_id, github_id)
);

-- Create analysis_results table for storing complete analysis data
CREATE TABLE IF NOT EXISTS analysis_results (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  repository_id uuid REFERENCES repositories(id) ON DELETE CASCADE,
  repo_full_name text NOT NULL,
  analysis_type text DEFAULT 'comprehensive',
  overall_score integer,
  technical_debt_hours integer DEFAULT 0,
  technical_debt_cost text,
  eslint_errors integer DEFAULT 0,
  eslint_warnings integer DEFAULT 0,
  eslint_fixable integer DEFAULT 0,
  duplicate_percentage numeric(5,2) DEFAULT 0,
  typescript_errors integer DEFAULT 0,
  circular_dependencies integer DEFAULT 0,
  file_count integer DEFAULT 0,
  critical_issues text[] DEFAULT '{}',
  recommended_actions text[] DEFAULT '{}',
  ai_insights text,
  detailed_results jsonb,
  action_plan jsonb,
  estimated_value text,
  smart_cache_used boolean DEFAULT false,
  github_token_used boolean DEFAULT false,
  openai_key_used boolean DEFAULT false,
  analysis_duration_ms integer,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create analysis_progress table for real-time tracking
CREATE TABLE IF NOT EXISTS analysis_progress (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  repository_id uuid REFERENCES repositories(id) ON DELETE CASCADE,
  analysis_id uuid REFERENCES analysis_results(id) ON DELETE CASCADE,
  status text DEFAULT 'queued',
  current_step text,
  progress_percentage integer DEFAULT 0,
  steps_completed text[] DEFAULT '{}',
  steps_total text[] DEFAULT '{fetch_files,eslint_analysis,duplicate_detection,complexity_analysis,typescript_check,ai_insights,generate_report}',
  error_message text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_repositories_user_id ON repositories(user_id);
CREATE INDEX IF NOT EXISTS idx_repositories_full_name ON repositories(full_name);
CREATE INDEX IF NOT EXISTS idx_repositories_cached_at ON repositories(cached_at);

CREATE INDEX IF NOT EXISTS idx_analysis_results_user_id ON analysis_results(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_results_repository_id ON analysis_results(repository_id);
CREATE INDEX IF NOT EXISTS idx_analysis_results_created_at ON analysis_results(created_at);

CREATE INDEX IF NOT EXISTS idx_analysis_progress_user_id ON analysis_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_progress_status ON analysis_progress(status);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_progress ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user_profiles
CREATE POLICY "Users can read own profile" ON user_profiles
  FOR SELECT TO authenticated
  USING (auth.uid()::text = id::text);

CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE TO authenticated
  USING (auth.uid()::text = id::text);

-- Create RLS policies for repositories
CREATE POLICY "Users can read own repositories" ON repositories
  FOR SELECT TO authenticated
  USING (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

CREATE POLICY "Users can insert own repositories" ON repositories
  FOR INSERT TO authenticated
  WITH CHECK (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

CREATE POLICY "Users can update own repositories" ON repositories
  FOR UPDATE TO authenticated
  USING (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

-- Create RLS policies for analysis_results
CREATE POLICY "Users can read own analysis results" ON analysis_results
  FOR SELECT TO authenticated
  USING (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

CREATE POLICY "Users can insert own analysis results" ON analysis_results
  FOR INSERT TO authenticated
  WITH CHECK (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

CREATE POLICY "Users can update own analysis results" ON analysis_results
  FOR UPDATE TO authenticated
  USING (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

-- Create RLS policies for analysis_progress
CREATE POLICY "Users can read own analysis progress" ON analysis_progress
  FOR SELECT TO authenticated
  USING (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

CREATE POLICY "Users can insert own analysis progress" ON analysis_progress
  FOR INSERT TO authenticated
  WITH CHECK (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

CREATE POLICY "Users can update own analysis progress" ON analysis_progress
  FOR UPDATE TO authenticated
  USING (user_id IN (
    SELECT id FROM user_profiles WHERE auth.uid()::text = id::text
  ));

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_analysis_results_updated_at
  BEFORE UPDATE ON analysis_results
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_analysis_progress_updated_at
  BEFORE UPDATE ON analysis_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();