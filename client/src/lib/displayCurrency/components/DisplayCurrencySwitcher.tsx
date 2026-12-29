import { useId } from 'react'
import { HiOutlineChevronDown } from 'react-icons/hi'
import { useDisplayCurrency } from '../DisplayCurrencyContext'
import { DISPLAY_CURRENCIES, type DisplayCurrencyCode } from '../types'

type Props = {
  className?: string
  /** Smaller control for mobile sticky bar */
  compact?: boolean
  id?: string
}

export default function DisplayCurrencySwitcher({
  className = '',
  compact = false,
  id,
}: Props) {
  const autoId = useId()
  const selectId = id ?? autoId
  const { currency, setCurrency, fxRatesAvailable } = useDisplayCurrency()

  if (!fxRatesAvailable) return null

  return (
    <label
      className={`relative inline-flex items-center shrink-0 ${className}`}
      htmlFor={selectId}
    >
      <span className="sr-only">Display currency</span>
      <select
        id={selectId}
        value={currency}
        onChange={(e) => setCurrency(e.target.value as DisplayCurrencyCode)}
        className={
          compact
            ? 'min-h-11 text-xs font-semibold text-brand-green bg-white border border-brand-green/25 rounded-lg pl-2.5 pr-6 cursor-pointer max-w-[5.5rem] appearance-none'
            : 'text-xs font-semibold text-brand-green bg-white/90 border border-brand-cream-dark rounded-lg pl-2 pr-6 py-1.5 cursor-pointer shadow-sm appearance-none'
        }
        aria-label="Display currency"
      >
        {DISPLAY_CURRENCIES.map((code) => (
          <option key={code} value={code}>
            {code}
          </option>
        ))}
      </select>
      <HiOutlineChevronDown
        className={`pointer-events-none absolute text-current ${
          compact ? 'right-1 size-3' : 'right-1.5 size-3.5'
        }`}
        aria-hidden
      />
    </label>
  )
}
