import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { tourDisplayName } from '../lib/tourDisplayNames'
import { Link, useSearchParams } from 'react-router-dom'
import InformedConsentForm from '../components/InformedConsentForm'
import { RequireAuth } from '../components/RequireAuth'
import { HubShell, type HubNavItem } from '../components/hub/HubShell'
import { HubLoadingScreen } from '../components/hub/HubLoadingScreen'
import { AddToHomeScreenRow } from '../components/hub/HubInstallBanner'
import { useAuth } from '../lib/auth'
import {
  fetchAccountBookings,
  type AccountBooking,
} from '../lib/authApi'
import { KHAYRCAPE_APP_NAMES, KHAYRCAPE_HUB_HOSTS } from '../lib/hubConfig'
import { formatZar } from '../lib/pricing'
import { whatsappWithMessage } from '../lib/whatsappLinks'

type ClientTab = 'home' | 'bookings' | 'profile' | 'consent'

const SUPPORT_WA_URL = whatsappWithMessage(
  "Hi KhayrCape, I'm reaching out from my client portal."
)

function ConsentAccountSection({
  accessToken,
  fullName,
  email,
  phone,
  onSignedToast,
}: {
  accessToken: string | null
  fullName: string
  email: string
  phone: string
  onSignedToast?: () => void
}) {
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState<{
    id: string
    version: string
    title: string
    body_html: string
  } | null>(null)
  const [signed, setSigned] = useState(false)
  const [signedAt, setSignedAt] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!accessToken) return
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/account-consent', {
          headers: { Authorization: `Bearer ${accessToken}` },
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Could not load consent')
        if (!cancelled) {
          setForm(data.form || null)
          setSigned(Boolean(data.signed))
          setSignedAt(data.consent?.signed_at || null)
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Could not load consent')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [accessToken, reloadKey])

  if (!accessToken) return null

  return (
    <section className="rounded-2xl border border-[#DDD7C9] bg-white p-5 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#222B1E]">Informed consent</h2>
        {!loading && !error && (
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              signed
                ? 'bg-[#E3EEDD] text-[#2F5A2A]'
                : 'bg-[#F6EBD3] text-[#6E4E12]'
            }`}
          >
            {signed ? 'Signed' : 'Action needed'}
          </span>
        )}
      </div>
      <p className="text-sm text-[#4C5846]">
        Sign once for your account. You will not need to resign for future
        bookings unless we publish a new consent version.
      </p>
      {loading ? (
        <HubLoadingScreen variant="client" compact label="Loading consent…" />
      ) : error ? (
        <p className="text-sm text-red-900">{error}</p>
      ) : signed ? (
        <p className="rounded-xl border border-[#C6DEC0] bg-[#E3EEDD]/60 px-3.5 py-2.5 text-sm font-medium text-[#2F5A2A]">
          Consent on file
          {signedAt
            ? ` · signed ${new Date(signedAt).toLocaleString('en-ZA')}`
            : ''}
          {form ? ` · ${form.version}` : ''}
        </p>
      ) : form ? (
        <InformedConsentForm
          form={form}
          accessToken={accessToken}
          defaultName={fullName}
          defaultEmail={email}
          defaultPhone={phone}
          onSigned={() => {
            setReloadKey((k) => k + 1)
            onSignedToast?.()
          }}
          compact
        />
      ) : (
        <p className="text-sm text-[#4C5846]">
          Consent form is not available yet.
        </p>
      )}
    </section>
  )
}

function AccountInner() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') as ClientTab | null
  const activeTab: ClientTab =
    tabParam === 'bookings' || tabParam === 'profile' || tabParam === 'consent'
      ? tabParam
      : 'home'

  const setActiveTab = (tab: ClientTab) => {
    if (tab === 'home') setSearchParams({}, { replace: true })
    else setSearchParams({ tab }, { replace: true })
  }

  const {
    profile,
    accessToken,
    updateProfile,
    signOut,
    emailConfirmed,
    resendEmailConfirmation,
    user,
  } = useAuth()

  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [email, setEmail] = useState(profile?.email || user?.email || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [bookings, setBookings] = useState<AccountBooking[]>([])
  const [bookingFilter, setBookingFilter] = useState<
    '' | 'upcoming' | 'past' | 'cancelled'
  >('')
  const [saving, setSaving] = useState(false)
  const [resending, setResending] = useState(false)
  const [loadingBookings, setLoadingBookings] = useState(true)
  const [bookingsError, setBookingsError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2200)
  }, [])

  useEffect(() => {
    setFullName(profile?.full_name || '')
    setEmail(profile?.email || user?.email || '')
    setPhone(profile?.phone || '')
  }, [profile, user])

  useEffect(() => {
    if (!accessToken) return
    let cancelled = false
    ;(async () => {
      setLoadingBookings(true)
      setBookingsError(null)
      try {
        const data = await fetchAccountBookings(
          accessToken,
          activeTab === 'bookings' ? bookingFilter || undefined : undefined
        )
        if (!cancelled) setBookings(data.bookings)
      } catch (e) {
        if (!cancelled) {
          setBookingsError(
            e instanceof Error ? e.message : 'Could not load bookings'
          )
          setBookings([])
        }
      } finally {
        if (!cancelled) setLoadingBookings(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [accessToken, bookingFilter, activeTab])

  const todayStr = new Date().toISOString().slice(0, 10)
  const nextBooking = useMemo(() => {
    return (
      bookings.find(
        (b) =>
          b.booking_date >= todayStr &&
          b.status !== 'cancelled' &&
          b.status !== 'expired'
      ) || null
    )
  }, [bookings, todayStr])

  const onSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setInfo(null)
    try {
      const result = await updateProfile({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || null,
      })
      if (result.emailChangePending) {
        setInfo(
          'Check your inbox to confirm the new email address. Your login email updates after you click the link.'
        )
      } else {
        showToast('Profile saved')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile')
    } finally {
      setSaving(false)
    }
  }

  const onResend = async () => {
    setResending(true)
    setError(null)
    setInfo(null)
    try {
      await resendEmailConfirmation(email.trim() || user?.email || undefined)
      setInfo('Confirmation email sent. Please check your inbox.')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not resend confirmation'
      )
    } finally {
      setResending(false)
    }
  }

  const homeIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 10v10h14V10" />
    </svg>
  )
  const carIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2" />
      <circle cx="6.5" cy="16.5" r="2.5" />
      <circle cx="16.5" cy="16.5" r="2.5" />
    </svg>
  )
  const userIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
  const shieldIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
  const plusIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
  const chatIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  )
  const outIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )

  const mobileTabs: HubNavItem[] = [
    { id: 'home', label: 'Home', icon: homeIcon },
    { id: 'bookings', label: 'Bookings', icon: carIcon },
    { id: 'profile', label: 'Profile', icon: userIcon },
  ]

  const moreItems: HubNavItem[] = [
    { id: 'consent', label: 'Informed consent', icon: shieldIcon, group: 'Portal' },
    { id: 'book', label: 'Book a tour', icon: plusIcon, to: '/book', group: 'Portal' },
    { id: 'whatsapp', label: 'WhatsApp concierge', icon: chatIcon, href: SUPPORT_WA_URL, group: 'Support' },
    {
      id: 'signout',
      label: 'Sign out',
      icon: outIcon,
      onClick: () => signOut(),
      danger: true,
      group: 'Account',
    },
  ]

  const sidebarItems: HubNavItem[] = [
    { id: 'home', label: 'Home', icon: homeIcon, group: 'Client portal' },
    { id: 'bookings', label: 'My bookings', icon: carIcon, group: 'Client portal' },
    { id: 'profile', label: 'Profile', icon: userIcon, group: 'Client portal' },
    { id: 'consent', label: 'Informed consent', icon: shieldIcon, group: 'Client portal' },
    { id: 'book', label: 'Book a tour', icon: plusIcon, to: '/book', group: 'Quick links' },
    { id: 'whatsapp', label: 'WhatsApp concierge', icon: chatIcon, href: SUPPORT_WA_URL, group: 'Quick links' },
  ]

  const displayName = profile?.full_name || user?.email || 'Client'

  return (
    <HubShell
      hubLabel="Client portal"
      hostLabel={KHAYRCAPE_HUB_HOSTS.portal}
      userName={displayName}
      userSubtitle={user?.email || 'Client account'}
      tabs={mobileTabs}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as ClientTab)}
      sidebarItems={sidebarItems}
      moreItems={moreItems}
      onSignOut={() => signOut()}
      toastMessage={toast}
    >
      {activeTab === 'home' && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#55614F]">
              Welcome back
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#222B1E] lg:text-3xl">
              {displayName}
            </h1>
          </div>

          {!emailConfirmed && (
            <div className="rounded-2xl border border-[#DFC99B] bg-[#F6EBD3] p-4 text-sm text-[#6E4E12] flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium">
                Please confirm your email address so we can send receipts and trip updates.
              </p>
              <button
                type="button"
                disabled={resending}
                onClick={onResend}
                className="kc-hub-tap min-h-[44px] rounded-xl bg-white px-4 text-xs font-bold text-[#222B1E] border border-[#DFC99B]"
              >
                {resending ? 'Sending…' : 'Resend email'}
              </button>
            </div>
          )}

          {/* Next booking hero */}
          {loadingBookings ? (
            <HubLoadingScreen variant="client" compact label="Loading your bookings…" />
          ) : nextBooking ? (
            <section className="rounded-2xl bg-[#46533D] p-5 text-[#F5F3EF] shadow-md space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#D8D1C0]">
                    Next booking
                  </p>
                  <h2 className="mt-1 text-xl font-bold">
                    {(nextBooking.tour ? tourDisplayName(nextBooking.tour.slug, nextBooking.tour.name) : '') || 'Private Cape Town experience'}
                  </h2>
                  <p className="mt-1 text-sm text-[#EDEAE2]">
                    {nextBooking.booking_date} · {nextBooking.start_time.slice(0, 5)}
                    {nextBooking.vehicle?.name ? ` · ${nextBooking.vehicle.name}` : ''}
                  </p>
                </div>
                <span className="rounded-full bg-[#F5F3EF]/15 px-3 py-1 text-xs font-bold capitalize text-[#F5F3EF]">
                  {nextBooking.payment_status || nextBooking.status}
                </span>
              </div>
              {nextBooking.pickup_address && (
                <p className="text-sm text-[#EDEAE2]">
                  <strong>Pickup:</strong> {nextBooking.pickup_address}
                </p>
              )}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  to={`/account/bookings/${nextBooking.id}`}
                  className="kc-hub-tap inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#F5F3EF] px-5 text-sm font-bold text-[#222B1E]"
                >
                  View booking
                </Link>
                <Link
                  to={`/account/bookings/${nextBooking.id}/receipt`}
                  className="kc-hub-tap inline-flex min-h-[46px] items-center justify-center rounded-xl border border-[#F5F3EF]/40 px-4 text-sm font-semibold text-[#F5F3EF] hover:bg-white/10"
                >
                  Receipt
                </Link>
              </div>
            </section>
          ) : (
            <section className="rounded-2xl border border-[#DDD7C9] bg-white p-6 text-center shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-[#222B1E]">No bookings yet</h2>
              <p className="mx-auto max-w-sm text-sm text-[#4C5846]">
                Plan a private Cape Peninsula, Winelands, or custom chauffeur experience whenever you are ready.
              </p>
              <Link
                to="/book"
                className="kc-hub-tap inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#46533D] px-6 text-sm font-semibold text-[#F5F3EF]"
              >
                Book a tour
              </Link>
            </section>
          )}

          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <Link
              to="/book"
              className="kc-hub-tap flex min-h-[56px] items-center justify-center rounded-2xl border border-[#DDD7C9] bg-white px-3 text-sm font-bold text-[#222B1E] shadow-sm hover:bg-[#EDEAE2]"
            >
              Book a tour
            </Link>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className="kc-hub-tap flex min-h-[56px] items-center justify-center rounded-2xl border border-[#DDD7C9] bg-white px-3 text-sm font-bold text-[#222B1E] shadow-sm hover:bg-[#EDEAE2]"
            >
              Bookings
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('consent')}
              className="kc-hub-tap flex min-h-[56px] items-center justify-center rounded-2xl border border-[#DDD7C9] bg-white px-3 text-sm font-bold text-[#222B1E] shadow-sm hover:bg-[#EDEAE2]"
            >
              Consent
            </button>
            <a
              href={SUPPORT_WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="kc-hub-tap flex min-h-[56px] items-center justify-center rounded-2xl border border-[#DDD7C9] bg-white px-3 text-sm font-bold text-[#222B1E] shadow-sm hover:bg-[#EDEAE2]"
            >
              WhatsApp
            </a>
          </div>

          {/* Recent bookings */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#222B1E]">Recent bookings</h2>
              <button
                type="button"
                onClick={() => setActiveTab('bookings')}
                className="kc-hub-tap min-h-[44px] px-2 text-sm font-semibold text-[#3A4533] underline underline-offset-2"
              >
                View all
              </button>
            </div>
            {bookingsError ? (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                {bookingsError}
              </p>
            ) : bookings.length === 0 ? (
              <p className="rounded-2xl border border-[#DDD7C9] bg-white p-4 text-sm text-[#4C5846]">
                Your past and upcoming bookings will appear here.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {bookings.slice(0, 3).map((b) => {
                  const total = b.grand_total_cents ?? b.final_price_cents
                  return (
                    <li key={b.id}>
                      <Link
                        to={`/account/bookings/${b.id}`}
                        className="kc-hub-tap flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD7C9] bg-white p-4 shadow-sm hover:border-[#B08D57]"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#55614F]">
                            {b.booking_date} · {b.start_time.slice(0, 5)}
                          </p>
                          <p className="font-bold text-[#222B1E]">
                            {(b.tour ? tourDisplayName(b.tour.slug, b.tour.name) : '') || 'Private experience'}
                          </p>
                        </div>
                        <div className="text-right">
                          {total != null && (
                            <p className="text-sm font-bold text-[#222B1E]">
                              {formatZar(total)}
                            </p>
                          )}
                          <span className="inline-block rounded-full bg-[#EDEAE2] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#3A4533]">
                            {b.status}
                          </span>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          <ConsentAccountSection
            accessToken={accessToken}
            fullName={fullName}
            email={email}
            phone={phone}
            onSignedToast={() => showToast('Informed consent signed')}
          />
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#55614F]">
                Trips & receipts
              </p>
              <h1 className="mt-1 text-2xl font-bold text-[#222B1E] lg:text-3xl">
                My bookings
              </h1>
            </div>
            <Link
              to="/book"
              className="kc-hub-tap inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#46533D] px-4 text-sm font-semibold text-[#F5F3EF]"
            >
              + Book a tour
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: '', label: 'All' },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'past', label: 'Past' },
                { id: 'cancelled', label: 'Cancelled' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id || 'all'}
                type="button"
                onClick={() => setBookingFilter(chip.id)}
                className={`kc-hub-tap min-h-[44px] rounded-full px-4 text-sm font-semibold ${
                  bookingFilter === chip.id
                    ? 'bg-[#46533D] text-[#F5F3EF]'
                    : 'border border-[#DDD7C9] bg-white text-[#222B1E] hover:bg-[#EDEAE2]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {loadingBookings ? (
            <HubLoadingScreen variant="client" compact label="Loading bookings…" />
          ) : bookingsError ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
              {bookingsError}
            </p>
          ) : bookings.length === 0 ? (
            <div className="rounded-2xl border border-[#DDD7C9] bg-white px-5 py-10 text-center shadow-sm">
              <h2 className="text-lg font-bold text-[#222B1E]">No bookings found</h2>
              <p className="mx-auto mt-1 max-w-xs text-sm text-[#4C5846]">
                {bookingFilter
                  ? `You have no ${bookingFilter} bookings right now.`
                  : 'Book your first Cape Town private tour to see it here.'}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {bookings.map((b) => {
                const total = b.grand_total_cents ?? b.final_price_cents
                return (
                  <li
                    key={b.id}
                    className="rounded-2xl border border-[#DDD7C9] bg-white p-4 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#55614F]">
                          {b.booking_date} · {b.start_time.slice(0, 5)}
                          {b.booking_reference ? ` · Ref ${b.booking_reference}` : ''}
                        </p>
                        <h2 className="mt-0.5 text-base font-bold text-[#222B1E]">
                          {(b.tour ? tourDisplayName(b.tour.slug, b.tour.name) : '') || 'Private experience'}
                        </h2>
                        <p className="text-sm text-[#4C5846]">
                          {b.vehicle?.name || 'Private vehicle'}
                          {total != null ? ` · ${formatZar(total)}` : ''}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#EDEAE2] px-3 py-1 text-xs font-bold capitalize text-[#3A4533]">
                        {b.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/account/bookings/${b.id}`}
                        className="kc-hub-tap inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#46533D] px-4 text-sm font-semibold text-[#F5F3EF]"
                      >
                        View booking
                      </Link>
                      <Link
                        to={`/account/bookings/${b.id}/receipt`}
                        className="kc-hub-tap inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-4 text-sm font-semibold text-[#222B1E]"
                      >
                        Receipt
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#55614F]">
              Account & preferences
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#222B1E] lg:text-3xl">
              Profile
            </h1>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
              {error}
            </p>
          )}
          {info && (
            <p className="rounded-xl border border-[#C6DEC0] bg-[#E3EEDD]/60 px-4 py-3 text-sm text-[#2F5A2A]">
              {info}
            </p>
          )}

          <form
            onSubmit={onSave}
            className="rounded-2xl border border-[#DDD7C9] bg-white p-5 shadow-sm space-y-4"
          >
            <label className="block text-sm font-semibold text-[#222B1E]">
              Full name
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 font-normal"
              />
            </label>
            <label className="block text-sm font-semibold text-[#222B1E]">
              <span className="flex items-center justify-between gap-2">
                <span>Email</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    emailConfirmed
                      ? 'bg-[#E3EEDD] text-[#2F5A2A]'
                      : 'bg-[#F6EBD3] text-[#6E4E12]'
                  }`}
                >
                  {emailConfirmed ? 'Verified' : 'Unverified'}
                </span>
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 font-normal"
              />
            </label>
            <label className="block text-sm font-semibold text-[#222B1E]">
              Phone / WhatsApp
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+27…"
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 font-normal"
              />
            </label>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                disabled={saving}
                className="kc-hub-tap min-h-[48px] rounded-xl bg-[#46533D] px-6 text-sm font-semibold text-[#F5F3EF] disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save details'}
              </button>
              {!emailConfirmed && (
                <button
                  type="button"
                  disabled={resending}
                  onClick={onResend}
                  className="kc-hub-tap min-h-[48px] rounded-xl border border-[#DDD7C9] bg-white px-4 text-sm font-semibold text-[#222B1E]"
                >
                  {resending ? 'Sending…' : 'Resend confirmation'}
                </button>
              )}
            </div>
          </form>

          <AddToHomeScreenRow appName={KHAYRCAPE_APP_NAMES.client} />

          <div className="rounded-2xl border border-[#DDD7C9] bg-white p-4">
            <button
              type="button"
              onClick={() => signOut()}
              className="kc-hub-tap min-h-[46px] w-full rounded-xl border border-[#F0C8C0] bg-[#F7E1DC]/50 px-4 text-sm font-semibold text-[#8E2F22]"
            >
              Sign out
            </button>
          </div>
        </div>
      )}

      {activeTab === 'consent' && (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#55614F]">
              Legal & safety
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#222B1E] lg:text-3xl">
              Informed consent
            </h1>
          </div>
          <ConsentAccountSection
            accessToken={accessToken}
            fullName={fullName}
            email={email}
            phone={phone}
            onSignedToast={() => showToast('Informed consent signed')}
          />
        </div>
      )}
    </HubShell>
  )
}

export default function AccountPage() {
  return (
    <RequireAuth roles={['client', 'admin']}>
      <AccountInner />
    </RequireAuth>
  )
}
