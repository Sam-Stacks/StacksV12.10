// src/__tests__/App.test.tsx - Main App component tests
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from '../App'

// Mock the services
vi.mock('../services/githubService', () => ({
  getUser: vi.fn(),
  getRepos: vi.fn(),
}))

vi.mock('../services/api', () => ({
  analyzeRepository: vi.fn(),
  getRecommendations: vi.fn(),
}))

const mockGithubService = {
  getUser: vi.fn(),
  getRepos: vi.fn(),
}

const mockApiService = {
  analyzeRepository: vi.fn(),
  getRecommendations: vi.fn(),
}

// Mock data
const mockUser = {
  login: 'testuser',
  name: 'Test User',
  avatar_url: 'https://github.com/avatar.jpg',
  public_repos: 42,
  followers: 100,
  following: 50,
}

const mockRepos = [
  {
    id: 1,
    name: 'test-repo',
    full_name: 'testuser/test-repo',
    description: 'A test repository',
    language: 'TypeScript',
    stargazers_count: 15,
    forks_count: 3,
    private: false,
  },
  {
    id: 2,
    name: 'another-repo',
    full_name: 'testuser/another-repo',
    description: 'Another test repository',
    language: 'JavaScript',
    stargazers_count: 8,
    forks_count: 1,
    private: true,
  },
]

describe('App Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGithubService.getUser.mockResolvedValue(mockUser)
    mockGithubService.getRepos.mockResolvedValue(mockRepos)
  })

  it('renders landing page initially', () => {
    render(<App />)
    
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.getByText(/analyze github repositories/i)).toBeInTheDocument()
  })

  it('shows loading state during GitHub authentication', async () => {
    render(<App />)
    
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    fireEvent.change(usernameInput, { target: { value: 'testuser' } })
    fireEvent.click(analyzeButton)
    
    expect(screen.getByText(/authenticating/i)).toBeInTheDocument()
  })

  it('successfully authenticates and loads user data', async () => {
    render(<App />)
    
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    fireEvent.change(usernameInput, { target: { value: 'testuser' } })
    fireEvent.click(analyzeButton)
    
    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument()
    })
    
    expect(screen.getByText('42')).toBeInTheDocument() // public repos
    expect(screen.getByText('100')).toBeInTheDocument() // followers
    expect(mockGithubService.getUser).toHaveBeenCalledWith('testuser')
    expect(mockGithubService.getRepos).toHaveBeenCalledWith('testuser', 'public')
  })

  it('displays repository list after authentication', async () => {
    render(<App />)
    
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    fireEvent.change(usernameInput, { target: { value: 'testuser' } })
    fireEvent.click(analyzeButton)
    
    await waitFor(() => {
      expect(screen.getByText('test-repo')).toBeInTheDocument()
    })
    
    expect(screen.getByText('another-repo')).toBeInTheDocument()
    expect(screen.getByText('A test repository')).toBeInTheDocument()
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
    expect(screen.getByText('JavaScript')).toBeInTheDocument()
  })

  it('allows repository selection', async () => {
    render(<App />)
    
    // Authenticate first
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    fireEvent.change(usernameInput, { target: { value: 'testuser' } })
    fireEvent.click(analyzeButton)
    
    await waitFor(() => {
      expect(screen.getByText('test-repo')).toBeInTheDocument()
    })
    
    // Select a repository
    const repoCard = screen.getByText('test-repo').closest('div')
    const selectButton = repoCard?.querySelector('button')
    
    expect(selectButton).toBeInTheDocument()
    
    if (selectButton) {
      fireEvent.click(selectButton)
      
      await waitFor(() => {
        expect(screen.getByText(/analyzing/i)).toBeInTheDocument()
      })
    }
  })

  it('handles authentication errors gracefully', async () => {
    mockGithubService.getUser.mockRejectedValue(new Error('User not found'))
    
    render(<App />)
    
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    fireEvent.change(usernameInput, { target: { value: 'nonexistentuser' } })
    fireEvent.click(analyzeButton)
    
    await waitFor(() => {
      expect(screen.getByText(/error.*user not found/i)).toBeInTheDocument()
    })
  })

  it('shows different UI for authenticated vs unauthenticated state', async () => {
    render(<App />)
    
    // Initially should show landing page
    expect(screen.getByPlaceholderText(/github username/i)).toBeInTheDocument()
    
    // After authentication should show dashboard
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    fireEvent.change(usernameInput, { target: { value: 'testuser' } })
    fireEvent.click(analyzeButton)
    
    await waitFor(() => {
      expect(screen.queryByPlaceholderText(/github username/i)).not.toBeInTheDocument()
      expect(screen.getByText('Test User')).toBeInTheDocument()
    })
  })

  it('allows logout and returns to landing page', async () => {
    render(<App />)
    
    // Authenticate first
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    fireEvent.change(usernameInput, { target: { value: 'testuser' } })
    fireEvent.click(analyzeButton)
    
    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument()
    })
    
    // Find and click logout button
    const logoutButton = screen.getByRole('button', { name: /logout/i })
    fireEvent.click(logoutButton)
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/github username/i)).toBeInTheDocument()
      expect(screen.queryByText('Test User')).not.toBeInTheDocument()
    })
  })

  it('handles private repository access with token', async () => {
    render(<App />)
    
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const tokenInput = screen.getByPlaceholderText(/github token/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    fireEvent.change(usernameInput, { target: { value: 'testuser' } })
    fireEvent.change(tokenInput, { target: { value: 'ghp_test_token' } })
    fireEvent.click(analyzeButton)
    
    await waitFor(() => {
      expect(mockGithubService.getRepos).toHaveBeenCalledWith('testuser', 'all')
    })
  })

  it('validates GitHub username format', () => {
    render(<App />)
    
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    const analyzeButton = screen.getByRole('button', { name: /analyze repositories/i })
    
    // Test invalid username
    fireEvent.change(usernameInput, { target: { value: '' } })
    fireEvent.click(analyzeButton)
    
    expect(screen.getByText(/username is required/i)).toBeInTheDocument()
  })

  it('maintains state consistency during navigation', async () => {
    render(<App />)
    
    // Authenticate
    const usernameInput = screen.getByPlaceholderText(/github username/i)
    fireEvent.change(usernameInput, { target: { value: 'testuser' } })
    fireEvent.click(screen.getByRole('button', { name: /analyze repositories/i }))
    
    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument()
    })
    
    // Check that user state is maintained
    expect(screen.getByText('testuser')).toBeInTheDocument()
    expect(screen.getByText('42')).toBeInTheDocument() // public repos count
  })
})