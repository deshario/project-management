import { createBrowserRouter, redirect } from 'react-router'
import { AppLayout } from '@app/layout/AppLayout'
import { LoginPage } from '@features/auth/LoginPage'
import { RegisterPage } from '@features/auth/RegisterPage'
import { BacklogPage } from '@features/backlog/BacklogPage'
import { BoardPage } from '@features/board/BoardPage'
import { ProjectSettingsPage } from '@features/projects/ProjectSettingsPage'
import { ProjectsPage } from '@features/projects/ProjectsPage'
import { SettingsPage } from '@features/settings/SettingsPage'
import { ErrorPage } from '@shared/components/ErrorPage'
import { NotFoundPage } from '@shared/components/NotFoundPage'

export const router = createBrowserRouter([
  { path: '/login', Component: LoginPage, ErrorBoundary: ErrorPage },
  { path: '/register', Component: RegisterPage, ErrorBoundary: ErrorPage },
  {
    path: '/',
    Component: AppLayout,
    children: [
      {
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, loader: () => redirect('/projects') },
          { path: 'projects', Component: ProjectsPage },
          {
            path: 'projects/:projectId',
            children: [
              { path: 'board', Component: BoardPage },
              { path: 'backlog', Component: BacklogPage },
              { path: 'settings', Component: ProjectSettingsPage },
            ],
          },
          { path: 'settings', Component: SettingsPage },
          { path: '*', Component: NotFoundPage },
        ],
      },
    ],
  },
])
