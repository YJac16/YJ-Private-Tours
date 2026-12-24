import { useEffect, useMemo, useState } from 'react'
import {
  adminListCustomers,
  adminListTrips,
  type AccountBooking,
} from '../../../lib/authApi'
import { HubInstallBanner } from '../../../components/hub/HubInstallBanner'
import { HubLoadingScreen } from '../../../components/hub/HubLoadingScreen'
import { KHAYRCAPE_APP_NAMES } from '../../../lib/hubConfig'
import type { AdminTabId } from '../adminShared'

function todayYmd() {
  return new Date().toISOString().slice(0, 10)
}

export default function TodayTab({
  token,
  onNavigateTab,
}: {
  token: string
  onNavigateTab: (tab: AdminTabId) => void
}) {
  const [bookings, setBookings] = useState<AccountBooking[]>([])
  const [customerCount, setCustomerCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      try {
        const [tripRes, custRes] = await Promise.all([
          adminListTrips(token),
          adminListCustomers(token).catch(() => ({ customers: [] })),
        ])
        if (!cancelled) {
          setBookings(tripRes.bookings || [])
          setCustomerCount(
            Array.isArray(custRes.customers) ? custRes.customers.length : 0
          )
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Could not load today overview')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  const todayStr = todayYmd()

  const stats = useMemo(() => {
    const todaysTrips = bookings.filter(
      (b) => b.booking_date === todayStr && b.status !== 'cancelled' && b.status !== 'expired'
    )
    const pendingPayment = bookings.filter(
      (b) => b.status === 'pending' || b.payment_status === 'pending'
    )
    const rescheduleRequests = bookings.filter((b) => Boolean(b.reschedule_requested_at))
    return {
      todaysTrips,
      pendingPayment,
      rescheduleRequests,
    }
  }, [bookings, todayStr])

  return (
    <div className="space-y-6">
      <HubInstallBanner
        appName={KHAYRCAPE_APP_NAMES.admin}
        storageKey="kc_admin_install_dismissed"
      />

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#55614F]">
          KhayrCape admin · operations
        </p>
        <h1 className="mt-1 text-2xl font-bold text-[#222B1E] lg:text-3xl">
          Today
        </h1>
        <p className="mt-0.5 text-sm text-[#4C5846]">
          {new Date().toLocaleDateString('en-ZA', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      )}

      {loading ? (
        <HubLoadingScreen variant="admin" compact label="Loading today's overview…" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => onNavigateTab('trips')}
              className="kc-hub-tap rounded-2xl border border-[#DDD7C9] bg-white p-4 text-left shadow-sm hover:border-[#B08D57]"
            >
              <p className="text-xs font-semibold text-[#55614F]">Trips today</p>
              <p className="mt-1 text-2xl font-bold text-[#222B1E]">
                {stats.todaysTrips.length}
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('trips')}
              className="kc-hub-tap rounded-2xl border border-[#DDD7C9] bg-white p-4 text-left shadow-sm hover:border-[#B08D57]"
            >
              <p className="text-xs font-semibold text-[#55614F]">Pending payment</p>
              <p className="mt-1 text-2xl font-bold text-[#6E4E12]">
                {stats.pendingPayment.length}
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('trips')}
              className="kc-hub-tap rounded-2xl border border-[#DDD7C9] bg-white p-4 text-left shadow-sm hover:border-[#B08D57]"
            >
              <p className="text-xs font-semibold text-[#55614F]">Reschedule requests</p>
              <p className="mt-1 text-2xl font-bold text-[#222B1E]">
                {stats.rescheduleRequests.length}
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('customers')}
              className="kc-hub-tap rounded-2xl border border-[#DDD7C9] bg-white p-4 text-left shadow-sm hover:border-[#B08D57]"
            >
              <p className="text-xs font-semibold text-[#55614F]">Customers</p>
              <p className="mt-1 text-2xl font-bold text-[#222B1E]">
                {customerCount}
              </p>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.5fr_1fr]">
            <section className="rounded-2xl border border-[#DDD7C9] bg-white p-4 shadow-sm sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#222B1E]">Today&apos;s trips</h2>
                <button
                  type="button"
                  onClick={() => onNavigateTab('trips')}
                  className="kc-hub-tap min-h-[44px] px-2 text-sm font-semibold text-[#3A4533] underline underline-offset-2"
                >
                  Open trips
                </button>
              </div>
              {stats.todaysTrips.length === 0 ? (
                <p className="rounded-xl bg-[#F5F3EF] px-4 py-5 text-sm text-[#4C5846]">
                  No trips scheduled for today. Check Fleet calendar or Trips for upcoming bookings.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {stats.todaysTrips.map((b) => (
                    <li
                      key={b.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3.5 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#222B1E]">
                          {String(b.start_time).slice(0, 5)} · {b.tour?.name || 'Private experience'}
                        </p>
                        <p className="text-xs text-[#4C5846]">
                          {b.client_name}
                          {b.driver?.name ? ` · Driver: ${b.driver.name}` : ''}
                          {b.vehicle?.name ? ` · ${b.vehicle.name}` : ''}
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold capitalize text-[#3A4533] border border-[#DDD7C9]">
                        {b.trip_status || b.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-[#DDD7C9] bg-white p-4 shadow-sm sm:p-5 space-y-3">
              <h2 className="text-base font-bold text-[#222B1E]">Needs attention</h2>
              {stats.pendingPayment.length === 0 && stats.rescheduleRequests.length === 0 ? (
                <p className="rounded-xl bg-[#E3EEDD]/60 px-4 py-4 text-sm font-medium text-[#2F5A2A]">
                  All clear — no pending payments or reschedule requests right now.
                </p>
              ) : (
                <ul className="space-y-2">
                  {stats.rescheduleRequests.slice(0, 3).map((b) => (
                    <li
                      key={`res-${b.id}`}
                      className="rounded-xl border border-[#DFC99B] bg-[#F6EBD3]/60 px-3.5 py-2.5 text-xs text-[#6E4E12]"
                    >
                      <p className="font-bold">Reschedule request · {b.client_name}</p>
                      <p>{b.booking_date} · {b.reschedule_note || 'Review in Trips'}</p>
                    </li>
                  ))}
                  {stats.pendingPayment.slice(0, 3).map((b) => (
                    <li
                      key={`pay-${b.id}`}
                      className="rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3.5 py-2.5 text-xs text-[#222B1E]"
                    >
                      <p className="font-bold">Pending payment · {b.client_name}</p>
                      <p>{b.booking_date} · {b.tour?.name || 'Private tour'}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateTab('calendar')}
                  className="kc-hub-tap min-h-[44px] rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3.5 text-xs font-bold text-[#222B1E]"
                >
                  Fleet calendar
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('quotes')}
                  className="kc-hub-tap min-h-[44px] rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3.5 text-xs font-bold text-[#222B1E]"
                >
                  Quotes
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('pricing')}
                  className="kc-hub-tap min-h-[44px] rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3.5 text-xs font-bold text-[#222B1E]"
                >
                  Pricing
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  )
}
