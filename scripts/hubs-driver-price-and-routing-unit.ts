/**
 * KhayrCape hubs unit tests:
 * 1. Drivers never see prices or booking totals (API sanitizer + DriverSchedulePage + api/driver.ts).
 * 2. Shared login role routing (hubForRole) routes client/driver/admin safely.
 * 3. Swappable hub host and app-name constants exist.
 *
 * Run: npx tsx scripts/hubs-driver-price-and-routing-unit.ts
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { sanitizeDriverBooking, sanitizeDriverBookings } from '../api/_lib/driverSanitize.js'
import {
  hubForRole,
  KHAYRCAPE_APP_NAMES,
  KHAYRCAPE_HUB_HOSTS,
} from '../client/src/lib/hubConfig.js'

// 1. API sanitizer strips every monetary field
const rawBooking = {
  id: 'bk_1',
  booking_date: '2026-12-24',
  start_time: '09:00',
  status: 'confirmed',
  trip_status: 'scheduled',
  client_name: 'Example Client',
  pickup_address: 'V&A Waterfront',
  grand_total_cents: 450000,
  final_price_cents: 450000,
  driver_earnings_cents: 120000,
  subtotal_cents: 500000,
  discount_cents: 50000,
  refund_amount_cents: 0,
  custom_price_override: 999,
}

const sanitized = sanitizeDriverBooking(rawBooking) as Record<string, unknown>
assert.equal(sanitized.id, 'bk_1')
assert.equal(sanitized.client_name, 'Example Client')
assert.equal(sanitized.pickup_address, 'V&A Waterfront')
for (const forbidden of [
  'grand_total_cents',
  'final_price_cents',
  'driver_earnings_cents',
  'subtotal_cents',
  'discount_cents',
  'refund_amount_cents',
  'custom_price_override',
]) {
  assert.equal(forbidden in sanitized, false, `Expected ${forbidden} to be stripped from driver booking`)
}

const list = sanitizeDriverBookings([rawBooking])
assert.equal(list.length, 1)
assert.equal('grand_total_cents' in list[0], false)

// 2. Static guard on DriverSchedulePage.tsx and api/driver.ts
const driverPageSrc = readFileSync(
  resolve(process.cwd(), 'client/src/pages/DriverSchedulePage.tsx'),
  'utf8'
)
assert.equal(driverPageSrc.includes('formatZar'), false, 'DriverSchedulePage must not import or call formatZar')
assert.equal(driverPageSrc.includes('grand_total_cents'), false, 'DriverSchedulePage must not reference grand_total_cents')
assert.equal(driverPageSrc.includes('final_price_cents'), false, 'DriverSchedulePage must not reference final_price_cents')
assert.equal(driverPageSrc.includes('driver_earnings_cents'), false, 'DriverSchedulePage must not reference driver_earnings_cents')

const driverApiSrc = readFileSync(
  resolve(process.cwd(), 'api/driver.ts'),
  'utf8'
)
assert.equal(driverApiSrc.includes('grand_total_cents'), false, 'api/driver.ts must not select grand_total_cents')
assert.equal(driverApiSrc.includes('final_price_cents'), false, 'api/driver.ts must not select final_price_cents')
assert.equal(driverApiSrc.includes('driver_earnings_cents'), false, 'api/driver.ts must not select driver_earnings_cents')

// 3. Shared login role routing
assert.equal(hubForRole('client', '/'), '/account')
assert.equal(hubForRole('client', '/login'), '/account')
assert.equal(hubForRole('client', '/account/bookings/123'), '/account/bookings/123')
assert.equal(hubForRole('client', '/driver'), '/account')
assert.equal(hubForRole('client', '/admin/pricing'), '/account')
assert.equal(hubForRole('driver', '/'), '/driver')
assert.equal(hubForRole('driver', '/account'), '/driver')
assert.equal(hubForRole('driver', '/admin/pricing'), '/driver')
assert.equal(hubForRole('admin', '/'), '/admin/pricing')
assert.equal(hubForRole('admin', '/admin/pricing'), '/admin/pricing')

// 4. Swappable constants
assert.equal(KHAYRCAPE_HUB_HOSTS.portal, 'portal.khayrcapeexperiences.com')
assert.equal(KHAYRCAPE_HUB_HOSTS.admin, 'admin.khayrcapeexperiences.com')
assert.equal(KHAYRCAPE_APP_NAMES.client, 'KhayrCape Clients')

// 5. KC admin opens on Today home
const adminBizSrc = readFileSync(
  resolve(process.cwd(), 'client/src/pages/admin/AdminBusinessPage.tsx'),
  'utf8'
)
assert.equal(adminBizSrc.includes("useState<AdminTabId>('today')"), true, 'AdminBusinessPage must open on today home')

console.log('hubs-driver-price-and-routing-unit: ok')
