// src/__tests__/components/Dashboard.test.tsx - Dashboard component tests
import { render, screen, fireEvent, within } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Dashboard from '../../components/Dashboard'

// Mock data
const mockUser = {
  login: 'testuser',
  name: 'Test User',
  avatar_url: 'https://github.com/avatar.jpg',
  public_repos: 42,
  followers: 100,
  following: 50,
  bio: 'A test user for testing purposes',
  location: 'Test City',
  company: 'Test Company'
}

const mockRepositories = [
  {
    id: 1,
    name: 'awesome-project',
    full_name: 'testuser/awesome-project',
    description: 'An awesome TypeScript project',
    language: 'TypeScript',
    stargazers_count: 150,
    forks_count: 25,
    watchers_count: 45,
    open_issues_count: 3,
    private: false,
    fork: false,
    archived: false,
    updated_at: '2024-01-15T10:30:00Z',
    pushed_at: '2024-01-14T15:45:00Z',
    created_at: '2023-06-01T09:00:00Z'
  },
  {
    id: 2,
    name: 'react-dashboard',
    full_name: 'testuser/react-dashboard',
    description: 'A modern React dashboard application',
    language: 'JavaScript',
    stargazers_count: 89,
    forks_count: 12,
    watchers_count: 23,
    open_issues_count: 7,
    private: true,
    fork: false,
    archived: false,
    updated_at: '2024-01-10T14:20:00Z',
    pushed_at: '2024-01-09T11:30:00Z',
    created_at: '2023-08-15T16:45:00Z'
  },
  {
    id: 3,
    name: 'python-tools',
    full_name: 'testuser/python-tools',
    description: 'Collection of Python utility tools',
    language: 'Python',
    stargazers_count: 32,
    forks_count: 8,
    watchers_count: 15,
    open_issues_count: 2,
    private: false,
    fork: true,
    archived: false,
    updated_at: '2023-12-20T08:15:00Z',
    pushed_at: '2023-12-19T19:20:00Z',
    created_at: '2023-03-10T12:30:00Z'
  },
  {
    id: 4,
    name: 'old-project',
    full_name: 'testuser/old-project',
    description: 'An archived project',
    language: 'Java',
    stargazers_count: 5,
    forks_count: 1,
    watchers_count: 3,
    open_issues_count: 0,
    private: false,
    fork: false,
    archived: true,
    updated_at: '2022-06-15T10:00:00Z',
    pushed_at: '2022-06-15T10:00:00Z',
    created_at: '2022-01-01T00:00:00Z'
  }
]

