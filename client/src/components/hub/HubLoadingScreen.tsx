import { KHAYRCAPE_BRAND_MARK_SRC } from '../../lib/hubConfig'
import './hubMotion.css'

export type HubLoadingVariant = 'client' | 'driver' | 'admin'

/**
 * Clean LoadingScreen slot for the upcoming GoOps-style branded loader.
 * Currently renders a reduced-motion-safe skeleton placeholder without wiring in an unapproved loader.
 */
export function HubLoadingScreen({
  variant = 'client',
  label = 'Loading…',
  compact = false,
}: {
  variant?: HubLoadingVariant
  label?: string
  compact?: boolean
}) {
  return (
    <div
      data-hub-loader-slot={variant}
      role="status"
      aria-live="polite"
      className={
        compact
          ? 'space-y-3 py-4'
          : 'min-h-[55vh] flex flex-col items-center justify-center px-4 py-10 bg-brand-cream-light'
      }
    >
      {!compact && (
        <div className="mb-5 flex flex-col items-center gap-2">
          <img
            src={KHAYRCAPE_BRAND_MARK_SRC}
            alt="KhayrCape Experiences"
            className="h-10 w-auto object-contain"
          />
          <p className="text-sm font-medium text-brand-green">{label}</p>
        </div>
      )}
      <div className="w-full max-w-2xl space-y-3" aria-hidden="true">
        <div className="kc-hub-sk h-4 w-2/5" />
        <div className="kc-hub-sk h-7 w-3/5" />
        <div className="kc-hub-sk h-36 w-full rounded-2xl" />
        <div className="kc-hub-sk h-16 w-full rounded-xl" />
        <div className="kc-hub-sk h-16 w-full rounded-xl" />
      </div>
    </div>
  )
}
