import { createBrowserRouter, redirect } from 'react-router'
import { AppLayout } from '@app/layout/AppLayout'
import { AccountLayout } from '@features/auth/AccountLayout'
import { LoginPage } from '@features/auth/LoginPage'
import { PasswordPage } from '@features/auth/PasswordPage'
import { RegisterPage } from '@features/auth/RegisterPage'
import { GuestOnly, RequireAuth } from '@features/auth/RouteGuards'
import { ProjectSettingsPage } from '@features/projects/ProjectSettingsPage'
import { ProjectsPage } from '@features/projects/ProjectsPage'
import { BacklogPage } from '@features/tasks/backlog/BacklogPage'
import { BoardPage } from '@features/tasks/board/BoardPage'
import { EpicsPage } from '@features/tasks/epics/EpicsPage'
import { ProfilePage } from '@features/auth/ProfilePage'
import { SettingsPage } from '@features/settings/SettingsPage'
import { ErrorPage } from '@shared/components/ErrorPage'
import { NotFoundPage } from '@shared/components/NotFoundPage'

export const router = createBrowserRouter([
  {
    Component: GuestOnly,
    ErrorBoundary: ErrorPage,
    children: [
      { path: '/login', Component: LoginPage },
      { path: '/register', Component: RegisterPage },
    ],
  },
  {
    Component: RequireAuth,
    children: [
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
                  { path: 'epics', Component: EpicsPage },
                  { path: 'settings', Component: ProjectSettingsPage },
                ],
              },
              { path: 'settings', Component: SettingsPage },
              {
                path: 'profile',
                Component: AccountLayout,
                children: [
                  { index: true, Component: ProfilePage },
                  { path: 'password', Component: PasswordPage },
                ],
              },
              { path: '*', Component: NotFoundPage },
            ],
          },
        ],
      },
    ],
  },
])
