import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import { GitHubUser } from './types/github';
import { githubService } from './services/github';

function App() {
  const [currentUser, setCurrentUser] = useState<GitHubUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check for OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code) {
      // In a real app, you'd exchange the code for an access token
      // For demo purposes, we'll simulate this
      handleOAuthCallback(code);
    }
  }, []);

  const handleOAuthCallback = async (code: string) => {
    try {
      setIsLoading(true);
      // In production, you'd send the code to your backend to exchange for a token
      // For demo, we'll use the octocat user
      const user = await githubService.getUser('octocat');
      setCurrentUser(user);
      
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    } catch (error) {
      console.error('OAuth callback failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGitHubAuth = async (username: string, token?: string) => {
    try {
      setIsLoading(true);
      
      // If token is provided, set it in the service
      if (token) {
        githubService.setToken(token);
      }
      
      const user = await githubService.getUser(username);
      setCurrentUser(user);
    } catch (error) {
      console.error('Failed to authenticate:', error);
      alert('Failed to fetch user data. Please check the username/token and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    githubService.setToken(''); // Clear any stored token
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="liquid-loader mx-auto mb-4" />
          <p className="text-gray-400 font-medium">Authenticating with GitHub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <AnimatePresence mode="wait">
        {currentUser ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Dashboard user={currentUser} onLogout={handleLogout} />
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

export default App;