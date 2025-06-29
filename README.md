# STACKS - GitHub Profile Intelligence

STACKS analyzes GitHub repositories and profiles to provide code quality metrics, security insights and AI generated recommendations. The project includes a React front‑end, an Express API server and a Supabase backend used to store cached repository data and analysis results.

## Features

- **Repository caching** – avoids redundant GitHub API calls for previously analyzed repositories.
- **Code quality analysis** – runs ESLint, JSCPD, TypeScript checks and dependency analysis with Madge.
- **Security scanning** – gathers vulnerability alerts, dependency graphs and code scanning results.
- **OpenAI integration** – generates executive summaries and recommendations using GPT models.
- **Supabase storage** – stores user profiles, repositories, analysis results and progress.
- **React dashboard** – UI to authenticate with GitHub, run analyses and view AI recommendations.

## Prerequisites

- [Node.js](https://nodejs.org/) **18** or later
- [npm](https://www.npmjs.com/)
- [Supabase CLI](https://supabase.com/docs/guides/cli) (for local database)

## Installation

1. Clone the repository and install dependencies:

   ```bash
   git clone <repo-url>
   cd StacksV12.10
   npm install
   ```
2. Start Supabase locally and apply migrations:

   ```bash
   supabase start
   supabase db reset  # loads migrations from `supabase/migrations`
   ```
3. Launch the development servers:

   ```bash
   npm run dev
   ```
   This runs the Vite front‑end on `http://localhost:5173` and the API server on `http://localhost:3001`.

## Environment variables

The Supabase configuration requires GitHub OAuth credentials. Set these before starting Supabase:

- `GITHUB_CLIENT_ID` – GitHub OAuth client ID
- `GITHUB_CLIENT_SECRET` – GitHub OAuth client secret

They correspond to the lines in `supabase/config.toml`:

```toml
[auth.external.github]
enabled = true
client_id = "env(GITHUB_CLIENT_ID)"
secret   = "env(GITHUB_CLIENT_SECRET)"
```

Copy `.env.example` to `.env` and replace the placeholder values with your own
GitHub OAuth credentials and OpenAI API key before running the project.

The Node server can also read a custom port via the `PORT` environment variable (defaults to `3001`).

## API usage examples

Run a repository analysis:

```bash
curl -X POST http://localhost:3001/api/analyze \ 
  -H 'Content-Type: application/json' \ 
  -d '{"repoFullName":"octocat/Hello-World"}'
```

Generate AI recommendations from a previous analysis result:

```bash
curl -X POST http://localhost:3001/api/recommendations \ 
  -H 'Content-Type: application/json' \ 
  -d '{"analysisData":{...},"repoName":"Hello-World"}'
```

## Development scripts

- `npm run dev` – start front‑end and backend concurrently
- `npm run dev:frontend` – run only the Vite development server
- `npm run dev:backend` – run only the API server with nodemon
- `npm run build` – build the front‑end for production
- `npm run lint` – run ESLint using security, accessibility and performance plugins
- `npm run server` – start the API server without the front‑end

---

Run `npm run lint` before committing changes to ensure consistent code quality.

With Supabase running and the dev servers started, visit `http://localhost:5173` to explore STACKS and analyze repositories.
