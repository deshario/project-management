import { request } from '@shared/api/request'
import type { ProjectsApi } from './types'

export const projectsApi: ProjectsApi = {
  list: () => request('/projects'),
  create: (input) =>
    request('/projects', { method: 'POST', body: JSON.stringify(input) }),
}
