export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'

export interface UserRef {
  id: string
  username: string
}

export interface Task {
  id: string
  title: string
  description: string
  priority: TaskPriority
  list: string | null
  sprint: string | null
  rank: string
  completedAt: string | null
  assignee: UserRef | null
  epic: Epic | null
  dueDate: string | null
}

export interface Epic {
  id: string
  name: string
}

export interface ProjectEpic extends Epic {
  description: string
}

export type EpicInput = Pick<ProjectEpic, 'name' | 'description'>

export interface TaskList {
  id: string
  name: string
  rank: string
}

export type SprintStatus = 'planning' | 'active' | 'completed'

export interface Sprint {
  id: string
  name: string
  status: SprintStatus
  startDate: string | null
  endDate: string | null
}

export interface SprintInput {
  name: string
  startDate: string | null
  endDate: string | null
}

export interface CreateTaskInput {
  project: string
  title: string
  description: string
  priority: TaskPriority
  assignee?: string
  epic?: string
  dueDate?: string
  list?: string
  sprint?: string
}

export type TaskChanges = Partial<{
  title: string
  description: string
  priority: TaskPriority
  assignee: string | null
  epic: string | null
  dueDate: string | null
  list: string | null
  sprint: string | null
  rank: string
  completed: boolean
}>

export interface TasksApi {
  listByProject(projectId: string): Promise<{ tasks: Task[] }>
  create(input: CreateTaskInput): Promise<{ task: unknown }>
  update(id: string, changes: TaskChanges): Promise<{ task: Task }>
  remove(id: string): Promise<void>
  lists(projectId: string): Promise<{ lists: TaskList[] }>
  sprints(projectId: string): Promise<{ sprints: Sprint[] }>
  epics(projectId: string): Promise<{ epics: ProjectEpic[] }>
  createEpic(
    projectId: string,
    input: EpicInput,
  ): Promise<{ epic: ProjectEpic }>
  updateEpic(
    projectId: string,
    epicId: string,
    input: EpicInput,
  ): Promise<{ epic: ProjectEpic }>
  deleteEpic(projectId: string, epicId: string): Promise<void>
  createSprint(
    projectId: string,
    input: SprintInput,
  ): Promise<{ sprint: Sprint }>
  updateSprint(
    projectId: string,
    sprintId: string,
    changes: Partial<SprintInput>,
  ): Promise<{ sprint: Sprint }>
  deleteSprint(projectId: string, sprintId: string): Promise<void>
  startSprint(projectId: string, sprintId: string): Promise<{ sprint: Sprint }>
  completeSprint(
    projectId: string,
    sprintId: string,
  ): Promise<{ sprint: Sprint }>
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
