# Project Management

A lightweight, web-based project management tool.

## Tech stack

| Part     | Tech                                 |
| -------- | ------------------------------------ |
| Frontend | React 19, TypeScript, Vite           |
| Backend  | Node.js, Express 5, TypeScript (tsx) |
| Tooling  | pnpm workspaces, ESLint, Prettier    |

## Prerequisites

- **Node.js 22**: run `nvm use` in the project root to switch automatically
- **pnpm 10**: version is pinned in `package.json` (`packageManager`)

## Getting started

```bash
git clone https://github.com/deshario/project-management.git
cd project-management
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm dev
```

| App      | URL                   |
| -------- | --------------------- |
| Frontend | http://localhost:5173 |
| Backend  | http://localhost:3000 |

In dev, Vite proxies `/api/*` to the backend, so the frontend can call `fetch('/api/...')`.

## Scripts

Run these from the project root:

| Command             | Description                             |
| ------------------- | --------------------------------------- |
| `pnpm dev`          | Start frontend and backend together     |
| `pnpm dev:web`      | Start only the frontend                 |
| `pnpm dev:api`      | Start only the backend                  |
| `pnpm build`        | Build both apps                         |
| `pnpm format`       | Format all files with Prettier          |
| `pnpm format:check` | Check formatting without changing files |

## Project structure

```
project-management/
├── apps/
│   ├── web/              # React frontend (Vite)
│   └── api/              # Express backend
├── package.json          # Root scripts (runs both apps)
└── pnpm-workspace.yaml   # Workspace config
```

## Adding dependencies

```bash
pnpm --filter web add <package>    # frontend
pnpm --filter api add <package>    # backend
```
