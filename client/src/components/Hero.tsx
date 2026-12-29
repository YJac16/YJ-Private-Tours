import { Link } from 'react-router-dom'
import { HiOutlineCalendar } from 'react-icons/hi'
import { FaWhatsapp } from 'react-icons/fa'
import PublicHeroFromPrice from '../lib/displayCurrency/components/PublicHeroFromPrice'
import { WA_PHONE_E164 } from '../lib/whatsappLinks'

const HERO_WA_HREF = `https://wa.me/${WA_PHONE_E164}`

/**
 * Direction A "Hub calm": split hero on a cream ground, so the headline, price
 * and buttons sit beside (desktop) or below (phone) the photo instead of on it.
 */
export default function Hero() {
  return (
    <section id="hero" className="bg-brand-cream px-4 pt-6 pb-10 md:pt-14 md:pb-18">
      <div className="max-w-6xl mx-auto grid gap-6 md:grid-cols-[1.05fr_1fr] md:gap-14 md:items-center">
        <div className="order-1 md:order-2">
          <img
            src="/opt/cape-town-banner-800.webp"
            srcSet="/opt/cape-town-banner-480.webp 480w, /opt/cape-town-banner-800.webp 800w, /opt/cape-town-banner-1200.webp 1200w"
            sizes="(min-width: 768px) 46vw, 92vw"
            width={1200}
            height={800}
            alt="Aerial view of Cape Town, Table Mountain and the stadium on the Atlantic coast"
            fetchPriority="high"
            decoding="async"
            className="w-full aspect-16/10 md:aspect-[5/4.4] object-cover rounded-[20px] md:rounded-[28px] shadow-[0_18px_40px_-24px_rgba(34,43,30,0.45)]"
          />
        </div>
        <div className="order-2 md:order-1 text-left">
          <p className="mb-3 text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-[#7A5E2E]">
            Cape Town · Western Cape
          </p>
          <h1 className="text-[2.1rem] sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight text-[#222B1E] leading-[1.08] mb-3 sm:mb-4">
            Private &amp; Muslim-Friendly Tours of Cape Town
          </h1>
          <p className="text-lg sm:text-xl text-[#222B1E] font-semibold mb-1.5">
            Private Journeys, Thoughtfully Guided.
          </p>
          <p className="text-base sm:text-lg text-[#3E4A38] mb-5 leading-relaxed max-w-xl">
            Relaxed, cultural and scenic experiences for you and your group.
          </p>
          <div className="inline-block w-full sm:w-auto text-sm sm:text-base text-brand-green mb-5 rounded-2xl border border-[#DDD7C9] bg-white px-4 py-3 shadow-sm">
            <PublicHeroFromPrice />
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <Link
              to="/book"
              className="inline-flex items-center justify-center gap-2 px-6 min-h-12 bg-brand-green hover:bg-brand-green-dark text-brand-cream font-semibold rounded-xl transition-colors shadow-sm active:scale-[0.98] w-full sm:w-auto sm:min-w-44"
            >
              <HiOutlineCalendar className="text-xl shrink-0" aria-hidden />
              Book a Tour
            </Link>
            <a
              href={HERO_WA_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 min-h-12 bg-white hover:bg-brand-cream-light text-brand-green font-semibold rounded-xl transition-colors border border-[#CFC8B7] active:scale-[0.98] w-full sm:w-auto sm:min-w-44"
            >
              <FaWhatsapp className="text-xl shrink-0 text-[#128C3E]" aria-hidden />
              WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
