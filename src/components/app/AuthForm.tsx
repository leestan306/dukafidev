import { useState } from 'react'
import { auth, RegistryError } from '@/lib/registry'
import { Button, ErrorNote, Field, inputClass } from './ui'

/**
 * Sign up / sign in. One component for both, because they differ only in which
 * endpoint they call and what the button says — two files would be two places
 * for the redirect and the error handling to drift apart.
 */
export function AuthForm({ mode }: { mode: 'signup' | 'login' }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<unknown>(null)

  const signingUp = mode === 'signup'

  async function onSubmit(event: { preventDefault: () => void }) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await (signingUp ? auth.signup(email, password) : auth.login(email, password))
      // A full navigation, not a client-side route change: the session arrived
      // as a cookie, and letting the browser reload means the dashboard reads
      // it the same way every other visit does.
      window.location.href = '/account'
    } catch (caught) {
      // The one error worth translating: "this email is taken" on the signup
      // form means the person already has an account, and the useful reply is
      // a link to sign in — not the API's phrasing.
      if (caught instanceof RegistryError && caught.code === 'email_taken') {
        setError(new Error('That email already has an account — sign in instead.'))
      } else {
        setError(caught)
      }
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <ErrorNote error={error} />

      <Field label="Email">
        <input
          type="email"
          required
          autoComplete="email"
          className={inputClass}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@yourdomain.com"
        />
      </Field>

      <Field
        label="Password"
        hint={signingUp ? 'At least 10 characters. There is no password reset yet — keep it somewhere safe.' : undefined}
      >
        <input
          type="password"
          required
          minLength={signingUp ? 10 : undefined}
          autoComplete={signingUp ? 'new-password' : 'current-password'}
          className={inputClass}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </Field>

      <Button type="submit" pending={pending} className="w-full">
        {signingUp ? 'Create account' : 'Sign in'}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {signingUp ? 'Already have an account? ' : 'No account yet? '}
        <a
          href={signingUp ? '/account/login' : '/account/signup'}
          className="text-brand-ink underline underline-offset-4"
        >
          {signingUp ? 'Sign in' : 'Create one'}
        </a>
      </p>
    </form>
  )
}
