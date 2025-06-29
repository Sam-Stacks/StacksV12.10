// src/__tests__/RepositoryAnalysis.test.tsx - Repository Analysis component tests
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import RepositoryAnalysis from '../components/RepositoryAnalysis'

// Mock the API service
vi.mock('../services/api', () => ({
  analyzeRepository: vi.fn(),
  getRecommendations: vi.fn(),
}))

const mockAnalyzeRepository = vi.fn()
const mockGetRecommendations = vi.fn()

// Mock analysis data - this is what should be displayed
const mockAnalysisData = {
  summary: {
    overallScore: 85,
    criticalIssues: [
      'Missing error handling in authentication',
      'Potential XSS vulnerability in user input',
      'Hardcoded API keys detected'
    ],
    recommendedActions: [
      'Add try-catch blocks around async operations',
      'Implement input sanitization',
      'Move API keys to environment variables'
    ],
    totalErrors: 15,
    totalWarnings: 28
  },
  detailedAnalysis: {
    eslint: {
      totalErrors: 15,
      totalWarnings: 28,
      fixableIssues: 12,
      results: [
        {
          filePath: '/src/components/Dashboard.tsx',
          errorCount: 3,
          warningCount: 7,
          messages: [
            {
              line: 42,
              column: 15,
              severity: 2,
              message: 'Missing return type annotation',
              ruleId: '@typescript-eslint/explicit-function-return-type'
            },
            {
              line: 58,
              column: 8,
              severity: 1,
              message: 'Prefer const assertions',
              ruleId: '@typescript-eslint/prefer-const'
            }
          ]
        }
      ]
    },
    duplicateCode: {
      percentage: 12.5,
      duplicates: [
        {
          format: 'javascript',
          lines: 45,
          tokens: 234,
          files: [
            '/src/utils/validation.ts',
            '/src/services/auth.ts'
          ]
        }
      ]
    },
    typescript: {
      errors: 8,
      warnings: 3,
      files: 23
    },
    complexity: {
      circularDependencies: [
        'src/services/api.ts -> src/utils/helpers.ts -> src/services/api.ts'
      ],
      averageComplexity: 4.2
    },
    technicalDebt: {
      hours: 24,
      cost: '$2,400'
    }
  },
  aiInsights: 'This repository shows good architectural patterns but requires attention to error handling and security practices. The codebase demonstrates modern React patterns but has some TypeScript configuration issues that should be addressed.',
  actionPlan: {
    immediate: [
      {
        action: 'Fix critical security vulnerability in user input handling',
        file: 'src/components/UserForm.tsx',
        line: 156,
        estimated_time: '2 hours',
        priority: 'CRITICAL'
      },
      {
        action: 'Add missing error boundaries for React components',
        file: 'src/App.tsx',
        estimated_time: '1 hour',
        priority: 'HIGH'
      }
    ],
    shortTerm: [
      {
        action: 'Reduce code duplication in validation utilities',
        estimated_time: '4 hours',
        priority: 'MEDIUM'
      },
      {
        action: 'Implement consistent TypeScript configuration',
        estimated_time: '2 hours',
        priority: 'MEDIUM'
      }
    ],
    longTerm: [
      {
        action: 'Implement comprehensive testing strategy',
        estimated_time: '2 days',
        priority: 'LOW'
      }
    ]
  }
}

const mockRepository = {
  id: 123,
  name: 'test-repo',
  full_name: 'testuser/test-repo',
  description: 'A test repository for analysis',
  language: 'TypeScript',
  stargazers_count: 42,
  forks_count: 7,
  private: false
}

