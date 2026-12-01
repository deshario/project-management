import { request } from '@shared/api/request'
import type { TasksApi, UserRef } from './types'

export const tasksApi: TasksApi = {
  listByProject: (projectId) => request(`/projects/${projectId}/tasks`),
  create: (input) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(input) }),
  moveToList: (id, list) =>
    request(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ list }),
    }),
  lists: (projectId) => request(`/projects/${projectId}/lists`),
  projectMembers: async (projectId) => {
    const { project } = await request<{ project: { members: UserRef[] } }>(
      `/projects/${projectId}`,
    )

    return project.members
  },
}
