import { request } from '@shared/api/request'
import type { TasksApi } from './types'

export const tasksApi: TasksApi = {
  listByProject: (projectId) => request(`/tasks/project/${projectId}`),
}
