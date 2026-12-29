// Publishing our own empty rules prevents Speed Brain from injecting its Worker-incompatible prefetch.
export const rulesPath = '/navigation-rules.json'
export const pageHeaders = { 'Cache-Control': 'public, max-age=60' }
const feed = { 'X-Robots-Tag': 'noindex' }
const recent = { ...feed, 'Content-Type': 'application/json' }
export const headers = {
  '/*': { 'Speculation-Rules': '"' + rulesPath + '"' },
  [rulesPath]: {
    'Content-Type': 'application/speculationrules+json',
    'Cache-Control': 'public, max-age=86400',
    'X-Robots-Tag': 'noindex',
  },
  '/*-en/': pageHeaders,
  '/*-tr/': pageHeaders,
  '/assets/*': { 'Cache-Control': 'public, max-age=3600' },
  '/recents': recent,
  '/recents.json': feed,
  '/search.json': feed,
  '/search.tr.json': feed,
  '/en/recents': recent,
  '/en/recents.json': feed,
  '/en/search.json': feed,
}
