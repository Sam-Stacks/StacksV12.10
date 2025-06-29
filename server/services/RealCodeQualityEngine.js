// NEW: Direct GitHub API file fetching (replaces git cloning)
  async fetchRepositoryFiles(repoFullName, githubToken) {
    console.log(`📥 Fetching files directly from GitHub API for ${repoFullName}...`);
    
    try {
      const headers = {
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Smart-Code-Quality-Analyzer/1.0'
      };
      
      if (githubToken) {
        headers.Authorization = `token ${githubToken}`;
        console.log('🔑 Using provided GitHub token for authentication');
      } else {
        console.log('⚠️ No GitHub token provided - using unauthenticated requests (rate limited)');
      }

      // Get repository tree (all files)
      const treeUrl = `https://api.github.com/repos/${repoFullName}/git/trees/HEAD?recursive=1`;
      console.log(`🌐 Fetching repository tree from: ${treeUrl}`);
      
      const treeResponse = await fetch(treeUrl, { headers });

      // Enhanced error handling for GitHub API responses
      if (!treeResponse.ok) {
        const errorText = await treeResponse.text();
        let errorMessage = `GitHub API request failed with status ${treeResponse.status}: ${treeResponse.statusText}`;
        
        // Handle specific GitHub API errors
        if (treeResponse.status === 401) {
          errorMessage = 'GitHub API authentication failed. Please provide a valid GitHub Personal Access Token with "repo" scope.';
        } else if (treeResponse.status === 403) {
          const rateLimitRemaining = treeResponse.headers.get('X-RateLimit-Remaining');
          const rateLimitReset = treeResponse.headers.get('X-RateLimit-Reset');
          
          if (rateLimitRemaining === '0') {
            const resetTime = new Date(parseInt(rateLimitReset) * 1000).toLocaleTimeString();
            errorMessage = `GitHub API rate limit exceeded. Rate limit resets at ${resetTime}. Please provide a GitHub Personal Access Token to increase your rate limit.`;
          } else {
            errorMessage = 'GitHub API access forbidden. This may be a private repository - please provide a GitHub Personal Access Token with "repo" scope.';
          }
        } else if (treeResponse.status === 404) {
          errorMessage = `Repository "${repoFullName}" not found. Please check the repository name and ensure you have access to it.`;
        }
        
        console.error('❌ GitHub API Error Details:', {
          status: treeResponse.status,
          statusText: treeResponse.statusText,
          headers: Object.fromEntries(treeResponse.headers.entries()),
          body: errorText.substring(0, 500)
        });
        
        throw new Error(errorMessage);
      }

      const treeData = await treeResponse.json();
      
      if (!treeData.tree || !Array.isArray(treeData.tree)) {
        throw new Error('Invalid response format from GitHub API - missing tree data');
      }
      
      // Filter for source code files only
      const sourceFiles = treeData.tree.filter((item) => {
        const path = item.path.toLowerCase();
        const isSourceFile = /\.(js|jsx|ts|tsx|vue|svelte|py|java|cpp|c|go|rs|rb|php|cs|swift|kt|scala|clj|hs|ml|r|dart)$/.test(path);
        const isConfigFile = /\.(json|yaml|yml|toml|ini|cfg|conf|config|env|dockerfile|makefile)$/.test(path);
        const isDocFile = /\.(md|txt|rst|adoc)$/.test(path);
        const isPackageFile = /(package\.json|requirements\.txt|cargo\.toml|pom\.xml|build\.gradle|composer\.json|gemfile|setup\.py)$/i.test(path);
        
        return (isSourceFile || isConfigFile || isDocFile || isPackageFile) && 
               item.type === 'blob' && 
               item.size < 500000 && // Skip very large files
               !path.includes('node_modules') &&
               !path.includes('.git') &&
               !path.includes('dist/') &&
               !path.includes('build/');
      });

      console.log(`🔍 Found ${sourceFiles.length} relevant files to analyze`);

      // Fetch content for source files (limit to prevent rate limits)
      const filesToFetch = sourceFiles.slice(0, 50); // Limit for performance
      const files = [];
      
      for (const file of filesToFetch) {
        try {
          const contentUrl = `https://api.github.com/repos/${repoFullName}/contents/${file.path}`;
          // ✅ CRITICAL FIX: Use the same headers (including auth) for content fetching
          const contentResponse = await fetch(contentUrl, { headers });

          if (contentResponse.ok) {
            const contentData = await contentResponse.json();
            if (contentData.content && contentData.encoding === 'base64') {
              const content = Buffer.from(contentData.content, 'base64').toString('utf8');
              files.push({
                path: file.path,
                content: content,
                size: file.size
              });
            }
          } else if (contentResponse.status === 403) {
            // Rate limit hit while fetching individual files
            console.warn(`⚠️ Rate limit hit while fetching ${file.path}, stopping file fetch`);
            break;
          } else {
            console.warn(`⚠️ Failed to fetch content for ${file.path}: ${contentResponse.status} ${contentResponse.statusText}`);
          }
        } catch (error) {
          console.warn(`⚠️ Failed to fetch content for ${file.path}:`, error.message);
        }
      }

      console.log(`✅ Successfully fetched ${files.length} files via GitHub API`);
      
      // If we couldn't fetch any files, provide helpful error message
      if (files.length === 0) {
        throw new Error('No files could be fetched from the repository. This may be due to rate limiting or access restrictions. Please provide a GitHub Personal Access Token.');
      }
      
      return files;
    } catch (error) {
      console.error('❌ Failed to fetch repository files:', error);
      
      // Re-throw with more context if it's our custom error
      if (error.message.includes('GitHub API') || error.message.includes('rate limit') || error.message.includes('authentication')) {
        throw error;
      }
      
      // Generic network/parsing errors
      throw new Error(`Failed to fetch repository files: ${error.message}. Please check your internet connection and try again.`);
    }
  }