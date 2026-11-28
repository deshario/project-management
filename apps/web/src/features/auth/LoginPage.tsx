import {
  Alert,
  Anchor,
  Button,
  PasswordInput,
  Stack,
  TextInput,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { CircleCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { demoCredentials } from './api/authApi'
import type { LoginInput } from './api/types'
import { AuthLayout } from './AuthLayout'
import { useAuth } from './useAuth'
import { validateEmail } from './validation'

export interface LoginLocationState {
  email?: string
  registered?: boolean
  /** Page to return to after logging in (set by RequireAuth). */
  from?: string
}

export function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()
  const state = (location.state ?? {}) as LoginLocationState

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const form = useForm<LoginInput>({
    mode: 'uncontrolled',
    initialValues: state.email
      ? { email: state.email, password: '' }
      : { email: '', password: '', ...demoCredentials },
    validate: {
      email: validateEmail,
      password: (v) => (v ? null : 'Password is required'),
    },
  })

  async function handleSubmit(values: LoginInput) {
    setSubmitting(true)
    setFormError(null)
    try {
      // GuestOnly redirects to `from` (or /projects) once we're logged in.
      await login(values)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err))
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Log in"
      subtitle={
        <>
          Don't have an account?{' '}
          <Anchor component={Link} to="/register" size="sm">
            Sign up
          </Anchor>
        </>
      }
    >
      <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <Stack>
          {state.registered && !formError && (
            <Alert color="green" icon={<CircleCheck size={16} />}>
              Account created. Log in to continue.
            </Alert>
          )}
          {formError && <Alert color="red">{formError}</Alert>}
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            data-autofocus={!state.email || undefined}
            key={form.key('email')}
            {...form.getInputProps('email')}
          />
          <PasswordInput
            label="Password"
            autoComplete="current-password"
            data-autofocus={!!state.email || undefined}
            key={form.key('password')}
            {...form.getInputProps('password')}
          />
          <Button type="submit" loading={submitting} fullWidth>
            Log in
          </Button>
        </Stack>
      </form>
    </AuthLayout>
  )
}
