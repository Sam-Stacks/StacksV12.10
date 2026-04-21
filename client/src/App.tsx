import React, { useState, useEffect } from 'react';
import { Switch, Route, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import BriefPage from './pages/BriefPage';
import { GitHubUser, GitHubRepo } from './types/github';
import { githubService } from './services/github';

// Global repo cache to avoid redundant fetches
interface AppState {
  currentUser: GitHubUser | null;
  userRepos: GitHubRepo[];
  isLoading: boolean;
  repoCache: Map<string, GitHubRepo>;
}

/**
 * Main application component for GitHub authentication and repository browsing.
 *
 * Handles user authentication via OAuth or manual login, manages application state including user data and repository cache, and renders either the dashboard or landing page with animated transitions based on authentication status.
 *
 * @returns The root React element for the application.
 */
function MainApp() {
  const [state, setState] = useState<AppState>({
    currentUser: null,
    userRepos: [],
    isLoading: false,
    repoCache: new Map()
  });

  useEffect(() => {
    // Check for OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
      handleOAuthCallback();
    }
  }, []);

  const handleOAuthCallback = () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      // In production, exchange code for token on backend
      // For now, redirect to manual token entry
      alert('OAuth callback detected. Please use the GitHub Personal Access Token method for full functionality.');
      
      setState(prev => ({ ...prev, isLoading: false }));
      
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (error) {
      console.error('OAuth callback failed:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleGitHubAuth = async (username: string, token?: string) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      // Set token if provided for private repo access
      if (token) {
        githubService.setToken(token);
        console.log('🔑 GitHub token set for authenticated access');
      } else {
        console.log('⚠️ No token provided - public repositories only');
      }
      
      // Fetch user and ALL their repos in one go
      const user = await githubService.getUser(username);
      const repos = await githubService.getRepos(username, token ? 'all' : 'public');
      
      // Build repo cache for instant access
      const repoCache = new Map<string, GitHubRepo>();
      repos.forEach(repo => {
        repoCache.set(repo.full_name, repo);
      });

      console.log('🎯 SMART CACHE: Loaded', repos.length, 'repos into cache');
      console.log('🔧 REAL ANALYSIS: Ready to analyze with actual tools');

      setState(prev => ({
        ...prev,
        currentUser: user,
        userRepos: repos,
        repoCache,
        isLoading: false
      }));
    } catch (error) {
      console.error('Failed to authenticate:', error);
      alert('Failed to fetch user data. Please check the username/token and try again.');
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const handleLogout = () => {
    setState({
      currentUser: null,
      userRepos: [],
      isLoading: false,
      repoCache: new Map()
    });
    githubService.setToken(''); // Clear any stored token
  };

  // Smart repo getter - uses cache instead of API
  const getRepoFromCache = (repoFullName: string): GitHubRepo | null => {
    return state.repoCache.get(repoFullName) || null;
  };

  if (state.isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="liquid-loader mx-auto mb-4" />
          <p className="text-gray-400 font-medium">Connecting to GitHub...</p>
          <p className="text-gray-500 text-sm mt-2">Preparing real analysis tools</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        {state.currentUser ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Dashboard 
              user={state.currentUser} 
              userRepos={state.userRepos}
              getRepoFromCache={getRepoFromCache}
              onLogout={handleLogout} 
            />
          </motion.div>
        ) : (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LandingPage onGitHubAuth={handleGitHubAuth} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function App() {
  const [location] = useLocation();
  // Public brief routes are standalone — no auth gate
  if (location.startsWith('/r/')) {
    return (
      <Switch>
        <Route path="/r/:owner/:repo" component={BriefPage} />
      </Switch>
    );
  }
  return <MainApp />;
}

export default App;