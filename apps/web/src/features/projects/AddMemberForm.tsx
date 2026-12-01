import { Alert, Button, Group, Stack, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { ApiError } from '@shared/api/ApiError'
import { projectsApi } from './api/projectsApi'
import type { UserRef } from './api/types'
import { validateMemberEmail } from './validation'

const FIELD_ERROR_CODES = ['USER_NOT_FOUND', 'ALREADY_MEMBER']

interface AddMemberFormProps {
  projectId: string
  onAdded: (members: UserRef[]) => void
}

export function AddMemberForm({ projectId, onAdded }: AddMemberFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm({
    mode: 'uncontrolled',
    initialValues: { email: '' },
    validate: { email: validateMemberEmail },
  })

  async function handleSubmit({ email }: { email: string }) {
    setSubmitting(true)
    setFormError(null)
    try {
      const { project } = await projectsApi.addMember(projectId, email.trim())
      form.reset()
      onAdded(project.members)
    } catch (err) {
      const isFieldError =
        err instanceof ApiError && FIELD_ERROR_CODES.includes(err.code)

      if (isFieldError) {
        form.setFieldError('email', err.message)
      } else {
        setFormError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
      <Stack gap="xs">
        {formError && <Alert color="red">{formError}</Alert>}
        <Group align="flex-start" gap="sm" wrap="nowrap">
          <TextInput
            placeholder="Email address"
            aria-label="Member email"
            data-autofocus
            type="email"
            flex={1}
            key={form.key('email')}
            {...form.getInputProps('email')}
          />
          <Button type="submit" loading={submitting}>
            Add
          </Button>
        </Group>
      </Stack>
    </form>
  )
}
