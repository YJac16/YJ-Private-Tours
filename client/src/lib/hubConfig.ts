import type { UserRole } from './auth'

/**
 * Swappable host and app-name constants for KhayrCape hubs.
 * No DNS or subdomain changes are active yet — these are display/config constants only.
 */
export const KHAYRCAPE_HUB_HOSTS = {
  public: 'khayrcapeexperiences.com',
  portal: 'portal.khayrcapeexperiences.com',
  admin: 'admin.khayrcapeexperiences.com',
} as const

/** Placeholder phone app names (not yet finalized by founder — keep swappable). */
export const KHAYRCAPE_APP_NAMES = {
  client: 'KhayrCape Clients',
  driver: 'KhayrCape Drivers',
  admin: 'KhayrCape Admin',
} as const

export const KHAYRCAPE_BRAND_MARK_SRC = '/kc-mark-green.svg'

/**
 * Shared role router for the unified KhayrCape login.
 * - admin  -> /admin/pricing (opens on Today home)
 * - driver -> /driver (shared client portal login, role-routed to Driver hub)
 * - client -> /account (or safe requested path if non-admin and non-driver)
 */
export function hubForRole(role: UserRole | null, from?: string): string {
  if (role === 'admin') {
    if (from && from.startsWith('/admin')) return from
    return '/admin/pricing'
  }
  if (role === 'driver') {
    return '/driver'
  }
  if (
    from &&
    from.startsWith('/') &&
    !from.startsWith('/login') &&
    !from.startsWith('/signup') &&
    !from.startsWith('/driver') &&
    !from.startsWith('/admin') &&
    from !== '/'
  ) {
    return from
  }
  return '/account'
}
