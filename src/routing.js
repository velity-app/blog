// Only neutral paths from the build manifest reach language negotiation.
export function browserLanguage(header = '') {
  let selected = 'en'
  let best = 0
  for (const entry of header.split(',')) {
    const match = /^\s*(en|tr)(?:-[\w-]+)?\s*(?:;\s*q\s*=\s*(0(?:\.\d+)?|1(?:\.0+)?))?\s*$/i.exec(entry)
    if (!match) continue
    const weight = Number(match[2] ?? 1)
    if (weight > best) {
      selected = match[1].toLowerCase()
      best = weight
    }
  }
  return selected
}

export function resolveLanguage(routes, url, headers) {
  const path = url.pathname.replace(/\/index\.html$/, '/').replace(/\/?$/, '/')
  const variants = routes[path]
  if (!variants) return
  const app = headers.get('user-agent')?.match(/\bVelityBlog\/(en|tr)\b/)?.[1]
  const lang = app || browserLanguage(headers.get('accept-language') || '')
  const target = variants[lang] ?? variants.en
  const responseHeaders = {
    'Cache-Control': 'private, no-store',
    Vary: 'Accept-Language, User-Agent',
  }
  // The mobile announcement sheet validates the original feed URL before marking it read.
  if (app) return { rewrite: target, headers: responseHeaders }
  return { location: target + url.search, headers: responseHeaders }
}
