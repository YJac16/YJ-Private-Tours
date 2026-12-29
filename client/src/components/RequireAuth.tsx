import { Navigate, useLocation } from 'react-router-dom'
import LoginPage from '../pages/LoginPage'
import { useAuth, type UserRole } from '../lib/auth'
import { hubForRole } from '../lib/hubConfig'
import { HubLoadingScreen } from './hub/HubLoadingScreen'

export function RequireAuth({
  roles,
  children,
}: {
  roles?: UserRole[]
  children: React.ReactNode
}) {
  const { loading, user, role, signOut } = useAuth()
  const location = useLocation()

  if (loading) {
    const loaderVariant =
      roles?.length === 1 && roles[0] === 'admin'
        ? 'admin'
        : roles?.includes('driver')
        ? 'driver'
        : 'client'
    return <HubLoadingScreen variant={loaderVariant} />
  }

  if (!user) {
    // Portal routes (/account, /driver, /admin) show the shared sign-in form in
    // place, so an installed portal app stays on its own URL and manifest.
    // After sign-in, LoginPage routes by role (admin -> /admin/pricing,
    // driver -> /driver, client -> /account).
    return <LoginPage />
  }

  if (!role) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 bg-brand-cream-light text-brand-green px-4">
        <p className="text-center max-w-md">
          Could not load your profile. Sign out and try again, or contact
          support if this continues.
        </p>
        <button
          type="button"
          onClick={() => signOut()}
          className="min-h-11 px-5 rounded-lg bg-brand-green text-brand-cream font-semibold"
        >
          Sign out
        </button>
      </div>
    )
  }

  if (roles && !roles.includes(role)) {
    const fallback = hubForRole(role)
    if (fallback === location.pathname) {
      return (
        <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 bg-brand-cream-light text-brand-green px-4">
          <p className="text-center">You do not have access to this page.</p>
          <button
            type="button"
            onClick={() => signOut()}
            className="min-h-11 px-5 rounded-lg bg-brand-green text-brand-cream font-semibold"
          >
            Sign out
          </button>
        </div>
      )
    }
    return <Navigate to={fallback} replace />
  }

  return <>{children}</>
}
