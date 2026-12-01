import {
  Alert,
  Button,
  Group,
  Modal,
  Stack,
  TextInput,
  Textarea,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { projectsApi } from './api/projectsApi'
import type { CreateProjectInput, Project } from './api/types'
import { validateProjectDescription, validateProjectName } from './validation'

interface CreateProjectModalProps {
  opened: boolean
  onClose: () => void
  onCreated: (project: Project) => void
}

export function CreateProjectModal({
  opened,
  onClose,
  onCreated,
}: CreateProjectModalProps) {
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<CreateProjectInput>({
    mode: 'uncontrolled',
    initialValues: { name: '', description: '' },
    validate: {
      name: validateProjectName,
      description: validateProjectDescription,
    },
  })

  function handleClose() {
    if (submitting) {
      return
    }
    form.reset()
    setFormError(null)
    onClose()
  }

  async function handleSubmit(values: CreateProjectInput) {
    setSubmitting(true)
    setFormError(null)
    try {
      const { project } = await projectsApi.create(values)
      form.reset()
      onCreated(project)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal opened={opened} onClose={handleClose} title="New project">
      <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <Stack>
          {formError && <Alert color="red">{formError}</Alert>}
          <TextInput
            label="Name"
            withAsterisk
            data-autofocus
            maxLength={100}
            key={form.key('name')}
            {...form.getInputProps('name')}
          />
          <Textarea
            label="Description"
            autosize
            minRows={3}
            maxLength={500}
            key={form.key('description')}
            {...form.getInputProps('description')}
          />
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create project
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}