describe('RepositoryAnalysis Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAnalyzeRepository.mockResolvedValue(mockAnalysisData)
    mockGetRecommendations.mockResolvedValue({
      aiRecommendations: {
        summary: 'Recommendations based on analysis...',
        categories: {
          codeQuality: {
            priority: 'high',
            recommendations: [
              {
                title: 'Improve Error Handling',
                description: 'Add comprehensive error handling',
                impact: 'high',
                effort: 'medium'
              }
            ]
          }
        }
      }
    })
  })

  it('renders repository information correctly', () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    expect(screen.getByText('test-repo')).toBeInTheDocument()
    expect(screen.getByText('A test repository for analysis')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
    expect(screen.getByText('42')).toBeInTheDocument() // stars
    expect(screen.getByText('7')).toBeInTheDocument() // forks
  })

  it('shows start analysis button initially', () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    expect(screen.getByRole('button', { name: /start analysis/i })).toBeInTheDocument()
  })

  it('shows loading state during analysis', async () => {
    // Make the analysis take some time
    mockAnalyzeRepository.mockImplementation(() => 
      new Promise(resolve => setTimeout(() => resolve(mockAnalysisData), 100))
    )

    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    expect(screen.getByText(/analyzing/i)).toBeInTheDocument()
    expect(screen.getByText(/this may take a few minutes/i)).toBeInTheDocument()
  })

  it('displays analysis results after completion', async () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument() // overall score
    })

    // Check that results are displayed
    expect(screen.getByText(/overall score/i)).toBeInTheDocument()
    expect(screen.getByText('15')).toBeInTheDocument() // total errors
    expect(screen.getByText('28')).toBeInTheDocument() // total warnings
  })

  it('displays critical issues', async () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText(/missing error handling in authentication/i)).toBeInTheDocument()
    })

    expect(screen.getByText(/potential xss vulnerability/i)).toBeInTheDocument()
    expect(screen.getByText(/hardcoded api keys detected/i)).toBeInTheDocument()
  })

  it('renders analysis tabs correctly', async () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument() // overall score
    })

    // Check that all tabs are present
    expect(screen.getByRole('tab', { name: /overview/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /code quality/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /security/i })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /recommendations/i })).toBeInTheDocument()
  })

  it('allows switching between tabs', async () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument()
    })

    // Click on Code Quality tab
    const codeQualityTab = screen.getByRole('tab', { name: /code quality/i })
    fireEvent.click(codeQualityTab)

    // Should show ESLint results
    expect(screen.getByText(/eslint analysis/i)).toBeInTheDocument()
    expect(screen.getByText('Dashboard.tsx')).toBeInTheDocument()
  })

  it('displays ESLint results in code quality tab', async () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument()
    })

    // Switch to Code Quality tab
    const codeQualityTab = screen.getByRole('tab', { name: /code quality/i })
    fireEvent.click(codeQualityTab)

    // Check ESLint data is displayed
    expect(screen.getByText('15')).toBeInTheDocument() // errors
    expect(screen.getByText('28')).toBeInTheDocument() // warnings
    expect(screen.getByText('12')).toBeInTheDocument() // fixable
  })

  it('displays duplicate code analysis', async () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument()
    })

    // Switch to Code Quality tab
    const codeQualityTab = screen.getByRole('tab', { name: /code quality/i })
    fireEvent.click(codeQualityTab)

    // Check duplicate code data
    expect(screen.getByText('12.5%')).toBeInTheDocument() // duplicate percentage
    expect(screen.getByText(/validation.ts/)).toBeInTheDocument()
    expect(screen.getByText(/auth.ts/)).toBeInTheDocument()
  })

  it('displays action plan in recommendations tab', async () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument()
    })

    // Switch to Recommendations tab
    const recommendationsTab = screen.getByRole('tab', { name: /recommendations/i })
    fireEvent.click(recommendationsTab)

    // Check action plan items
    expect(screen.getByText(/fix critical security vulnerability/i)).toBeInTheDocument()
    expect(screen.getByText(/add missing error boundaries/i)).toBeInTheDocument()
    expect(screen.getByText(/reduce code duplication/i)).toBeInTheDocument()
  })

  it('handles analysis errors gracefully', async () => {
    mockAnalyzeRepository.mockRejectedValue(new Error('Analysis failed'))

    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText(/analysis failed/i)).toBeInTheDocument()
    })

    // Should show retry button
    expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
  })

  it('allows retrying failed analysis', async () => {
    mockAnalyzeRepository
      .mockRejectedValueOnce(new Error('Analysis failed'))
      .mockResolvedValueOnce(mockAnalysisData)

    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText(/analysis failed/i)).toBeInTheDocument()
    })

    // Retry analysis
    const retryButton = screen.getByRole('button', { name: /retry/i })
    fireEvent.click(retryButton)

    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument() // should show results
    })
  })

  it('calls back navigation when back button is clicked', () => {
    const mockOnBack = vi.fn()

    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={mockOnBack}
      />
    )

    const backButton = screen.getByRole('button', { name: /back/i })
    fireEvent.click(backButton)

    expect(mockOnBack).toHaveBeenCalledTimes(1)
  })

  it('displays AI insights when available', async () => {
    render(
      <RepositoryAnalysis
        repository={mockRepository}
        onBack={() => {}}
      />
    )

    const startButton = screen.getByRole('button', { name: /start analysis/i })
    fireEvent.click(startButton)

    await waitFor(() => {
      expect(screen.getByText('85')).toBeInTheDocument()
    })

    // Check AI insights are displayed
    expect(screen.getByText(/good architectural patterns/i)).toBeInTheDocument()
    expect(screen.getByText(/requires attention to error handling/i)).toBeInTheDocument()
  })
})