import { KHAYRCAPE_BRAND_MARK_SRC } from '../../lib/hubConfig'
import './hubMotion.css'

export type HubLoadingVariant = 'client' | 'driver' | 'admin'

/**
 * Approved KhayrCape GoOps-style branded hub loader (kc-client-driver & kc-admin).
 * Centred breathing icon-only mark + orbiting brand arc & dot (1.2s seamless loop).
 * Under prefers-reduced-motion: static mark + simple progress bar, zero movement.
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
  const isAdmin = variant === 'admin'
  const gradId = isAdmin ? 'arc-kc-admin' : 'arc-kc-client-driver'
  const hubTitle = isAdmin
    ? 'KhayrCape admin'
    : 'KhayrCape client & driver portal'

  if (compact) {
    return (
      <div
        data-hub-loader={isAdmin ? 'admin' : 'client-driver'}
        role="status"
        aria-live="polite"
        aria-label={`Loading ${hubTitle}`}
        className="space-y-3 py-4"
      >
        <div className="flex items-center gap-3">
          <div className="kc-loader-stage relative grid h-11 w-11 shrink-0 place-items-center" data-hub-loader={isAdmin ? 'admin' : 'client-driver'}>
            <svg className="kc-loader-orbit absolute inset-0 h-full w-full" viewBox="-640 -640 1280 1280" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id={`${gradId}-compact`} x1="-592" y1="0" x2="592" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="var(--arc-a)" />
                  <stop offset="1" stopColor="var(--arc-b)" />
                </linearGradient>
              </defs>
              <circle r="592" fill="none" stroke="var(--track)" strokeWidth="24" strokeOpacity="0.3" />
              <path d="M -583.006 102.800 A 592 592 0 0 1 -0.000 -592.000" fill="none" stroke={`url(#${gradId}-compact)`} strokeWidth="42" strokeLinecap="round" />
              <circle cx="0" cy="-592" r="56" fill="var(--dot)" />
            </svg>
            <img src={KHAYRCAPE_BRAND_MARK_SRC} alt="" className="kc-loader-mark w-6 h-auto object-contain" />
          </div>
          <p className="text-sm font-medium text-[#3A4533]">{label}</p>
        </div>
        <div className="space-y-3" aria-hidden="true">
          <div className="kc-hub-sk h-32 w-full rounded-2xl" />
          <div className="kc-hub-sk h-16 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div
      data-hub-loader={isAdmin ? 'admin' : 'client-driver'}
      className="kc-loader-stage flex min-h-[70vh] flex-col items-center justify-center gap-7 bg-[#F5F3EF] px-6 py-12 text-[#3A4533]"
    >
      <div
        className="relative grid h-[168px] w-[168px] place-items-center"
        role="status"
        aria-live="polite"
        aria-label={`Loading ${hubTitle}`}
      >
        <svg
          className="kc-loader-orbit absolute inset-0 h-full w-full"
          viewBox="-640 -640 1280 1280"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id={gradId} x1="-592" y1="0" x2="592" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="var(--arc-a)" />
              <stop offset="1" stopColor="var(--arc-b)" />
            </linearGradient>
          </defs>
          <circle r="592" fill="none" stroke="var(--track)" strokeWidth="16" strokeOpacity="0.3" />
          <path
            d="M -583.006 102.800 A 592 592 0 0 1 -0.000 -592.000"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="28"
            strokeLinecap="round"
          />
          <circle cx="0" cy="-592" r="42" fill="var(--dot)" />
        </svg>
        <img
          src={KHAYRCAPE_BRAND_MARK_SRC}
          alt="KhayrCape Experiences"
          className="kc-loader-mark block w-[104px] h-auto object-contain"
        />
      </div>
      <div className="kc-loader-progress h-1 w-[140px] overflow-hidden rounded-full bg-[var(--bar)]" aria-hidden="true">
        <i className="block h-full w-3/5 rounded-full bg-[var(--bar-fill)]" />
      </div>
      <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#4E5947]">
        {hubTitle}
      </p>
      <p className="-mt-4 text-[15px] text-[#3A4533]">{label}</p>
    </div>
  )
}
