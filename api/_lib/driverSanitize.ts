/**
 * Drivers must never see prices, booking totals, discounts, or earnings fields.
 * Strip every monetary field from driver-facing booking payloads at the API boundary.
 */
const FORBIDDEN_DRIVER_PRICE_KEYS = new Set([
  'grand_total_cents',
  'final_price_cents',
  'driver_earnings_cents',
  'subtotal_cents',
  'discount_cents',
  'total_cents',
  'price_cents',
  'amount_cents',
  'deposit_cents',
  'balance_cents',
  'refund_amount_cents',
  'total_zar',
  'price_zar',
  'grand_total',
  'final_price',
])

export function sanitizeDriverBooking<T extends Record<string, unknown>>(
  booking: T
): Omit<
  T,
  | 'grand_total_cents'
  | 'final_price_cents'
  | 'driver_earnings_cents'
  | 'subtotal_cents'
  | 'discount_cents'
  | 'total_cents'
  | 'price_cents'
  | 'amount_cents'
  | 'deposit_cents'
  | 'balance_cents'
  | 'refund_amount_cents'
  | 'total_zar'
  | 'price_zar'
  | 'grand_total'
  | 'final_price'
> {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(booking)) {
    if (FORBIDDEN_DRIVER_PRICE_KEYS.has(k)) continue
    if (/(?:^|_)(?:price|total|amount|earnings|discount|subtotal|deposit|balance|fee|cost)(?:$|_)/i.test(k)) {
      continue
    }
    out[k] = v
  }
  return out as ReturnType<typeof sanitizeDriverBooking<T>>
}

export function sanitizeDriverBookings<T extends Record<string, unknown>>(
  bookings: T[]
) {
  return bookings.map((b) => sanitizeDriverBooking(b))
}
