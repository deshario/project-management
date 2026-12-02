import { request } from '@shared/api/request'
import type { TasksApi, UserRef } from './types'

export const tasksApi: TasksApi = {
  listByProject: (projectId) => request(`/projects/${projectId}/tasks`),
  create: (input) =>
    request('/tasks', { method: 'POST', body: JSON.stringify(input) }),
  update: (id, changes) =>
    request(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  lists: (projectId) => request(`/projects/${projectId}/lists`),
  sprints: (projectId) => request(`/projects/${projectId}/sprints`),
  epics: (projectId) => request(`/projects/${projectId}/epics`),
  createEpic: (projectId, name) =>
    request(`/projects/${projectId}/epics`, {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  updateEpic: (projectId, epicId, name) =>
    request(`/projects/${projectId}/epics/${epicId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    }),
  deleteEpic: (projectId, epicId) =>
    request(`/projects/${projectId}/epics/${epicId}`, { method: 'DELETE' }),
  createSprint: (projectId, input) =>
    request(`/projects/${projectId}/sprints`, {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  updateSprint: (projectId, sprintId, changes) =>
    request(`/projects/${projectId}/sprints/${sprintId}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    }),
  deleteSprint: (projectId, sprintId) =>
    request(`/projects/${projectId}/sprints/${sprintId}`, { method: 'DELETE' }),
  startSprint: (projectId, sprintId) =>
    request(`/projects/${projectId}/sprints/${sprintId}/start`, {
      method: 'POST',
    }),
  completeSprint: (projectId, sprintId) =>
    request(`/projects/${projectId}/sprints/${sprintId}/complete`, {
      method: 'POST',
    }),
  projectTeam: async (projectId) => {
    const { project } = await request<{
      project: { owner: UserRef; members: UserRef[] }
    }>(`/projects/${projectId}`)

    return { ownerId: project.owner.id, members: project.members }
  },
  createList: (projectId, name) =>
    request(`/projects/${projectId}/lists`, {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),
  updateList: (projectId, listId, changes) =>
    request(`/projects/${projectId}/lists/${listId}`, {
      method: 'PATCH',
      body: JSON.stringify(changes),
    }),
  deleteList: (projectId, listId) =>
    request(`/projects/${projectId}/lists/${listId}`, { method: 'DELETE' }),
}
