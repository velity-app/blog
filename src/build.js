import { size, t, pagePath } from '../assets/catalog.js'
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { dirname } from 'node:path'
import { loadPosts, escape as e, root, topics, category } from './content.js'
import { home, article, missing, origin, name, summary } from './site.js'

const posts = loadPosts()
// Only the six articles published before the URL migration need aliases.
const legacy = new Set([
  'baslangic/ilk-adimlar',
  'gizlilik/hesap',
  'gizlilik/oturumlar',
  'mesajlasma/sohbette-arama',
  'paylasim/hikaye',
  'bot/ilk-bot',
])

const routes = new Map(posts.map((p) => [p.path, p]))
const libraries = []
const languages = ['tr', 'en']
const listings = new Map()
for (const lang of languages) {
  const local = posts.filter((p) => p.lang === lang)
  if (!local.length) throw Error('Eksik dil: ' + lang)
  const labels = [...new Set([...Object.keys(topics), ...local.map((p) => p.topic)])]
    .filter((key) => local.some((p) => p.topic === key))
    .map((key) => category(key, lang))
  const l = t(lang)
  for (const c of [{ base: root(lang) }, ...labels]) {
    const group = local.filter((p) => !c.topic || p.topic === c.topic)
    const tracks = c.topic ? [...new Set(group.map((p) => p.series).filter(Boolean))] : []
    const total = Math.ceil(group.length / size)
    for (let n = 1; n <= total; n++) {
      const key = (c.topic || '') + ':' + n
      const variants = listings.get(key) ?? {}
      const url = (i) => pagePath(c.base, i, lang)
      const path = url(n)
      if (routes.has(path)) throw Error('Adres çakışması: ' + path)
      variants[lang] = path
      listings.set(key, variants)
      const title =
        n === 1 ? c.label || name : (c.label ? c.label + ' · ' : '') + l('Sayfa ', 'Page ') + n
      const description =
        (c.topic
          ? (tracks[0]?.title ?? c.label + l(' hakkında tüm yazılar.', ' articles from Velity.'))
          : summary(lang)) + (n > 1 ? ' ' + l('Sayfa ', 'Page ') + n : '')
      const page = {
        ...c,
        lang,
        path,
        variants,
        n,
        total,
        title,
        description,
        prev: n > 1 ? url(n - 1) : null,
        next: n < total ? url(n + 1) : null,
        items: group.slice((n - 1) * size, n * size),
        headings: [{ id: 'main' }, { id: 'library' }],
      }
      routes.set(path, page)
      libraries.push([page, labels, n === 1 ? tracks : []])
    }
  }
}
function verify(file, target) {
  if (!target || !/^(?:https?:\/\/|mailto:|\/[^/]|\/$|#)/.test(target)) {
    throw Error(file + ' → Kökten başlayan bağlantı kullan: ' + target)
  }
  const url = new URL(target, origin + file)
  if (
    url.origin !== origin ||
    [
      '/rss.xml',
      '/en/rss.xml',
      '/sitemap.xml',
      '/recents',
      '/recents.json',
      '/en/recents',
      '/en/recents.json',
    ].includes(url.pathname)
  )
    return
  if (url.pathname.startsWith('/assets/') && existsSync('.' + url.pathname)) return
  const page = routes.get(url.pathname)
  if (
    !page ||
    page.lang !== routes.get(file).lang ||
    (url.hash && !page.headings.some((h) => h.id === url.hash.slice(1)))
  ) {
    throw Error(file + ' → Kırık bağlantı: ' + target)
  }
}
for (const post of posts) {
  verify(post.path, '/assets/' + post.cover + '.webp')
  post.links.forEach((link) => verify(post.path, link))
}

function write(path, content) {
  const out = 'dist' + path + (path.endsWith('/') ? 'index.html' : '')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, content)
}

rmSync('dist', { recursive: true, force: true })
cpSync('assets', 'dist/assets', { recursive: true })
for (const subset of ['latin', 'latin-ext']) {
  cpSync(
    `node_modules/@fontsource-variable/inter/files/inter-${subset}-wght-normal.woff2`,
    `dist/assets/${subset}.woff2`,
  )
}
for (const pkg of ['@fontsource-variable/inter', 'lucide-static']) {
  cpSync(
    'node_modules/' + pkg + '/LICENSE',
    'dist/assets/' + pkg.split('/').at(-1) + '-LICENSE.txt',
  )
}
for (const args of libraries) write(args[0].path, home(...args))
for (const lang of languages) {
  const local = posts.filter((p) => p.lang === lang)
  const base = root(lang)
  for (const post of local) {
    write(post.path, article(post, local))
    if (lang === 'tr' && legacy.has(post.id))
      write(
        '/posts/' + post.id + '/',
        `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="${origin}${post.path}"><title>${e(post.title)}</title><script>location.replace("${post.path}"+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=${post.path}"><a href="${post.path}">${e(post.title)}</a></html>`,
      )
  }
  write(
    base + 'search.json',
    JSON.stringify(
      local.map(
        ({
          id,
          lang,
          path,
          title,
          description,
          topic,
          label,
          cover,
          minutes,
          step,
          section,
          search,
        }) => ({
          id,
          lang,
          path,
          title,
          description,
          topic,
          label,
          cover,
          minutes,
          step,
          section,
          search,
        }),
      ),
    ),
  )
  const recents = JSON.stringify(
    local.slice(0, 10).map(({ path, date, important }) => ({
      seo: path.slice(1, -1),
      url: origin + path,
      date,
      important,
    })),
    null,
    2,
  )
  write(base + 'recents', recents)
  write(base + 'recents.json', recents)
  write(
    base + 'rss.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${name}</title><link>${origin}${base}</link>
<description>${summary(lang)}</description><language>${lang}</language>
${local
  .slice(0, 50)
  .map(
    (p) => `<item><title>${e(p.title)}</title>
<link>${origin}${p.path}</link><guid>${origin}${p.path}</guid>
<description>${e(p.description)}</description>
<pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`,
  )
  .join('\n')}
</channel></rss>`,
  )
}
write('/404.html', missing())
write('/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
write(
  '/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...routes.values()]
  .map(
    (p) =>
      `<url><loc>${origin}${p.path}</loc>${p.date ? `<lastmod>${p.updated || p.date}</lastmod>` : ''}${Object.entries(
        { ...p.variants, 'x-default': p.variants.tr || p.variants.en },
      )
        .map(
          ([lang, path]) =>
            `<xhtml:link rel="alternate" hreflang="${lang}" href="${origin}${path}"/>`,
        )
        .join('')}</url>`,
  )
  .join('\n')}
</urlset>`,
)
console.log(posts.length + ' yazı, ' + routes.size + ' sayfa oluşturuldu.')