describe('Dashboard Component', () => {
  const mockOnSelectRepository = vi.fn()
  const mockOnLogout = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('displays user information correctly', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    expect(screen.getByText('Test User')).toBeInTheDocument()
    expect(screen.getByText('testuser')).toBeInTheDocument()
    expect(screen.getByText('A test user for testing purposes')).toBeInTheDocument()
    expect(screen.getByText('Test City')).toBeInTheDocument()
    expect(screen.getByText('Test Company')).toBeInTheDocument()
  })

  it('displays user statistics correctly', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    expect(screen.getByText('42')).toBeInTheDocument() // public repos
    expect(screen.getByText('100')).toBeInTheDocument() // followers
    expect(screen.getByText('50')).toBeInTheDocument() // following
  })

  it('renders all repositories in the list', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    expect(screen.getByText('awesome-project')).toBeInTheDocument()
    expect(screen.getByText('react-dashboard')).toBeInTheDocument()
    expect(screen.getByText('python-tools')).toBeInTheDocument()
    expect(screen.getByText('old-project')).toBeInTheDocument()
  })

  it('displays repository metadata correctly', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    // Check for TypeScript language
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
    
    // Check for star counts
    expect(screen.getByText('150')).toBeInTheDocument() // awesome-project stars
    expect(screen.getByText('89')).toBeInTheDocument() // react-dashboard stars
    
    // Check for fork counts
    expect(screen.getByText('25')).toBeInTheDocument() // awesome-project forks
    expect(screen.getByText('12')).toBeInTheDocument() // react-dashboard forks
  })

  it('shows private repository indicators', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    // react-dashboard is private
    const privateBadges = screen.getAllByText(/private/i)
    expect(privateBadges).toHaveLength(1)
  })

  it('shows fork indicators', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    // python-tools is a fork
    const forkBadges = screen.getAllByText(/fork/i)
    expect(forkBadges).toHaveLength(1)
  })

  it('shows archived repository indicators', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    // old-project is archived
    const archivedBadges = screen.getAllByText(/archived/i)
    expect(archivedBadges).toHaveLength(1)
  })

  it('allows filtering repositories by language', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    // Check if language filter exists
    const languageFilter = screen.getByLabelText(/filter by language/i)
    expect(languageFilter).toBeInTheDocument()

    // Filter by TypeScript
    fireEvent.change(languageFilter, { target: { value: 'TypeScript' } })

    // Should only show TypeScript repositories
    expect(screen.getByText('awesome-project')).toBeInTheDocument()
    expect(screen.queryByText('react-dashboard')).not.toBeInTheDocument()
    expect(screen.queryByText('python-tools')).not.toBeInTheDocument()
  })

  it('allows searching repositories by name', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    const searchInput = screen.getByPlaceholderText(/search repositories/i)
    expect(searchInput).toBeInTheDocument()

    // Search for "react"
    fireEvent.change(searchInput, { target: { value: 'react' } })

    // Should only show react-dashboard
    expect(screen.getByText('react-dashboard')).toBeInTheDocument()
    expect(screen.queryByText('awesome-project')).not.toBeInTheDocument()
    expect(screen.queryByText('python-tools')).not.toBeInTheDocument()
  })

  it('allows sorting repositories', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    const sortSelect = screen.getByLabelText(/sort by/i)
    expect(sortSelect).toBeInTheDocument()

    // Sort by stars (descending)
    fireEvent.change(sortSelect, { target: { value: 'stars' } })

    // Check order - awesome-project (150 stars) should be first
    const repoItems = screen.getAllByTestId('repository-item')
    expect(within(repoItems[0]).getByText('awesome-project')).toBeInTheDocument()
  })

  it('calls onSelectRepository when analyze button is clicked', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    // Find analyze button for awesome-project
    const awesomeProjectCard = screen.getByText('awesome-project').closest('[data-testid="repository-item"]')
    const analyzeButton = within(awesomeProjectCard!).getByRole('button', { name: /analyze/i })
    
    fireEvent.click(analyzeButton)

    expect(mockOnSelectRepository).toHaveBeenCalledWith(mockRepositories[0])
  })

  it('disables analyze button for archived repositories', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    // Find the archived repository (old-project)
    const archivedProjectCard = screen.getByText('old-project').closest('[data-testid="repository-item"]')
    const analyzeButton = within(archivedProjectCard!).getByRole('button', { name: /analyze/i })
    
    expect(analyzeButton).toBeDisabled()
  })

  it('calls onLogout when logout button is clicked', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    const logoutButton = screen.getByRole('button', { name: /logout/i })
    fireEvent.click(logoutButton)

    expect(mockOnLogout).toHaveBeenCalledTimes(1)
  })

  it('displays repository count', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    expect(screen.getByText(/4 repositories/i)).toBeInTheDocument()
  })

  it('handles empty repository list', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={[]}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    expect(screen.getByText(/no repositories found/i)).toBeInTheDocument()
  })

  it('displays last updated information', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    // Should show relative time for recent updates
    expect(screen.getByText(/updated/i)).toBeInTheDocument()
  })

  it('shows repository descriptions', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    expect(screen.getByText('An awesome TypeScript project')).toBeInTheDocument()
    expect(screen.getByText('A modern React dashboard application')).toBeInTheDocument()
    expect(screen.getByText('Collection of Python utility tools')).toBeInTheDocument()
  })

  it('handles repositories without descriptions', () => {
    const reposWithoutDesc = [
      { ...mockRepositories[0], description: null },
      { ...mockRepositories[1], description: '' }
    ]

    render(
      <Dashboard
        user={mockUser}
        repositories={reposWithoutDesc}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    expect(screen.getByText(/no description available/i)).toBeInTheDocument()
  })

  it('displays user avatar', () => {
    render(
      <Dashboard
        user={mockUser}
        repositories={mockRepositories}
        onSelectRepository={mockOnSelectRepository}
        onLogout={mockOnLogout}
      />
    )

    const avatar = screen.getByRole('img', { name: /test user/i })
    expect(avatar).toBeInTheDocument()
    expect(avatar).toHaveAttribute('src', 'https://github.com/avatar.jpg')
  })
})