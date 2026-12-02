import { request } from '@shared/api/request'
import type { CommentsApi } from './types'

export const commentsApi: CommentsApi = {
  listByTask: (taskId) => request(`/comments/task/${taskId}`),
}
