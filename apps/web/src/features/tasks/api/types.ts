export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done'

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'

export interface UserRef {
  id: string
  email: string
  username: string
}

export interface NamedRef {
  id: string
  name: string
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assignee: UserRef | null
  project: string
  epic: NamedRef | null
  sprint: NamedRef | null
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface TasksApi {
  listByProject(projectId: string): Promise<{ tasks: Task[] }>
}
