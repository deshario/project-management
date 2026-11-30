import type { Request, Response } from 'express'
import type { CreateProjectInput, UpdateProjectInput } from './project.schema.js'
import * as projectService from './project.service.js'

export async function create(req: Request, res: Response) {
  const userId = (req as any).userId as string
  const project = await projectService.createProject(req.body as CreateProjectInput, userId)
  res.status(201).json({ project })
}

export async function list(req: Request, res: Response) {
  const userId = (req as any).userId as string
  const projects = await projectService.getProjectsByUser(userId)
  res.json({ projects })
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const project = await projectService.getProjectById(req.params.id)
  if (!project) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } })
    return
  }
  res.json({ project })
}

export async function update(req: Request<{ id: string }>, res: Response) {
  const project = await projectService.updateProject(req.params.id, req.body as UpdateProjectInput)
  if (!project) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } })
    return
  }
  res.json({ project })
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const project = await projectService.deleteProject(req.params.id)
  if (!project) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } })
    return
  }
  res.status(204).end()
}

export async function addMember(req: Request<{ id: string }>, res: Response) {
  const { userId } = req.body
  if (!userId) {
    res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'userId is required' } })
    return
  }
  const project = await projectService.addMember(req.params.id, userId)
  if (!project) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } })
    return
  }
  res.json({ project })
}

export async function removeMember(req: Request<{ id: string; userId: string }>, res: Response) {
  const project = await projectService.removeMember(req.params.id, req.params.userId)
  if (!project) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } })
    return
  }
  res.json({ project })
}
