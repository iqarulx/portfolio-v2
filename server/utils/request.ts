import type { H3Event } from 'h3'

export function clientIp(event: H3Event): string {
  const h = (n: string) => getRequestHeader(event, n)
  const raw = h('x-vercel-forwarded-for') || h('x-real-ip') || h('x-forwarded-for') || event.node.req.socket.remoteAddress || ''
  return raw.split(',')[0].trim().replace(/^::ffff:/, '')
}

const isPrivate = (ip: string) =>
  !ip || ip === '::1' || ip === '127.0.0.1' || /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })

export async function geoLookup(event: H3Event, ip: string) {
  const code = getRequestHeader(event, 'x-vercel-ip-country')
  if (code) {
    const city = getRequestHeader(event, 'x-vercel-ip-city')
    let name = code
    try { name = countryNames.of(code) || code } catch {}
    return {
      country: name,
      countryCode: code,
      city: city ? decodeURIComponent(city) : '',
      region: decodeURIComponent(getRequestHeader(event, 'x-vercel-ip-country-region') || ''),
    }
  }
  if (isPrivate(ip)) return { country: 'Local', countryCode: '', city: '', region: '' }
  try {
    const r: any = await $fetch(`https://ipwho.is/${ip}`, { timeout: 3500 })
    if (r?.success) return { country: r.country || '', countryCode: r.country_code || '', city: r.city || '', region: r.region || '' }
  } catch {}
  return { country: 'Unknown', countryCode: '', city: '', region: '' }
}

export function parseUA(ua = '') {
  const browser =
    /edg\//i.test(ua) ? 'Edge' :
    /opr\/|opera/i.test(ua) ? 'Opera' :
    /chrome|crios/i.test(ua) ? 'Chrome' :
    /firefox|fxios/i.test(ua) ? 'Firefox' :
    /safari/i.test(ua) ? 'Safari' : 'Other'
  const os =
    /windows/i.test(ua) ? 'Windows' :
    /android/i.test(ua) ? 'Android' :
    /iphone|ipad|ios/i.test(ua) ? 'iOS' :
    /mac os/i.test(ua) ? 'macOS' :
    /linux/i.test(ua) ? 'Linux' : 'Other'
  const device = /mobile|iphone|android.*mobile/i.test(ua) ? 'Mobile' : /ipad|tablet/i.test(ua) ? 'Tablet' : 'Desktop'
  const bot = /bot|crawl|spider|slurp|preview|headless/i.test(ua)
  return { browser, os, device, bot }
}
