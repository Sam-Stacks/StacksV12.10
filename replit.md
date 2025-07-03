# Repository Architecture Guide

## Overview

This is a full-stack web application built with React and Express.js that provides GitHub repository analysis with AI-powered recommendations. The application allows users to authenticate with GitHub, browse their repositories, and receive detailed code quality analysis and improvement suggestions.

## System Architecture

The application follows a monorepo structure with clear separation between client and server code:

- **Frontend**: React-based SPA with TypeScript, using Vite as the build tool
- **Backend**: Express.js server with TypeScript support
- **Database**: PostgreSQL with Drizzle ORM (using Neon serverless)
- **Styling**: Tailwind CSS with shadcn/ui components
- **Authentication**: GitHub OAuth integration

## Key Components

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite with hot module replacement
- **Styling**: Tailwind CSS with custom design system
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Animations**: Framer Motion for smooth transitions
- **State Management**: React hooks with local state management
- **API Layer**: Custom GitHub service with REST API integration

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL via Neon serverless connection
- **ORM**: Drizzle ORM with schema-first approach
- **Authentication**: Session-based with connect-pg-simple
- **API Design**: RESTful endpoints under `/api` prefix
- **Development**: Hot reload with tsx for TypeScript execution

### Database Schema
- **Users Table**: Basic user authentication and profile data
- **Schema Location**: `shared/schema.ts` for type safety across client/server
- **Migrations**: Drizzle Kit for database schema management

## Data Flow

1. **User Authentication**: GitHub OAuth or Personal Access Token
2. **Repository Fetching**: GitHub API integration for user repositories
3. **Code Analysis**: Multiple analysis services including AI-powered recommendations
4. **Caching**: In-memory repository cache to reduce API calls
5. **Real-time Updates**: Live analysis results with loading states

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL connection
- **drizzle-orm**: Type-safe database operations
- **@tanstack/react-query**: Server state management (included but not actively used)
- **framer-motion**: Animation library for UI transitions

### GitHub Integration
- **GitHub REST API**: Repository data, user information, security alerts
- **OAuth Flow**: Authentication via GitHub OAuth apps
- **Personal Access Tokens**: Alternative authentication method

### AI Services
- **Code Quality Analysis**: Custom analysis engine for code quality metrics
- **AI Recommendations**: Integration points for AI-powered suggestions
- **Security Analysis**: GitHub security advisory integration

## Deployment Strategy

### Development
- **Hot Reload**: Vite dev server with Express.js backend
- **Environment**: NODE_ENV=development with tsx for TypeScript execution
- **Database**: Neon serverless PostgreSQL with connection pooling

### Production Build
- **Frontend**: Vite production build to `dist/public`
- **Backend**: esbuild bundling of Express server to `dist/`
- **Static Assets**: Express serves built frontend assets
- **Database**: Production Neon database with environment-based configuration

### Environment Configuration
- **DATABASE_URL**: Required environment variable for PostgreSQL connection
- **VITE_OPENAI_API_KEY**: OpenAI API key for deep AI insights and code analysis (format: sk-proj-your_key_here)
- **OPENAI_API_KEY**: Server-side OpenAI API key for backend AI recommendations
- **GitHub Tokens**: Managed client-side for API access
- **Build Scripts**: Separate dev/build/start commands for different environments

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

- **July 02, 2025**: Successfully migrated from Bolt to Replit environment
  - Migrated database from Supabase to Neon PostgreSQL with Drizzle ORM
  - Set up comprehensive server-side API routes for GitHub repository analysis
  - Added OpenAI API key configuration for AI-powered code analysis features
  - Fixed client-server communication by updating API endpoints from localhost:3001 to relative paths
  - Created database storage layer with proper TypeScript types and error handling
  - Removed legacy Supabase configurations and code
  - Added GitHub token validation to prevent encoding issues

- **July 02, 2025**: Implemented real AI analysis functionality
  - Created GitHub service to fetch repository files with proper rate limiting
  - Built comprehensive code analysis service detecting security issues, code smells, and complexity
  - Integrated OpenAI API for generating personalized AI recommendations
  - Replaced mock data with real-time analysis of actual repository code
  - Added intelligent metrics calculation and technical debt estimation
  - Configured VITE_OPENAI_API_KEY environment variable for deep AI insights tab
  - Updated to use gpt-4o model (latest OpenAI model released May 13, 2024)
  - Added developer meditation loading screens with rotating messages
  - Implemented 'Breathe with Code' mindfulness feature for long processing times

- **July 03, 2025**: Implemented Security page with real security analysis
  - Created SecurityTab component with comprehensive vulnerability display
  - Added security score calculation and grading system (A-F)
  - Integrated dependency vulnerability alerts and code scanning results
  - Added security recommendations and dependency overview
  - Updated server API to include security data in analysis response
  - Designed interactive UI with severity-based color coding

## AI Analysis Features

### Deep AI Insights
The application includes a comprehensive Deep AI Analysis tab that provides:
- **Architecture Analysis**: Evaluates code structure, patterns, and design decisions
- **Performance Insights**: Identifies bottlenecks and optimization opportunities
- **Security Assessment**: Detects vulnerabilities and security best practices
- **Market Analysis**: Compares with similar repositories and identifies opportunities
- **Tech Stack Recommendations**: Suggests modern tools and frameworks
- **Innovation Scoring**: Rates technical innovation and market viability

To enable deep AI insights:
1. Set the `VITE_OPENAI_API_KEY` environment variable
2. Format: `VITE_OPENAI_API_KEY=sk-proj-your_key_here`
3. The Deep AI Analysis tab will automatically activate when the key is configured

### Breathe with Code Feature
A mindfulness feature designed to help developers practice breathing exercises during long processing times:
- **4-7-8 Breathing Pattern**: Scientifically-backed breathing technique for relaxation
- **Interactive Visualization**: Animated breathing circle with visual guides
- **Developer Zen Messages**: Humorous and calming messages related to coding
- **Automatic Integration**: Available during AI analysis and recommendation generation
- **Skip Option**: Users can skip the exercise if they prefer to wait normally

The feature helps developers:
- Reduce stress during wait times
- Practice mindfulness while coding
- Turn waiting into a productive wellness moment
- Stay calm during long analysis processes

## Changelog

Changelog:
- July 02, 2025. Configured VITE_OPENAI_API_KEY for deep AI insights
- July 02, 2025. Migration completed from Bolt to Replit
- July 02, 2025. Initial setup