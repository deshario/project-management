import { Alert, Button, Grid, PasswordInput, Stack } from '@mantine/core'
import { useForm } from '@mantine/form'
import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { ApiError } from '@shared/api/ApiError'
import { SectionHeader } from './SectionHeader'
import { useAuth } from '@shared/auth/useAuth'
import { validatePassword } from './validation'

interface Values {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export function PasswordPage() {
  const { changePassword } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [status, setStatus] = useState<
    { ok: true } | { ok: false; message: string } | null
  >(null)

  const form = useForm<Values>({
    mode: 'uncontrolled',
    initialValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    validate: {
      currentPassword: (v) => (v ? null : 'Current password is required'),
      newPassword: (v, values) =>
        validatePassword(v) ??
        (v === values.currentPassword
          ? 'New password must be different from the current one'
          : null),
      confirmPassword: (v, values) =>
        v === values.newPassword ? null : 'Passwords do not match',
    },
  })

  async function handleSubmit({ currentPassword, newPassword }: Values) {
    setSubmitting(true)
    setStatus(null)
    try {
      await changePassword({ currentPassword, newPassword })
      form.reset()
      setStatus({ ok: true })
    } catch (err) {
      if (err instanceof ApiError && err.code === 'INVALID_CURRENT_PASSWORD') {
        form.setFieldError('currentPassword', err.message)
      } else {
        setStatus({
          ok: false,
          message: err instanceof Error ? err.message : String(err),
        })
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
      {/* React 19 hoists this into <head>. */}
      <title>Password · Project Management</title>

      <SectionHeader title="Password" />

      <Stack gap="lg">
        {status?.ok && (
          <Alert color="green" icon={<CircleCheck size={16} />}>
            Password updated.
          </Alert>
        )}
        {status && !status.ok && <Alert color="red">{status.message}</Alert>}

        <Grid gap="lg">
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <PasswordInput
              label="Current password"
              autoComplete="current-password"
              key={form.key('currentPassword')}
              {...form.getInputProps('currentPassword')}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }} visibleFrom="sm" />
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <PasswordInput
              label="New password"
              description="At least 8 characters, with a letter and a number"
              inputWrapperOrder={['label', 'input', 'description', 'error']}
              autoComplete="new-password"
              key={form.key('newPassword')}
              {...form.getInputProps('newPassword')}
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, sm: 6 }}>
            <PasswordInput
              label="Confirm new password"
              autoComplete="new-password"
              key={form.key('confirmPassword')}
              {...form.getInputProps('confirmPassword')}
            />
          </Grid.Col>
        </Grid>

        <Button type="submit" loading={submitting} w="fit-content">
          Update password
        </Button>
      </Stack>
    </form>
  )
}
