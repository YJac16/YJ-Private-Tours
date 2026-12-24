import { type FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { RequireAuth } from '../components/RequireAuth'
import { HubShell, type HubNavItem } from '../components/hub/HubShell'
import { HubLoadingScreen } from '../components/hub/HubLoadingScreen'
import { AddToHomeScreenRow } from '../components/hub/HubInstallBanner'
import { useAuth } from '../lib/auth'
import {
  driverBlockSlotAuth,
  driverUnblockAuth,
  driverUpdateBookingAuth,
  fetchDriverMe,
  updateDriverProfile,
  type DriverProfile,
  type DriverScheduleBooking,
  type DriverUnavailable,
} from '../lib/authApi'
import { KHAYRCAPE_APP_NAMES, KHAYRCAPE_HUB_HOSTS } from '../lib/hubConfig'

type TripFilter = 'today' | 'upcoming' | 'completed' | 'cancelled'
type HubTab = 'trips' | 'calendar' | 'profile'

function todayYmd() {
  return new Date().toISOString().slice(0, 10)
}

function daysInMonth(year: number, monthIndex: number) {
  return new Date(year, monthIndex + 1, 0).getDate()
}

function mapsUrl(address?: string | null) {
  if (!address) return null
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`
}

function DriverHubInner() {
  const { accessToken, signOut, role, profile } = useAuth()
  const [hubTab, setHubTab] = useState<HubTab>('trips')
  const [driver, setDriver] = useState<DriverProfile | null>(null)
  const [bookings, setBookings] = useState<DriverScheduleBooking[]>([])
  const [unavailable, setUnavailable] = useState<DriverUnavailable[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<string | null>(null)

  const [blockDate, setBlockDate] = useState('')
  const [blockTime, setBlockTime] = useState('')
  const [blockReason, setBlockReason] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [editDate, setEditDate] = useState('')
  const [editTime, setEditTime] = useState('')
  const [filter, setFilter] = useState<TripFilter>('today')
  const [calCursor, setCalCursor] = useState(() => {
    const n = new Date()
    return new Date(n.getFullYear(), n.getMonth(), 1)
  })
  const [selectedDay, setSelectedDay] = useState<string | null>(() => todayYmd())

  const [fullName, setFullName] = useState('')
  const [photoUrl, setPhotoUrl] = useState('')
  const [languages, setLanguages] = useState('')
  const [bio, setBio] = useState('')
  const [years, setYears] = useState('0')
  const [profileSaving, setProfileSaving] = useState(false)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2200)
  }, [])

  const load = useCallback(
    async (range?: { from?: string; to?: string }) => {
      if (!accessToken) return
      setLoading(true)
      setError(null)
      try {
        const data = await fetchDriverMe(accessToken, range)
        setDriver(data.driver)
        setBookings(data.bookings)
        setUnavailable(data.unavailable)
        setFullName(data.driver.full_name || data.driver.name || '')
        setPhotoUrl(data.driver.photo_url || '')
        setLanguages((data.driver.languages || []).join(', '))
        setBio(data.driver.bio || '')
        setYears(String(data.driver.years_experience ?? 0))
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load schedule')
      } finally {
        setLoading(false)
      }
    },
    [accessToken]
  )

  useEffect(() => {
    if (!accessToken) return
    if (hubTab === 'calendar') {
      const y = calCursor.getFullYear()
      const m = calCursor.getMonth()
      const from = `${y}-${String(m + 1).padStart(2, '0')}-01`
      const to = `${y}-${String(m + 1).padStart(2, '0')}-${String(daysInMonth(y, m)).padStart(2, '0')}`
      load({ from, to })
    } else {
      load({ from: todayYmd() })
    }
  }, [accessToken, hubTab, calCursor, load])

  const todayStr = todayYmd()

  const summary = useMemo(() => {
    const todays = bookings.filter(
      (b) => b.booking_date === todayStr && b.status !== 'cancelled' && b.trip_status !== 'cancelled'
    )
    const doneToday = todays.filter((b) => b.trip_status === 'completed').length
    const nextTrip = todays.find((b) => b.trip_status !== 'completed')
    return {
      todayCount: todays.length,
      doneCount: doneToday,
      nextTime: nextTrip ? nextTrip.start_time.slice(0, 5) : '—',
    }
  }, [bookings, todayStr])

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const trip = b.trip_status || 'scheduled'
      if (filter === 'cancelled') {
        return b.status === 'cancelled' || trip === 'cancelled'
      }
      if (filter === 'completed') {
        return trip === 'completed'
      }
      if (filter === 'today') {
        return (
          b.booking_date === todayStr &&
          b.status !== 'cancelled' &&
          trip !== 'cancelled' &&
          trip !== 'completed'
        )
      }
      return (
        b.booking_date >= todayStr &&
        b.status !== 'cancelled' &&
        trip !== 'cancelled' &&
        trip !== 'completed'
      )
    })
  }, [bookings, filter, todayStr])

  const byDate = useMemo(() => {
    const map = new Map<string, DriverScheduleBooking[]>()
    for (const b of bookings) {
      if (b.status === 'cancelled' || b.status === 'expired') continue
      const list = map.get(b.booking_date) || []
      list.push(b)
      map.set(b.booking_date, list)
    }
    return map
  }, [bookings])

  const blockedByDate = useMemo(() => {
    const set = new Set<string>()
    for (const u of unavailable) set.add(u.unavailable_date)
    return set
  }, [unavailable])

  const calYear = calCursor.getFullYear()
  const calMonth = calCursor.getMonth()
  const firstDow = new Date(calYear, calMonth, 1).getDay()
  const totalDays = daysInMonth(calYear, calMonth)
  const calCells: Array<{ date: string | null; day: number | null }> = []
  for (let i = 0; i < firstDow; i++) calCells.push({ date: null, day: null })
  for (let d = 1; d <= totalDays; d++) {
    const date = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    calCells.push({ date, day: d })
  }
  const dayTrips = selectedDay ? byDate.get(selectedDay) || [] : []

  const reloadCurrent = () => {
    if (hubTab === 'calendar') {
      const y = calCursor.getFullYear()
      const m = calCursor.getMonth()
      const from = `${y}-${String(m + 1).padStart(2, '0')}-01`
      const to = `${y}-${String(m + 1).padStart(2, '0')}-${String(daysInMonth(y, m)).padStart(2, '0')}`
      return load({ from, to })
    }
    return load({ from: todayYmd() })
  }

  const onSaveProfile = async (e: FormEvent) => {
    e.preventDefault()
    if (!accessToken) return
    setProfileSaving(true)
    setError(null)
    try {
      const res = await updateDriverProfile(accessToken, {
        full_name: fullName.trim(),
        photo_url: photoUrl.trim() || null,
        languages: languages
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        bio: bio.trim() || null,
        years_experience: Number(years) || 0,
      })
      setDriver(res.driver)
      showToast('Driver profile saved')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile')
    } finally {
      setProfileSaving(false)
    }
  }

  const carIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2" />
      <circle cx="6.5" cy="16.5" r="2.5" />
      <circle cx="16.5" cy="16.5" r="2.5" />
    </svg>
  )
  const calIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
  const userIcon = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )

  const mobileTabs: HubNavItem[] = [
    { id: 'trips', label: 'Today', icon: carIcon },
    { id: 'calendar', label: 'Calendar', icon: calIcon },
    { id: 'profile', label: 'Profile', icon: userIcon },
  ]

  const sidebarItems: HubNavItem[] = [
    { id: 'trips', label: "Today's trips", icon: carIcon, group: 'Driver hub' },
    { id: 'calendar', label: 'My calendar', icon: calIcon, group: 'Driver hub' },
    { id: 'profile', label: 'Profile', icon: userIcon, group: 'Account' },
  ]

  const filters: { id: TripFilter; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'upcoming', label: 'Upcoming' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' },
  ]

  const driverDisplayName =
    driver?.full_name || driver?.name || profile?.full_name || 'Driver'

  return (
    <HubShell
      hubLabel="Driver hub"
      hostLabel={KHAYRCAPE_HUB_HOSTS.portal}
      userName={driverDisplayName}
      userSubtitle={role === 'admin' ? 'Admin driver view' : 'Driver account'}
      tabs={mobileTabs}
      activeTabId={hubTab}
      onSelectTab={(id) => setHubTab(id as HubTab)}
      sidebarItems={sidebarItems}
      onSignOut={() => signOut()}
      toastMessage={toast}
    >
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900">
          {error}
        </p>
      )}

      {hubTab === 'trips' && (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#55614F]">
              Driver hub · role routed
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#222B1E] lg:text-3xl">
              Today&apos;s trips
            </h1>
            <p className="mt-0.5 text-sm text-[#4C5846]">
              {driverDisplayName} · {new Date().toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </p>
          </div>

          {/* Summary counts */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-[#DDD7C9] bg-white p-3.5 shadow-sm">
              <p className="text-xs font-semibold text-[#55614F]">Today</p>
              <p className="mt-1 text-2xl font-bold text-[#222B1E]">{summary.todayCount}</p>
            </div>
            <div className="rounded-2xl border border-[#DDD7C9] bg-white p-3.5 shadow-sm">
              <p className="text-xs font-semibold text-[#55614F]">Done</p>
              <p className="mt-1 text-2xl font-bold text-[#2F5A2A]">{summary.doneCount}</p>
            </div>
            <div className="rounded-2xl border border-[#DDD7C9] bg-white p-3.5 shadow-sm">
              <p className="text-xs font-semibold text-[#55614F]">Next</p>
              <p className="mt-1 text-2xl font-bold text-[#222B1E]">{summary.nextTime}</p>
            </div>
          </div>

          {/* Filter chips */}
          <div className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`kc-hub-tap min-h-[44px] rounded-full px-4 text-sm font-semibold ${
                  filter === f.id
                    ? 'bg-[#46533D] text-[#F5F3EF]'
                    : 'border border-[#DDD7C9] bg-white text-[#222B1E] hover:bg-[#EDEAE2]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading ? (
            <HubLoadingScreen variant="driver" compact label="Loading trips…" />
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#DDD7C9] bg-white px-5 py-10 text-center shadow-sm">
              <h2 className="text-lg font-bold text-[#222B1E]">
                {filter === 'today' ? 'No trips today' : `No ${filter} trips`}
              </h2>
              <p className="mx-auto mt-1 max-w-xs text-sm text-[#4C5846]">
                {filter === 'today'
                  ? 'You are all clear for today. Check Upcoming or My calendar for later trips.'
                  : 'Assigned trips matching this filter will appear here.'}
              </p>
              {filter === 'today' && (
                <button
                  type="button"
                  onClick={() => setFilter('upcoming')}
                  className="kc-hub-tap mt-4 min-h-[44px] rounded-xl bg-[#46533D] px-5 text-sm font-semibold text-[#F5F3EF]"
                >
                  View upcoming trips
                </button>
              )}
            </div>
          ) : (
            <ul className="space-y-3">
              {filtered.map((b) => {
                const nav = mapsUrl(b.pickup_address)
                const guests = b.guest_count ?? b.passenger_count
                const trip = b.trip_status || 'scheduled'
                return (
                  <li
                    key={b.id}
                    className="rounded-2xl border border-[#DDD7C9] bg-white p-4 shadow-sm space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-wide text-[#55614F]">
                          {b.booking_date} · {b.start_time.slice(0, 5)}
                        </p>
                        <h2 className="mt-0.5 text-base font-bold text-[#222B1E]">
                          {b.tour?.name || 'Private experience'}
                        </h2>
                        <p className="text-sm text-[#4C5846]">
                          {b.client_name}
                          {guests ? ` · ${guests} guest${guests === 1 ? '' : 's'}` : ''}
                          {b.vehicle?.name ? ` · ${b.vehicle.name}` : ''}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                          trip === 'completed'
                            ? 'bg-[#E3EEDD] text-[#2F5A2A]'
                            : trip === 'in_progress'
                            ? 'bg-[#F6EBD3] text-[#6E4E12]'
                            : trip === 'cancelled' || b.status === 'cancelled'
                            ? 'bg-[#F7E1DC] text-[#8E2F22]'
                            : 'bg-[#EDEAE2] text-[#3A4533]'
                        }`}
                      >
                        {trip.replace('_', ' ')}
                      </span>
                    </div>

                    {b.pickup_address && (
                      <p className="text-sm text-[#2E382A]">
                        <span className="font-semibold text-[#222B1E]">Pickup:</span> {b.pickup_address}
                      </p>
                    )}

                    {b.client_phone && (
                      <p className="text-sm text-[#2E382A]">
                        <span className="font-semibold text-[#222B1E]">Client phone:</span>{' '}
                        <a
                          href={`tel:${b.client_phone}`}
                          className="inline-flex min-h-[44px] items-center underline decoration-[#B08D57] underline-offset-2"
                        >
                          {b.client_phone}
                        </a>
                      </p>
                    )}

                    {b.special_requests && (
                      <p className="rounded-xl bg-[#F5F3EF] px-3 py-2 text-xs text-[#3A4533]">
                        <strong>Note:</strong> {b.special_requests}
                      </p>
                    )}

                    {editId === b.id ? (
                      <div className="rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] p-3 space-y-2.5">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <label className="text-xs font-semibold text-[#222B1E]">
                            New date
                            <input
                              type="date"
                              value={editDate}
                              onChange={(e) => setEditDate(e.target.value)}
                              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDD7C9] bg-white px-3 text-sm"
                            />
                          </label>
                          <label className="text-xs font-semibold text-[#222B1E]">
                            New time
                            <input
                              type="time"
                              value={editTime}
                              onChange={(e) => setEditTime(e.target.value)}
                              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDD7C9] bg-white px-3 text-sm"
                            />
                          </label>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              if (!accessToken) return
                              try {
                                await driverUpdateBookingAuth(accessToken, {
                                  booking_id: b.id,
                                  booking_date: editDate,
                                  start_time: editTime,
                                })
                                setEditId(null)
                                showToast('Trip rescheduled')
                                reloadCurrent()
                              } catch (err) {
                                setError(err instanceof Error ? err.message : 'Reschedule failed')
                              }
                            }}
                            className="kc-hub-tap min-h-[44px] rounded-xl bg-[#46533D] px-4 text-sm font-semibold text-[#F5F3EF]"
                          >
                            Save time
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditId(null)}
                            className="kc-hub-tap min-h-[44px] rounded-xl border border-[#DDD7C9] bg-white px-4 text-sm font-semibold text-[#222B1E]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {nav && (
                          <a
                            href={nav}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="kc-hub-tap inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#CFC8B7] bg-[#F5F3EF] px-4 text-sm font-semibold text-[#222B1E]"
                          >
                            Navigate
                          </a>
                        )}
                        {trip === 'scheduled' && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!accessToken) return
                              try {
                                await driverUpdateBookingAuth(accessToken, {
                                  booking_id: b.id,
                                  trip_status: 'in_progress',
                                })
                                showToast('Trip started')
                                reloadCurrent()
                              } catch (err) {
                                setError(err instanceof Error ? err.message : 'Could not start trip')
                              }
                            }}
                            className="kc-hub-tap min-h-[44px] rounded-xl bg-[#46533D] px-4 text-sm font-semibold text-[#F5F3EF]"
                          >
                            Start trip
                          </button>
                        )}
                        {trip === 'in_progress' && (
                          <button
                            type="button"
                            onClick={async () => {
                              if (!accessToken) return
                              try {
                                await driverUpdateBookingAuth(accessToken, {
                                  booking_id: b.id,
                                  trip_status: 'completed',
                                })
                                showToast('Trip completed')
                                reloadCurrent()
                              } catch (err) {
                                setError(err instanceof Error ? err.message : 'Could not complete trip')
                              }
                            }}
                            className="kc-hub-tap min-h-[44px] rounded-xl bg-[#2F5A2A] px-4 text-sm font-semibold text-white"
                          >
                            Complete trip
                          </button>
                        )}
                        {trip !== 'completed' && b.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditId(b.id)
                              setEditDate(b.booking_date)
                              setEditTime(b.start_time.slice(0, 5))
                            }}
                            className="kc-hub-tap min-h-[44px] rounded-xl border border-[#DDD7C9] bg-white px-4 text-sm font-semibold text-[#222B1E]"
                          >
                            Reschedule
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {hubTab === 'calendar' && (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#55614F]">
              Availability & schedule
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#222B1E] lg:text-3xl">
              My calendar
            </h1>
          </div>

          <div className="rounded-2xl border border-[#DDD7C9] bg-white px-1.5 py-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between px-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setCalCursor(new Date(calYear, calMonth - 1, 1))}
                className="kc-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDD7C9] text-sm font-bold text-[#222B1E]"
              >
                ←
              </button>
              <h2 className="text-base font-bold text-[#222B1E]">
                {calCursor.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })}
              </h2>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setCalCursor(new Date(calYear, calMonth + 1, 1))}
                className="kc-hub-tap flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDD7C9] text-sm font-bold text-[#222B1E]"
              >
                →
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-xs font-bold text-[#55614F]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1.5">
                  {d}
                </div>
              ))}
            </div>

            {/* Each cell >= 44px wide & tall even at 360px viewport */}
            <div className="grid grid-cols-7 gap-0">
              {calCells.map((cell, idx) => {
                if (!cell.date || !cell.day) {
                  return <div key={`empty-${idx}`} className="min-h-[44px]" />
                }
                const count = (byDate.get(cell.date) || []).length
                const blocked = blockedByDate.has(cell.date)
                const isSelected = selectedDay === cell.date
                return (
                  <button
                    key={cell.date}
                    type="button"
                    onClick={() => setSelectedDay(cell.date)}
                    className={`kc-hub-tap flex min-h-[46px] min-w-[44px] flex-col items-center justify-center rounded-xl text-sm font-semibold ${
                      isSelected
                        ? 'bg-[#46533D] text-[#F5F3EF]'
                        : blocked
                        ? 'bg-[#F7E1DC] text-[#8E2F22]'
                        : count > 0
                        ? 'bg-[#E7E3D6] text-[#222B1E]'
                        : 'text-[#222B1E] hover:bg-[#F5F3EF]'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {count > 0 && (
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isSelected ? 'bg-[#EDEAE2]' : 'bg-[#46533D]'
                        }`}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {selectedDay && (
            <div className="rounded-2xl border border-[#DDD7C9] bg-white p-4 shadow-sm space-y-3">
              <h3 className="text-base font-bold text-[#222B1E]">
                Trips on {selectedDay}
              </h3>
              {dayTrips.length === 0 ? (
                <p className="text-sm text-[#4C5846]">No trips scheduled on this day.</p>
              ) : (
                <ul className="space-y-2">
                  {dayTrips.map((t) => (
                    <li
                      key={t.id}
                      className="rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] p-3 text-sm"
                    >
                      <p className="font-bold text-[#222B1E]">
                        {t.start_time.slice(0, 5)} · {t.tour?.name || 'Private tour'}
                      </p>
                      <p className="text-[#4C5846]">
                        {t.client_name}
                        {t.pickup_address ? ` · ${t.pickup_address}` : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Block time form */}
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!accessToken || !blockDate) return
              setError(null)
              try {
                await driverBlockSlotAuth(accessToken, {
                  unavailable_date: blockDate,
                  start_time: blockTime || undefined,
                  reason: blockReason || undefined,
                })
                setBlockDate('')
                setBlockTime('')
                setBlockReason('')
                showToast('Time blocked')
                reloadCurrent()
              } catch (err) {
                setError(err instanceof Error ? err.message : 'Could not block slot')
              }
            }}
            className="rounded-2xl border border-[#DDD7C9] bg-white p-4 shadow-sm space-y-3"
          >
            <h3 className="text-base font-bold text-[#222B1E]">Block time off</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="text-xs font-semibold text-[#222B1E]">
                Date
                <input
                  type="date"
                  required
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-[#222B1E]">
                Start time (optional)
                <input
                  type="time"
                  value={blockTime}
                  onChange={(e) => setBlockTime(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 text-sm"
                />
              </label>
              <label className="text-xs font-semibold text-[#222B1E]">
                Reason
                <input
                  type="text"
                  placeholder="Personal / maintenance"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 text-sm"
                />
              </label>
            </div>
            <button
              type="submit"
              className="kc-hub-tap min-h-[46px] rounded-xl bg-[#46533D] px-5 text-sm font-semibold text-[#F5F3EF]"
            >
              Block time
            </button>

            {unavailable.length > 0 && (
              <ul className="space-y-2 pt-2">
                {unavailable.map((u) => (
                  <li
                    key={u.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 py-2 text-sm"
                  >
                    <span>
                      <strong>{u.unavailable_date}</strong>
                      {u.start_time ? ` · ${u.start_time.slice(0, 5)}` : ' · Full day'}
                      {u.reason ? ` — ${u.reason}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!accessToken) return
                        try {
                          await driverUnblockAuth(accessToken, u.id)
                          showToast('Unblocked')
                          reloadCurrent()
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Could not unblock')
                        }
                      }}
                      className="kc-hub-tap min-h-[44px] rounded-lg px-3 text-xs font-semibold text-[#8E2F22] hover:bg-[#F7E1DC]"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </form>
        </div>
      )}

      {hubTab === 'profile' && (
        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#55614F]">
              Account & settings
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#222B1E] lg:text-3xl">
              Driver profile
            </h1>
          </div>

          <form
            onSubmit={onSaveProfile}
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
              Languages (comma-separated)
              <input
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="English, Afrikaans"
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 font-normal"
              />
            </label>
            <label className="block text-sm font-semibold text-[#222B1E]">
              Years of experience
              <input
                type="number"
                min={0}
                value={years}
                onChange={(e) => setYears(e.target.value)}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 font-normal"
              />
            </label>
            <label className="block text-sm font-semibold text-[#222B1E]">
              Bio
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] p-3 font-normal"
              />
            </label>
            <label className="block text-sm font-semibold text-[#222B1E]">
              Photo URL
              <input
                type="url"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://…"
                className="mt-1 min-h-[48px] w-full rounded-xl border border-[#DDD7C9] bg-[#F5F3EF] px-3 font-normal"
              />
            </label>
            <button
              type="submit"
              disabled={profileSaving}
              className="kc-hub-tap min-h-[48px] rounded-xl bg-[#46533D] px-6 text-sm font-semibold text-[#F5F3EF] disabled:opacity-60"
            >
              {profileSaving ? 'Saving…' : 'Save profile'}
            </button>
          </form>

          <AddToHomeScreenRow appName={KHAYRCAPE_APP_NAMES.driver} />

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
    </HubShell>
  )
}

export default function DriverSchedulePage() {
  return (
    <RequireAuth roles={['driver', 'admin']}>
      <DriverHubInner />
    </RequireAuth>
  )
}
