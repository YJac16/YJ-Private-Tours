import { useState } from 'react'
import { KHAYRCAPE_BRAND_MARK_SRC } from '../../lib/hubConfig'
import './hubMotion.css'

/**
 * Non-intrusive Add-to-Home-Screen install banner (no service worker required).
 */
export function HubInstallBanner({
  appName,
  subtitle = 'Open from your home screen like an app — no app store needed.',
  storageKey,
}: {
  appName: string
  subtitle?: string
  storageKey: string
}) {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(storageKey) === '1'
    } catch {
      return false
    }
  })
  const [showSteps, setShowSteps] = useState(false)

  if (dismissed) return null

  const dismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(storageKey, '1')
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div className="kc-hub-install mb-4 rounded-2xl border border-[#DDD7C9] bg-white p-3.5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-cream border border-[#DDD7C9]">
          <img
            src={KHAYRCAPE_BRAND_MARK_SRC}
            alt=""
            className="h-7 w-auto object-contain"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#222B1E]">Install {appName}</p>
          <p className="text-xs text-[#4C5846]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowSteps((v) => !v)}
          className="kc-hub-tap min-h-[44px] shrink-0 rounded-xl bg-brand-green px-3.5 text-xs font-semibold text-brand-cream-light hover:bg-brand-green-dark"
        >
          {showSteps ? 'Hide steps' : 'How to install'}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss install banner"
          className="kc-hub-tap flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#4C5846] hover:bg-brand-cream-light"
        >
          ✕
        </button>
      </div>
      {showSteps && (
        <div className="mt-3 rounded-xl bg-brand-cream-light p-3 text-xs text-[#2E382A] space-y-1.5 border border-[#DDD7C9]">
          <p>
            <strong>iPhone (Safari):</strong> Tap the <strong>Share</strong> icon, then choose{' '}
            <strong>Add to Home Screen</strong>.
          </p>
          <p>
            <strong>Android (Chrome):</strong> Tap the <strong>⋮ menu</strong>, then choose{' '}
            <strong>Add to Home screen</strong> or <strong>Install app</strong>.
          </p>
        </div>
      )}
    </div>
  )
}

export function AddToHomeScreenRow({ appName }: { appName: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-2xl border border-[#DDD7C9] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#222B1E]">Add to Home Screen</p>
          <p className="text-xs text-[#4C5846]">
            Pin {appName} to your phone for one-tap access.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="kc-hub-tap min-h-[44px] rounded-xl border border-[#CFC8B7] bg-brand-cream-light px-4 text-sm font-semibold text-[#222B1E] hover:bg-brand-cream"
        >
          {open ? 'Hide guide' : 'Show steps'}
        </button>
      </div>
      {open && (
        <div className="mt-3 rounded-xl bg-brand-cream-light p-3 text-xs text-[#2E382A] space-y-1.5 border border-[#DDD7C9]">
          <p>
            <strong>iPhone (Safari):</strong> Tap <strong>Share</strong> →{' '}
            <strong>Add to Home Screen</strong>.
          </p>
          <p>
            <strong>Android (Chrome):</strong> Tap <strong>⋮</strong> →{' '}
            <strong>Add to Home screen</strong>.
          </p>
        </div>
      )}
    </div>
  )
}
