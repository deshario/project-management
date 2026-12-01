import { useAuth } from '@features/auth/useAuth'
import { ProjectSettingsPage } from '@features/projects/ProjectSettingsPage'

export function ProjectSettingsRoute() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return <ProjectSettingsPage currentUserId={user.id} />
}
