import type { Request, Response } from 'express'
import type { BodyRequest } from '../../types/http.js'
import type {
  AddMemberInput,
  CreateProjectInput,
  UpdateProjectInput,
} from './project.schema.js'
import { ProjectErrorCode } from './project.errors.js'
import * as projectService from './project.service.js'

export async function create(
  req: BodyRequest<CreateProjectInput>,
  res: Response,
) {
  const userId = req.userId ?? ''
  const project = await projectService.createProject(req.body, userId)
  res.status(201).json({ project })
}

export async function list(req: Request, res: Response) {
  const userId = req.userId ?? ''
  const projects = await projectService.getProjectsByUser(userId)
  res.json({ projects })
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const project = await projectService.getProjectForMember(
    req.params.id,
    req.userId ?? '',
  )
  if (!project) {
    res
      .status(404)
      .json({ error: { code: 'NOT_FOUND', message: 'Project not found' } })
    return
  }
  res.json({ project })
}

export async function update(
  req: BodyRequest<UpdateProjectInput, { id: string }>,
  res: Response,
) {
  const project = await projectService.updateProject(req.params.id, req.body)
  if (!project) {
    res
      .status(404)
      .json({ error: { code: 'NOT_FOUND', message: 'Project not found' } })
    return
  }
  res.json({ project })
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const project = await projectService.deleteProject(req.params.id)
  if (!project) {
    res
      .status(404)
      .json({ error: { code: 'NOT_FOUND', message: 'Project not found' } })
    return
  }
  res.status(204).end()
}

export async function addMember(
  req: BodyRequest<AddMemberInput, { id: string }>,
  res: Response,
) {
  const result = await projectService.addMemberByEmail(
    req.params.id,
    req.body.email,
  )
  if (result.ok) {
    res.json({ project: result.project })
  } else if (result.reason === 'USER_NOT_FOUND') {
    res.status(404).json({
      error: {
        code: ProjectErrorCode.USER_NOT_FOUND,
        message: 'No user with that email',
      },
    })
  } else {
    res.status(409).json({
      error: {
        code: ProjectErrorCode.ALREADY_MEMBER,
        message: 'That user is already a member',
      },
    })
  }
}

const removeMemberErrors = {
  NOT_FOUND: { status: 404, message: 'Project not found' },
  NOT_PROJECT_OWNER: {
    status: 403,
    message: 'Only the project owner can do this',
  },
  MEMBER_NOT_FOUND: {
    status: 404,
    message: "That user isn't a member of this project",
  },
  OWNER_CANNOT_BE_REMOVED: {
    status: 400,
    message: "The project owner can't be removed",
  },
} as const

export async function removeMember(
  req: Request<{ id: string; userId: string }>,
  res: Response,
) {
  const result = await projectService.removeMemberAs(
    req.userId ?? '',
    req.params.id,
    req.params.userId,
  )
  if (!result.ok) {
    const { status, message } = removeMemberErrors[result.reason]
    res.status(status).json({ error: { code: result.reason, message } })
  } else if (result.leftProject) {
    res.status(204).end()
  } else {
    res.json({ project: result.project })
  }
}
