interface FileContent {
  path: string;
  content: string;
  type: 'file' | 'dir';
  size?: number;
}

interface GitHubTreeItem {
  path: string;
  type: string;
  sha: string;
  url: string;
}

interface MVPAnalysis {
  inferredPurpose: string;
  currentState: string;
  completionLevel: number;
  workingFeatures: string[];
  missingFeatures: string[];
  shouldRemove: string[];
  nextPriority: string;
  technicalDebt: string[];
  architectureScore: number;
  recommendations: string[];
}

class AIAnalysisService {
  private openaiApiKey: string | null = null;

  setOpenAIKey(key: string) {
    this.openaiApiKey = key;
  }

  private async retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    let lastError: Error;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        
        // If it's a rate limit error (429) and we have retries left
        if (error instanceof Error && error.message.includes('429') && attempt < maxRetries) {
          const delay = baseDelay * Math.pow(2, attempt);
          console.log(`Rate limit hit, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries + 1})`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        // If it's not a rate limit error or we're out of retries, throw immediately
        throw error;
      }
    }
    
    throw lastError!;
  }

  async fetchRepositoryFiles(repoFullName: string, token?: string): Promise<FileContent[]> {
    try {
      // Get repository tree
      const headers: Record<string, string> = {
        'Accept': 'application/vnd.github.v3+json',
      };
      
      if (token) {
        headers.Authorization = `token ${token}`;
      }

      const treeResponse = await fetch(
        `https://api.github.com/repos/${repoFullName}/git/trees/HEAD?recursive=1`,
        { headers }
      );

      if (!treeResponse.ok) {
        throw new Error('Failed to fetch repository tree');
      }

      const treeData = await treeResponse.json();
      const files: FileContent[] = [];

      // Filter for important files (source code, config, docs)
      const importantFiles = treeData.tree.filter((item: GitHubTreeItem) => {
        const path = item.path.toLowerCase();
        const isSourceFile = /\.(js|jsx|ts|tsx|py|java|cpp|c|go|rs|rb|php|cs|swift|kt|scala|clj|hs|ml|r|dart|vue|svelte)$/.test(path);
        const isConfigFile = /\.(json|yaml|yml|toml|ini|cfg|conf|config|env|dockerfile|makefile)$/.test(path);
        const isDocFile = /\.(md|txt|rst|adoc)$/.test(path);
        const isPackageFile = /(package\.json|requirements\.txt|cargo\.toml|pom\.xml|build\.gradle|composer\.json|gemfile|setup\.py)$/i.test(path);
        
        return (isSourceFile || isConfigFile || isDocFile || isPackageFile) && 
               item.type === 'blob' && 
               item.size < 100000; // Skip very large files
      });

      // Fetch content for important files (limit to first 20 to avoid rate limits)
      const filesToFetch = importantFiles.slice(0, 20);
      
      for (const file of filesToFetch) {
        try {
          const contentResponse = await fetch(
            `https://api.github.com/repos/${repoFullName}/contents/${file.path}`,
            { headers }
          );

          if (contentResponse.ok) {
            const contentData = await contentResponse.json();
            if (contentData.content && contentData.encoding === 'base64') {
              const content = Buffer.from(contentData.content, 'base64').toString('utf8');
              files.push({
                path: file.path,
                content: content,
                type: 'file',
                size: file.size
              });
            }
          }
        } catch (error) {
          console.warn(`Failed to fetch content for ${file.path}:`, error);
        }
      }

      return files;
    } catch (error) {
      console.error('Failed to fetch repository files:', error);
      return [];
    }
  }

  async analyzeWithOpenAI(files: FileContent[], repoName: string, description?: string): Promise<MVPAnalysis> {
    if (!this.openaiApiKey) {
      throw new Error('OpenAI API key is required for analysis');
    }

    try {
      // Prepare file contents for analysis
      const fileContents = files.map(file => 
        `=== ${file.path} ===\n${file.content.substring(0, 2000)}\n`
      ).join('\n');

      const prompt = `Analyze this repository and provide a comprehensive MVP analysis:

Repository: ${repoName}
Description: ${description || 'No description provided'}

Files:
${fileContents}

Please analyze and respond with a JSON object containing:
{
  "inferredPurpose": "What this project is trying to be (1-2 sentences)",
  "currentState": "What it actually is right now (1-2 sentences)", 
  "completionLevel": number (0-100),
  "workingFeatures": ["list of working features"],
  "missingFeatures": ["list of missing core features"],
  "shouldRemove": ["list of things that should be removed"],
  "nextPriority": "Most important next step",
  "technicalDebt": ["list of technical debt items"],
  "architectureScore": number (0-100),
  "recommendations": ["list of specific recommendations"]
}

Focus on:
- What the code actually does vs what it's trying to do
- Missing core functionality
- Code quality and architecture
- Performance issues
- Security concerns
- Developer experience improvements`;

      return await this.retryWithBackoff(async () => {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.openaiApiKey}`
          },
          body: JSON.stringify({
            model: 'gpt-4',
            messages: [
              {
                role: 'system',
                content: 'You are an expert software architect and code reviewer. Analyze repositories and provide honest, actionable insights about their current state vs intended purpose.'
              },
              {
                role: 'user',
                content: prompt
              }
            ],
            temperature: 0.3,
            max_tokens: 2000
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`OpenAI API request failed with status ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;
        
        // Extract JSON from response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          return JSON.parse(jsonMatch[0]);
        }
        
        throw new Error('Failed to parse OpenAI response');
      }, 3, 2000); // 3 retries with 2 second base delay
    } catch (error) {
      console.error('OpenAI analysis failed:', error);
      throw error;
    }
  }
}

export const aiAnalysisService = new AIAnalysisService();