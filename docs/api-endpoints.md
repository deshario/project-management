# REST API Endpoints

Base URL: `http://localhost:3000`

## Auth

| Method | Path               | Description         | Auth |
| ------ | ------------------ | ------------------- | ---- |
| POST   | /api/auth/register | Register a new user | No   |

### POST /api/auth/register

**Request body:**

```json
{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "Secret123"
}
```

**Validation rules:**

- email: valid email format
- username: 3 to 30 characters
- password: 8 to 72 characters, must contain at least one letter and one number

**Response (201):**

```json
{
  "user": {
    "id": "...",
    "email": "user@example.com",
    "username": "johndoe",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

**Error codes:** `EMAIL_TAKEN`, `USERNAME_TAKEN`

---

## Projects

| Method | Path                              | Description                    | Auth |
| ------ | --------------------------------- | ------------------------------ | ---- |
| POST   | /api/projects                     | Create a project               | Yes  |
| GET    | /api/projects                     | List projects for current user | Yes  |
| GET    | /api/projects/:id                 | Get project by ID              | Yes  |
| PATCH  | /api/projects/:id                 | Update project                 | Yes  |
| DELETE | /api/projects/:id                 | Delete project                 | Yes  |
| POST   | /api/projects/:id/members         | Add member to project          | Yes  |
| DELETE | /api/projects/:id/members/:userId | Remove member from project     | Yes  |

### POST /api/projects

**Request body:**

```json
{
  "name": "My Project",
  "description": "Optional description"
}
```

**Validation rules:**

- name: required, 1 to 100 characters
- description: optional, max 500 characters

### POST /api/projects/:id/members

**Request body:**

```json
{
  "userId": "<user_id>"
}
```

---

## Tasks

| Method | Path                          | Description           | Auth |
| ------ | ----------------------------- | --------------------- | ---- |
| POST   | /api/tasks                    | Create a task         | Yes  |
| GET    | /api/tasks/project/:projectId | List tasks by project | Yes  |
| GET    | /api/tasks/:id                | Get task by ID        | Yes  |
| PATCH  | /api/tasks/:id                | Update task           | Yes  |
| DELETE | /api/tasks/:id                | Delete task           | Yes  |

### POST /api/tasks

**Request body:**

```json
{
  "title": "Implement login page",
  "description": "Optional description",
  "status": "todo",
  "priority": "high",
  "assignee": "<user_id>",
  "project": "<project_id>",
  "epic": "<epic_id>",
  "sprint": "<sprint_id>",
  "dueDate": "2026-12-01T00:00:00.000Z"
}
```

**Validation rules:**

- title: required, 1 to 200 characters
- description: optional, max 2000 characters
- status: `todo` | `in_progress` | `in_review` | `done` (default: `todo`)
- priority: `low` | `medium` | `high` | `critical` (default: `medium`)
- project: required
- assignee, epic, sprint, dueDate: optional

---

## Comments

| Method | Path                       | Description           | Auth |
| ------ | -------------------------- | --------------------- | ---- |
| POST   | /api/comments              | Create a comment      | Yes  |
| GET    | /api/comments/task/:taskId | List comments by task | Yes  |
| PATCH  | /api/comments/:id          | Update comment        | Yes  |
| DELETE | /api/comments/:id          | Delete comment        | Yes  |

### POST /api/comments

**Request body:**

```json
{
  "body": "This looks good, shipping it!",
  "task": "<task_id>"
}
```

**Validation rules:**

- body: required, 1 to 2000 characters
- task: required

**Access:** only members of the task's project can list or add comments. Only the author can edit or delete a comment.

**Error codes:** `TASK_NOT_FOUND`, `COMMENT_NOT_FOUND`, `NOT_AUTHOR` (403)

---

## Epics

| Method | Path                          | Description           | Auth |
| ------ | ----------------------------- | --------------------- | ---- |
| POST   | /api/epics                    | Create an epic        | Yes  |
| GET    | /api/epics/project/:projectId | List epics by project | Yes  |
| GET    | /api/epics/:id                | Get epic by ID        | Yes  |
| PATCH  | /api/epics/:id                | Update epic           | Yes  |
| DELETE | /api/epics/:id                | Delete epic           | Yes  |

### POST /api/epics

**Request body:**

```json
{
  "name": "User Management",
  "description": "Optional description",
  "project": "<project_id>"
}
```

**Validation rules:**

- name: required, 1 to 100 characters
- description: optional, max 500 characters
- project: required

---

## Sprints

| Method | Path                            | Description             | Auth |
| ------ | ------------------------------- | ----------------------- | ---- |
| POST   | /api/sprints                    | Create a sprint         | Yes  |
| GET    | /api/sprints/project/:projectId | List sprints by project | Yes  |
| GET    | /api/sprints/:id                | Get sprint by ID        | Yes  |
| PATCH  | /api/sprints/:id                | Update sprint           | Yes  |
| DELETE | /api/sprints/:id                | Delete sprint           | Yes  |

### POST /api/sprints

**Request body:**

```json
{
  "name": "Sprint 1",
  "project": "<project_id>",
  "status": "planning",
  "startDate": "2026-12-01T00:00:00.000Z",
  "endDate": "2026-12-14T00:00:00.000Z"
}
```

**Validation rules:**

- name: required, 1 to 100 characters
- project: required
- status: `planning` | `active` | `completed` (default: `planning`)
- startDate, endDate: optional, ISO 8601 datetime

---

## Common Error Response

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}
```

## Validation Error Response (400)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Description of the first validation error"
  }
}
```
