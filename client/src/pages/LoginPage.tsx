import { type FormEvent, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useAuth } from '../lib/auth'
import { hubForRole } from '../lib/hubConfig'

export default function LoginPage() {
  const { signIn, mockSignIn, supabaseConfigured, user, role, loading } =
    useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const nextParam = searchParams.get('next')
  const from =
    nextParam ||
    (location.state as { from?: string } | null)?.from ||
    '/'

  const path = location.pathname.replace(/\/+$/, '') || '/'
  const isDriverLogin = path === '/driver' || path.startsWith('/driver/')
  const isAdminLogin = path === '/admin' || path.startsWith('/admin/')
  const heading = isDriverLogin
    ? 'Driver sign in'
    : isAdminLogin
    ? 'Admin sign in'
    : 'Sign in'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!loading && user) {
    return <Navigate to={hubForRole(role, from)} replace />
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const signedRole = await signIn(email.trim(), password)
      navigate(hubForRole(signedRole, from), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[70vh] bg-brand-cream-light px-4 py-12">
        <form
          onSubmit={onSubmit}
          className="max-w-md mx-auto bg-brand-cream border border-brand-cream-dark rounded-2xl p-6 sm:p-8 shadow-sm space-y-4"
        >
          <h1 className="text-2xl font-bold text-brand-green text-center">
            {heading}
          </h1>
          {error && (
            <p className="text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <label className="block text-sm text-brand-green">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full min-h-12 rounded-lg border border-brand-cream-dark px-3"
            />
          </label>
          <label className="block text-sm text-brand-green">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full min-h-12 rounded-lg border border-brand-cream-dark px-3"
            />
          </label>
          <button
            type="submit"
            disabled={busy || !supabaseConfigured}
            className="w-full min-h-12 rounded-lg bg-brand-green text-brand-cream font-semibold disabled:opacity-50"
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="text-sm text-center">
            <Link
              to="/forgot-password"
              className="text-brand-green/80 underline font-medium"
            >
              Forgot password?
            </Link>
          </p>
          {!supabaseConfigured && import.meta.env.DEV && (
            <div className="space-y-2 border-t border-brand-cream-dark pt-4">
              <p className="text-xs text-brand-green/70 text-center">
                Supabase env not set — use demo sign-in for local testing.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(['client', 'driver', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={async () => {
                      const signedRole = await mockSignIn(r)
                      navigate(hubForRole(signedRole, from), { replace: true })
                    }}
                    className="text-xs min-h-11 rounded-lg border border-brand-gold text-brand-green hover:bg-brand-gold/10 capitalize"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!isDriverLogin && !isAdminLogin && (
          <p className="text-sm text-center text-brand-green/80">
            New here?{' '}
            <Link to="/signup" className="underline font-medium">
              Create an account
            </Link>
          </p>
          )}
        </form>
      </main>
      <Footer />
    </>
  )
}
