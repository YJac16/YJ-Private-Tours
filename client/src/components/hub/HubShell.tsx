import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { KHAYRCAPE_BRAND_MARK_SRC } from '../../lib/hubConfig'
import './hubMotion.css'

export type HubNavItem = {
  id: string
  label: string
  icon: ReactNode
  /** If provided, renders a Link instead of a tab button */
  to?: string
  /** If provided, opens external href */
  href?: string
  group?: string
  onClick?: () => void
  danger?: boolean
}

export function HubToast({ message }: { message: string | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`kc-hub-toast fixed left-1/2 z-[60] flex min-h-[48px] max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-2.5 rounded-2xl bg-[#222B1E] px-4 py-2.5 text-sm font-semibold text-white shadow-xl bottom-[calc(84px+env(safe-area-inset-bottom))] lg:bottom-7 ${
        message
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-4 opacity-0 pointer-events-none'
      }`}
    >
      <span className="text-[#8FE0B0]" aria-hidden="true">✓</span>
      <span>{message || ''}</span>
    </div>
  )
}

export function HubShell({
  hubLabel,
  hostLabel,
  userName,
  userSubtitle,
  tabs,
  activeTabId,
  onSelectTab,
  sidebarItems,
  moreItems = [],
  backTo,
  backLabel = 'Back',
  onSignOut,
  toastMessage,
  children,
}: {
  hubLabel: string
  hostLabel: string
  userName: string
  userSubtitle?: string
  /** Mobile bottom tabs (3 to 4 primary tabs; if moreItems is non-empty, a More tab is appended) */
  tabs: HubNavItem[]
  activeTabId: string
  onSelectTab: (id: string) => void
  /** Desktop left sidebar items (grouped by item.group) */
  sidebarItems: HubNavItem[]
  /** Items shown inside mobile More bottom sheet */
  moreItems?: HubNavItem[]
  backTo?: string
  backLabel?: string
  onSignOut?: () => void
  toastMessage?: string | null
  children: ReactNode
}) {
  const [moreOpen, setMoreOpen] = useState(false)
  const sheetCloseRef = useRef<HTMLButtonElement | null>(null)

  const initials = (userName || 'KC')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || '')
    .join('') || 'KC'

  const hasMore = moreItems.length > 0
  const mobileTabCount = tabs.length + (hasMore ? 1 : 0)
  const activeTabIndex = tabs.findIndex((t) => t.id === activeTabId)
  const pillIndex = moreOpen && hasMore ? tabs.length : Math.max(0, activeTabIndex)

  useEffect(() => {
    if (!moreOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => sheetCloseRef.current?.focus(), 40)
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [moreOpen])

  // Group sidebar items preserving order
  const groupedSidebar: Array<{ group: string; items: HubNavItem[] }> = []
  for (const item of sidebarItems) {
    const g = item.group || ''
    let bucket = groupedSidebar.find((b) => b.group === g)
    if (!bucket) {
      bucket = { group: g, items: [] }
      groupedSidebar.push(bucket)
    }
    bucket.items.push(item)
  }

  // Group more sheet items preserving order
  const groupedMore: Array<{ group: string; items: HubNavItem[] }> = []
  for (const item of moreItems) {
    const g = item.group || ''
    let bucket = groupedMore.find((b) => b.group === g)
    if (!bucket) {
      bucket = { group: g, items: [] }
      groupedMore.push(bucket)
    }
    bucket.items.push(item)
  }

  const renderNavAction = (
    item: HubNavItem,
    isActive: boolean,
    className: string,
    closeSheet?: boolean
  ) => {
    const content = (
      <>
        <span className="flex h-5 w-5 shrink-0 items-center justify-center" aria-hidden="true">
          {item.icon}
        </span>
        <span className="truncate">{item.label}</span>
      </>
    )

    if (item.href) {
      return (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => closeSheet && setMoreOpen(false)}
          className={className}
        >
          {content}
        </a>
      )
    }

    if (item.to) {
      return (
        <Link
          key={item.id}
          to={item.to}
          aria-current={isActive ? 'page' : undefined}
          onClick={() => closeSheet && setMoreOpen(false)}
          className={className}
        >
          {content}
        </Link>
      )
    }

    return (
      <button
        key={item.id}
        type="button"
        aria-current={isActive ? 'page' : undefined}
        onClick={() => {
          if (item.onClick) item.onClick()
          else onSelectTab(item.id)
          if (closeSheet) setMoreOpen(false)
        }}
        className={className}
      >
        {content}
      </button>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F3EF] text-[#222B1E] overflow-x-clip lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:grid-rows-[64px_1fr]">
      {/* Desktop grouped left sidebar (>=1024px) */}
      <aside
        aria-label={`${hubLabel} navigation`}
        className="hidden lg:flex lg:row-span-2 lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-[#DDD7C9] lg:bg-white lg:px-3.5 lg:py-4"
      >
        <div className="mb-3 flex items-center gap-3 border-b border-[#DDD7C9] px-2 pb-4">
          <img
            src={KHAYRCAPE_BRAND_MARK_SRC}
            alt="KhayrCape Experiences"
            className="h-10 w-[53px] shrink-0 object-contain"
          />
          <div className="min-w-0">
            <span className="block truncate text-sm font-semibold text-[#222B1E]">
              {hubLabel}
            </span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-0.5" aria-label={hubLabel}>
          {groupedSidebar.map((bucket) => (
            <div key={bucket.group || 'default'} className="pb-1">
              {bucket.group && (
                <p className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-[#55614F]">
                  {bucket.group}
                </p>
              )}
              {bucket.items.map((item) => {
                const isActive = item.id === activeTabId
                return renderNavAction(
                  item,
                  isActive,
                  `kc-hub-tap relative flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold ${
                    isActive
                      ? 'bg-[#E7E3D6] text-[#2B3526] before:absolute before:left-0 before:top-2.5 before:bottom-2.5 before:w-[3px] before:rounded-full before:bg-[#46533D]'
                      : item.danger
                      ? 'text-[#8E2F22] hover:bg-[#F7E1DC]/60'
                      : 'text-[#3A4533] hover:bg-[#F5F3EF] hover:text-[#222B1E]'
                  }`
                )
              })}
            </div>
          ))}
        </nav>

        <div className="mt-3 flex items-center gap-2.5 border-t border-[#DDD7C9] px-2 pt-3">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#46533D] text-xs font-bold text-[#F5F3EF]"
          >
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[#222B1E]">{userName}</p>
            {userSubtitle && (
              <p className="truncate text-xs text-[#4C5846]">{userSubtitle}</p>
            )}
          </div>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className="kc-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#4C5846] hover:bg-[#F5F3EF] hover:text-[#222B1E]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          )}
        </div>
      </aside>

      {/* Desktop sticky top bar (>=1024px) */}
      <div className="hidden lg:flex lg:sticky lg:top-0 lg:z-20 lg:items-center lg:gap-3 lg:border-b lg:border-[#DDD7C9] lg:bg-white/95 lg:px-8 lg:backdrop-blur-md">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDEAE2] px-3 py-1.5 text-xs font-semibold text-[#3A4533]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>{hostLabel}</span>
        </span>
        {backTo && (
          <Link
            to={backTo}
            className="kc-hub-tap inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-[#3A4533] hover:bg-[#F5F3EF]"
          >
            ← {backLabel}
          </Link>
        )}
        <div className="flex-1" />
        <span className="text-sm font-semibold text-[#222B1E]">{userName}</span>
      </div>

      {/* Mobile sticky top bar (<1024px) */}
      <header className="sticky top-0 z-30 flex min-h-[60px] items-center gap-2.5 border-b border-[#DDD7C9] bg-white/95 px-3 py-1.5 backdrop-blur-md lg:hidden">
        {backTo ? (
          <Link
            to={backTo}
            aria-label={backLabel}
            className="kc-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDD7C9] bg-white text-[#222B1E]"
          >
            ←
          </Link>
        ) : null}
        <img
          src={KHAYRCAPE_BRAND_MARK_SRC}
          alt="KhayrCape Experiences"
          className="h-9 w-[48px] shrink-0 object-contain"
        />
        <div className="min-w-0">
          <span className="block truncate text-sm font-semibold text-[#222B1E]">
            {hubLabel}
          </span>
        </div>
        <div className="flex-1" />
        <span
          aria-label={`Signed in as ${userName}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#46533D] text-xs font-bold text-[#F5F3EF]"
        >
          {initials}
        </span>
      </header>

      {/* Main content */}
      <main className="min-w-0 px-3.5 pb-[calc(88px+env(safe-area-inset-bottom))] pt-5 sm:px-6 lg:col-start-2 lg:px-8 lg:pb-12 lg:pt-7">
        <div key={activeTabId} className="kc-hub-page mx-auto w-full max-w-5xl">
          {children}
        </div>
      </main>

      {/* Mobile fixed bottom tab bar with sliding pill (<1024px) */}
      <nav
        aria-label={`${hubLabel} tabs`}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DDD7C9] bg-white/95 px-1 pb-[calc(6px+env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md lg:hidden"
      >
        <div
          className="relative grid"
          style={{ gridTemplateColumns: `repeat(${mobileTabCount}, minmax(0, 1fr))` }}
        >
          {/* Sliding active pill */}
          <div
            aria-hidden="true"
            className="kc-hub-pill pointer-events-none absolute top-1 left-0 flex justify-center"
            style={{
              width: `${100 / mobileTabCount}%`,
              transform: `translateX(${pillIndex * 100}%)`,
            }}
          >
            <div className="h-[30px] w-14 rounded-full bg-[#E7E3D6]" />
          </div>

          {tabs.map((tab) => {
            const isActive = !moreOpen && tab.id === activeTabId
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  setMoreOpen(false)
                  if (tab.onClick) tab.onClick()
                  else onSelectTab(tab.id)
                }}
                className={`kc-hub-tap relative z-10 flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11.5px] font-semibold ${
                  isActive ? 'text-[#3A4533]' : 'text-[#55614F]'
                }`}
              >
                <span className="flex h-6 w-6 items-center justify-center" aria-hidden="true">
                  {tab.icon}
                </span>
                <span className="truncate max-w-full px-0.5">{tab.label}</span>
              </button>
            )
          })}

          {hasMore && (
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-controls="kc-hub-more-sheet"
              onClick={() => setMoreOpen((v) => !v)}
              className={`kc-hub-tap relative z-10 flex min-h-[56px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11.5px] font-semibold ${
                moreOpen ? 'text-[#3A4533]' : 'text-[#55614F]'
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="5" cy="12" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="19" cy="12" r="2" />
                </svg>
              </span>
              <span>More</span>
            </button>
          )}
        </div>
      </nav>

      {/* More bottom sheet (mobile) */}
      {hasMore && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMoreOpen(false)}
            className={`kc-hub-scrim fixed inset-0 z-50 bg-[#141C1E]/45 lg:hidden ${
              moreOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
            }`}
          />
          <div
            id="kc-hub-more-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="More navigation"
            className={`kc-hub-sheet fixed inset-x-0 bottom-0 z-[51] max-h-[85vh] overflow-y-auto rounded-t-[22px] bg-white px-4 pb-[calc(18px+env(safe-area-inset-bottom))] pt-2.5 shadow-2xl lg:hidden ${
              moreOpen ? 'translate-y-0 visible' : 'translate-y-[105%] invisible pointer-events-none'
            }`}
          >
            <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-[#DDD7C9]" aria-hidden="true" />
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#222B1E]">More</h2>
              <button
                ref={sheetCloseRef}
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="kc-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#4C5846] hover:bg-[#F5F3EF]"
              >
                ✕
              </button>
            </div>
            <div className="space-y-1">
              {groupedMore.map((bucket) => (
                <div key={bucket.group || 'more-default'}>
                  {bucket.group && (
                    <p className="px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wider text-[#55614F]">
                      {bucket.group}
                    </p>
                  )}
                  {bucket.items.map((item) => {
                    const isActive = item.id === activeTabId
                    return renderNavAction(
                      item,
                      isActive,
                      `kc-hub-tap flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold ${
                        isActive
                          ? 'bg-[#E7E3D6] text-[#2B3526]'
                          : item.danger
                          ? 'text-[#8E2F22] hover:bg-[#F7E1DC]/60'
                          : 'text-[#222B1E] hover:bg-[#F5F3EF]'
                      }`,
                      true
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <HubToast message={toastMessage ?? null} />
    </div>
  )
}
