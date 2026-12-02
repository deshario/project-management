import { request } from '@shared/api/request'
import type { CommentsApi } from './types'

export const commentsApi: CommentsApi = {
  listByTask: (taskId) => request(`/comments/task/${taskId}`),
  create: (taskId, body) =>
    request('/comments', {
      method: 'POST',
      body: JSON.stringify({ task: taskId, body }),
    }),
  update: (id, body) =>
    request(`/comments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ body }),
    }),
  remove: (id) => request(`/comments/${id}`, { method: 'DELETE' }),
}
