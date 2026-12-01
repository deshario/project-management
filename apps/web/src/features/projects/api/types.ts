export interface UserRef {
  id: string
  email: string
  username: string
}

export interface Project {
  id: string
  name: string
  description: string
  members: string[]
  createdAt: string
  updatedAt: string
}

// GET /api/projects fills in the owner.
export interface ProjectListItem extends Project {
  owner: UserRef
}

export interface CreateProjectInput {
  name: string
  description: string
}

// Mirrors /api/projects.
export interface ProjectsApi {
  list(): Promise<{ projects: ProjectListItem[] }>
  create(input: CreateProjectInput): Promise<{ project: Project }>
}
