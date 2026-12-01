import { request } from '@shared/api/request'
import type { ProjectsApi } from './types'

export const projectsApi: ProjectsApi = {
  list: () => request('/projects'),
  get: (id) => request(`/projects/${id}`),
  create: (input) =>
    request('/projects', { method: 'POST', body: JSON.stringify(input) }),
  update: (id, input) =>
    request(`/projects/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),
  remove: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  addMember: (id, email) =>
    request(`/projects/${id}/members`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  removeMember: (id, userId) =>
    request(`/projects/${id}/members/${userId}`, { method: 'DELETE' }),
  leave: (id, userId) =>
    request(`/projects/${id}/members/${userId}`, { method: 'DELETE' }),
}
