import { request } from '@shared/api/request'
import type { TasksApi, UserRef } from './types'

export const tasksApi: TasksApi = {
  listByProject: (projectId) => request(`/tasks/project/${projectId}`),
  create: (input) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(input) }),
  updateStatus: (id, status) =>
    request(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  projectMembers: async (projectId) => {
    const { project } = await request<{ project: { members: UserRef[] } }>(
      `/projects/${projectId}`,
    )

    return project.members
  },
}
