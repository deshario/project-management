import {
  Alert,
  Anchor,
  Button,
  PasswordInput,
  Stack,
  TextInput,
} from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError } from '@shared/api/ApiError'
import { authApi } from './api/authApi'
import type { RegisterInput } from './api/types'
import { AuthLayout } from './AuthLayout'
import type { LoginLocationState } from './LoginPage'
import { validateEmail, validatePassword, validateUsername } from './validation'

const FIELD_BY_ERROR: Record<string, keyof RegisterInput> = {
  EMAIL_TAKEN: 'email',
  USERNAME_TAKEN: 'username',
}

export function RegisterPage() {
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const navigate = useNavigate()

  const form = useForm<RegisterInput>({
    mode: 'uncontrolled',
    initialValues: { email: '', username: '', password: '' },
    validate: {
      email: validateEmail,
      username: validateUsername,
      password: validatePassword,
    },
  })

  async function handleSubmit(values: RegisterInput) {
    setSubmitting(true)
    setFormError(null)
    try {
      const { user } = await authApi.register(values)
      // The API doesn't log in on register, so send them to log in.
      navigate('/login', {
        state: {
          email: user.email,
          registered: true,
        } satisfies LoginLocationState,
      })
    } catch (err) {
      const field = err instanceof ApiError && FIELD_BY_ERROR[err.code]
      if (field) {
        form.setFieldError(field, err.message)
      } else {
        setFormError(err instanceof Error ? err.message : String(err))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create an account"
      subtitle={
        <>
          Already have an account?{' '}
          <Anchor component={Link} to="/login" size="sm">
            Log in
          </Anchor>
        </>
      }
    >
      <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <Stack>
          {formError && <Alert color="red">{formError}</Alert>}
          <TextInput
            label="Email"
            type="email"
            autoComplete="email"
            key={form.key('email')}
            {...form.getInputProps('email')}
          />
          <TextInput
            label="Username"
            autoComplete="username"
            key={form.key('username')}
            {...form.getInputProps('username')}
          />
          <PasswordInput
            label="Password"
            description="At least 8 characters, with a letter and a number"
            autoComplete="new-password"
            key={form.key('password')}
            {...form.getInputProps('password')}
          />
          <Button type="submit" loading={submitting} fullWidth>
            Create account
          </Button>
        </Stack>
      </form>
    </AuthLayout>
  )
}
