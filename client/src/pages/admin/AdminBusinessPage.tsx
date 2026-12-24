import { useEffect, useState } from 'react'
import { RequireAuth } from '../../components/RequireAuth'
import { HubShell, type HubNavItem } from '../../components/hub/HubShell'
import { useAuth } from '../../lib/auth'
import {
  fetchAdminPricing,
  type Tour,
  type Vehicle,
} from '../../lib/bookingApi'
import { KHAYRCAPE_HUB_HOSTS } from '../../lib/hubConfig'
import type { BookingSettings } from '../../lib/pricing'
import type { AdminTabId } from './adminShared'
import TodayTab from './tabs/TodayTab'
import PricingTab from './tabs/PricingTab'
import TemplatesTab from './tabs/TemplatesTab'
import QuotesTab from './tabs/QuotesTab'
import InvoicesTab from './tabs/InvoicesTab'
import DiscountsTab from './tabs/DiscountsTab'
import ContentTab from './tabs/ContentTab'
import PdfTemplatesTab from './tabs/PdfTemplatesTab'
import ReportsTab from './tabs/ReportsTab'
import SettingsTab from './tabs/SettingsTab'
import DriversTab from './tabs/DriversTab'
import TripsTab from './tabs/TripsTab'
import CalendarTab from './tabs/CalendarTab'
import CustomersTab from './tabs/CustomersTab'

function AdminBusinessInner() {
  const { accessToken, signOut, profile, user } = useAuth()
  const pin = accessToken || ''
  const [activeTab, setActiveTab] = useState<AdminTabId>('today')
  const [tours, setTours] = useState<Tour[]>([])
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [settings, setSettings] = useState<BookingSettings>({
    max_guests_default: 5,
    allow_larger_groups: false,
  })
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2200)
  }

  useEffect(() => {
    if (!pin) return
    let cancelled = false
    fetchAdminPricing(pin)
      .then((data) => {
        if (cancelled) return
        setError(null)
        setTours(data.tours)
        setVehicles(data.vehicles)
        setSettings(data.settings)
      })
      .catch((e) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Failed to load pricing')
      })
    return () => {
      cancelled = true
    }
  }, [pin])

  const onSaved = () => showToast('Changes saved')

  const icoHome = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  )
  const icoCar = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2" />
      <circle cx="6.5" cy="16.5" r="2.5" />
      <circle cx="16.5" cy="16.5" r="2.5" />
    </svg>
  )
  const icoCal = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
  const icoUsers = (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
  const icoDoc = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  )
  const icoGear = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09c-.66 0-1.25.4-1.51 1z" />
    </svg>
  )
  const icoOut = (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )

  const mobileTabs: HubNavItem[] = [
    { id: 'today', label: 'Today', icon: icoHome },
    { id: 'trips', label: 'Trips', icon: icoCar },
    { id: 'calendar', label: 'Calendar', icon: icoCal },
    { id: 'customers', label: 'Customers', icon: icoUsers },
  ]

  const secondaryItems: HubNavItem[] = [
    // Operations
    { id: 'drivers', label: 'Drivers', icon: icoUsers, group: 'Operations' },
    { id: 'driver-schedule', label: 'Driver schedule', icon: icoCar, to: '/driver', group: 'Operations' },
    // Sales
    { id: 'quotes', label: 'Quotes', icon: icoDoc, group: 'Sales' },
    { id: 'invoices', label: 'Invoices', icon: icoDoc, group: 'Sales' },
    { id: 'discounts', label: 'Discounts', icon: icoDoc, group: 'Sales' },
    { id: 'reports', label: 'Reports', icon: icoDoc, group: 'Sales' },
    // Catalogue
    { id: 'pricing', label: 'Pricing', icon: icoDoc, group: 'Catalogue' },
    { id: 'templates', label: 'Experience Templates', icon: icoDoc, group: 'Catalogue' },
    { id: 'content', label: 'Experience Content', icon: icoDoc, group: 'Catalogue' },
    { id: 'pdf', label: 'PDF Templates', icon: icoDoc, group: 'Catalogue' },
    // Settings
    { id: 'settings', label: 'Settings', icon: icoGear, group: 'Settings' },
  ]

  const moreItems: HubNavItem[] = [
    ...secondaryItems,
    {
      id: 'signout',
      label: 'Sign out',
      icon: icoOut,
      onClick: () => signOut(),
      danger: true,
      group: 'Account',
    },
  ]

  const sidebarItems: HubNavItem[] = [
    { id: 'today', label: 'Today', icon: icoHome, group: 'Operations' },
    { id: 'trips', label: 'Trips', icon: icoCar, group: 'Operations' },
    { id: 'calendar', label: 'Calendar', icon: icoCal, group: 'Operations' },
    { id: 'customers', label: 'Customers', icon: icoUsers, group: 'Operations' },
    ...secondaryItems,
  ]

  const adminName = profile?.full_name || user?.email || 'Admin'

  return (
    <HubShell
      hubLabel="Admin"
      hostLabel={KHAYRCAPE_HUB_HOSTS.admin}
      userName={adminName}
      userSubtitle="KhayrCape admin"
      tabs={mobileTabs}
      activeTabId={activeTab}
      onSelectTab={(id) => setActiveTab(id as AdminTabId)}
      sidebarItems={sidebarItems}
      moreItems={moreItems}
      onSignOut={() => signOut()}
      toastMessage={toast}
    >
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          {error}
        </p>
      )}

      {activeTab === 'today' && (
        <TodayTab token={pin} onNavigateTab={(t) => setActiveTab(t)} />
      )}
      {activeTab === 'pricing' && (
        <PricingTab
          pin={pin}
          tours={tours}
          vehicles={vehicles}
          settings={settings}
          setTours={setTours}
          setVehicles={setVehicles}
          setSettings={setSettings}
          onSaved={onSaved}
        />
      )}
      {activeTab === 'templates' && (
        <TemplatesTab
          pin={pin}
          tours={tours}
          setTours={setTours}
          onSaved={onSaved}
        />
      )}
      {activeTab === 'quotes' && (
        <QuotesTab pin={pin} tours={tours} vehicles={vehicles} />
      )}
      {activeTab === 'invoices' && <InvoicesTab pin={pin} />}
      {activeTab === 'discounts' && <DiscountsTab pin={pin} />}
      {activeTab === 'content' && (
        <ContentTab
          pin={pin}
          tours={tours}
          setTours={setTours}
          onSaved={onSaved}
        />
      )}
      {activeTab === 'pdf' && <PdfTemplatesTab pin={pin} />}
      {activeTab === 'reports' && <ReportsTab pin={pin} />}
      {activeTab === 'drivers' && <DriversTab token={pin} />}
      {activeTab === 'trips' && <TripsTab token={pin} />}
      {activeTab === 'calendar' && (
        <CalendarTab
          token={pin}
          onOpenTrips={() => setActiveTab('trips')}
        />
      )}
      {activeTab === 'customers' && <CustomersTab token={pin} />}
      {activeTab === 'settings' && <SettingsTab pin={pin} />}
    </HubShell>
  )
}

export default function AdminBusinessPage() {
  return (
    <RequireAuth roles={['admin']}>
      <AdminBusinessInner />
    </RequireAuth>
  )
}
