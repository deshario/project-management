export interface UserRef {
  id: string
  email: string
  username: string
}

export interface Project {
  id: string
  name: string
  description: string
  owner: string
  members: string[]
  createdAt: string
  updatedAt: string
}

export interface ProjectListItem extends Omit<Project, 'owner'> {
  owner: UserRef
}

export interface ProjectDetail extends Omit<Project, 'owner' | 'members'> {
  owner: UserRef
  members: UserRef[]
}

export interface CreateProjectInput {
  name: string
  description: string
}

export type UpdateProjectInput = Partial<CreateProjectInput>

export interface ProjectsApi {
  list(): Promise<{ projects: ProjectListItem[] }>
  get(id: string): Promise<{ project: ProjectDetail }>
  create(input: CreateProjectInput): Promise<{ project: Project }>
  update(id: string, input: UpdateProjectInput): Promise<{ project: Project }>
  remove(id: string): Promise<void>
  addMember(id: string, email: string): Promise<{ project: ProjectDetail }>
  removeMember(id: string, userId: string): Promise<{ project: ProjectDetail }>
  leave(id: string, userId: string): Promise<void>
}
