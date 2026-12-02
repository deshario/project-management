import type { UserRef } from '../api/types'

export interface Comment {
  id: string
  body: string
  author: UserRef
  task: string
  createdAt: string
  updatedAt: string
}

export interface CommentsApi {
  listByTask(taskId: string): Promise<{ comments: Comment[] }>
  create(taskId: string, body: string): Promise<{ comment: Comment }>
  update(id: string, body: string): Promise<{ comment: Comment }>
  remove(id: string): Promise<void>
}
