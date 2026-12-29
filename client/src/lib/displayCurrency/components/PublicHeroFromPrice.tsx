import { siteLowestFromCents } from '../../../data/catalogFloors'
import DisplayCurrencySwitcher from './DisplayCurrencySwitcher'
import { PublicPrice } from './PublicPrice'

type Props = {
  className?: string
}

/** Homepage hero starting price with optional FX line and currency switcher. */
export default function PublicHeroFromPrice({ className = '' }: Props) {
  const cents = siteLowestFromCents()
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 ${className}`}>
      <PublicPrice
        zarCents={cents}
        variant="from-one-guest"
        primaryClassName="font-bold text-[#222B1E]"
        approxClassName="text-xs text-[#4C5846] tabular-nums mt-0.5"
      />
      <DisplayCurrencySwitcher className="text-brand-green" />
    </div>
  )
}
