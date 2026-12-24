# KhayrCape card and admin mockups

Static preview only. Every page has `noindex`. No app code, config, deploys or service worker.

## Files
- `card.html`: digital card at `/card`. Logo panel, contact panel, WhatsApp primary button, Call | Email, Save to contacts (vCard data link), Share (WhatsApp share link), Directions | Website. No QR code. It is responsive.
- `card-mobile.html`: same page as `card.html`, for 390px (checked at 360px as well, no horizontal overflow).
- `footer.html`: footer as today, with a small "Admin login" link in the bottom line (44px tap target by padding).
- `admin-login.html`: admin sign in. Eye button (`<button type="button">`, 44x44, `aria-label`, `aria-pressed`). No "Forgot password" or "Create account".
- `loader.html`: animated loader (SVG, opacity/transform only, 1.2 s loop, Replay button, `prefers-reduced-motion` shows the static logo).
- `loader-reduced.html`: forced static fallback with a "Loading" label, for screenshots.
- `assets/base.css`, `assets/mark-cream.png`, `assets/mark-green.png`: shared styles; the mark recoloured from `client/public/logo-vector-no-background.png`.
- `pwa/`: `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (180x180), `admin-login.html` (links manifest, icon and the five meta tags), plus its own `base.css` and `mark-green.png`, so `pwa/` works as a web root on its own. No service worker, so no private data is cached.

## Brand tokens
Green `#46533D` (dark `#3A4533`, light `#5C6B59`), gold `#B08D57` (light `#C9A86C`), cream `#EDEAE2` (light `#F5F3EF`, dark `#E2DED4`). Font stack `Inter, system-ui, ...`: Inter is not self-hosted in the repo, so it only shows where installed; no CDN fonts.

## Placeholders and notes
- `/workspace/khayrcape-card` was not available, so the card look is rebuilt from the description and the repo mark.
- Admin URL `https://admin.khayrcapeexperiences.com/` is proposed, not live.
- PWA name "KhayrCape Admin" / "KC Admin" is a placeholder until Yaseen decides. `start_url` is `/` (admin host home).
- The loader logo never fades out fully: minimum opacity 0.4 at loop end.
- Card buttons carry inline SVG icons (WhatsApp, phone, mail, save, share, map, globe).
- Manifest `start_url` and `scope` are `/` (same-origin).
- Share uses a WhatsApp share link rather than the Web Share API, to keep JS to the eye toggle and the loader Replay button.
- Contact details are the public ones already on the site.
