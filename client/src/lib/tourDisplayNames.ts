import { getDefaultExperience } from '../data/experienceDefaults'

/**
 * Public display name for a tour, matching the experience pages.
 * Display only: booking, pricing and payment keep using the catalog slug and name.
 */
export function tourDisplayName(
  slug: string | null | undefined,
  fallback: string | null | undefined
): string {
  const fromDefaults = slug ? getDefaultExperience(slug)?.display_name : undefined
  return fromDefaults || fallback || 'Private experience'
}
