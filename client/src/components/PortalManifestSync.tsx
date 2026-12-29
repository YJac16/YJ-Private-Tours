import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

type Portal = 'admin' | 'client' | null

function portalForPath(pathname: string): Portal {
  const p = pathname.replace(/\/+$/, '') || '/'
  if (p === '/admin' || p.startsWith('/admin/')) return 'admin'
  if (
    p === '/account' ||
    p.startsWith('/account/') ||
    p === '/driver' ||
    p.startsWith('/driver/')
  ) {
    return 'client'
  }
  return null
}

function setMeta(name: string, content: string | null) {
  const existing = document.head.querySelector<HTMLMetaElement>(
    `meta[name="${name}"]`
  )
  if (content === null) {
    existing?.remove()
    return
  }
  const meta = existing ?? document.createElement('meta')
  meta.name = name
  meta.content = content
  if (!existing) document.head.appendChild(meta)
}

/**
 * Keeps the manifest in sync during client-side navigation. The inline script in
 * index.html does the same on first load. Public pages never carry a manifest.
 */
export default function PortalManifestSync() {
  const { pathname } = useLocation()
  useEffect(() => {
    const portal = portalForPath(pathname)
    const links = Array.from(
      document.head.querySelectorAll<HTMLLinkElement>('link[rel="manifest"]')
    )
    if (!portal) {
      links.forEach((l) => l.remove())
      setMeta('apple-mobile-web-app-capable', null)
      setMeta('mobile-web-app-capable', null)
      setMeta('apple-mobile-web-app-title', null)
      setMeta('apple-mobile-web-app-status-bar-style', null)
    } else {
      const href = `/manifests/${portal}.webmanifest`
      const [first, ...extra] = links
      extra.forEach((l) => l.remove())
      const link = first ?? document.createElement('link')
      link.rel = 'manifest'
      if (link.getAttribute('href') !== href) link.setAttribute('href', href)
      if (!first) document.head.appendChild(link)
      setMeta('apple-mobile-web-app-capable', 'yes')
      setMeta('mobile-web-app-capable', 'yes')
      setMeta(
        'apple-mobile-web-app-title',
        portal === 'admin' ? 'KC Admin' : 'KC Clients'
      )
      setMeta('apple-mobile-web-app-status-bar-style', 'default')
    }
    const apple = document.head.querySelector<HTMLLinkElement>(
      'link[rel="apple-touch-icon"]'
    )
    if (apple) {
      apple.href = portal
        ? `/icons/${portal}-apple-180.png`
        : '/apple-touch-icon.png'
    }
  }, [pathname])
  return null
}
