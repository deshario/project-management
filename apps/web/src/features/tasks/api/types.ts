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
  priority: TaskPriority
  list: string | null
  rank: string
  completedAt: string | null
  assignee: UserRef | null
  project: string
  epic: NamedRef | null
  sprint: NamedRef | null
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface TaskList {
  id: string
  name: string
  rank: string
}

export interface CreateTaskInput {
  project: string
  title: string
  description: string
  priority: TaskPriority
  assignee?: string
  dueDate?: string
}

export interface TasksApi {
  listByProject(projectId: string): Promise<{ tasks: Task[] }>
  create(input: CreateTaskInput): Promise<{ task: unknown }>
  update(
    id: string,
    changes: {
      title: string
      description: string
      priority: TaskPriority
      assignee: string | null
      dueDate: string | null
    },
  ): Promise<{ task: Task }>
  remove(id: string): Promise<void>
  setCompleted(
    id: string,
    completed: boolean,
  ): Promise<{ task: { completedAt: string | null } }>
  move(
    id: string,
    placement: { list: string | null; rank?: string },
  ): Promise<{ task: unknown }>
  lists(projectId: string): Promise<{ lists: TaskList[] }>
  projectTeam(
    projectId: string,
  ): Promise<{ ownerId: string; members: UserRef[] }>
  createList(projectId: string, name: string): Promise<{ list: TaskList }>
  updateList(
    projectId: string,
    listId: string,
    changes: { name?: string; rank?: string },
  ): Promise<{ list: TaskList }>
  deleteList(projectId: string, listId: string): Promise<void>
}
