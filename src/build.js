import { size, pagePath, localized } from '../assets/catalog.js'
import { cpSync, mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs'
import { dirname } from 'node:path'
import { loadPosts, escape as e, topics, category, renderIntro } from './content.js'
import { client, layout, home, article, missing } from './site.js'
import { collections } from './collections.js'
import { origin, name, listingMeta } from './seo.js'
import { headers, rulesPath } from './headers.js'
import redirects from './redirects.json' with { type: 'json' }

const posts = loadPosts()
const routes = new Map()
const descriptions = new Map()
function register(page, render) {
  const versions = routes.get(page.path) ?? {}
  if (versions[page.lang] || (versions.en && versions.en.page.id !== page.id))
    throw Error('Adres çakışması: ' + page.path)
  if (page.id && !page.lead) throw Error(`Missing description in posts/${page.id}/${page.lang}.md`)
  const text = page.description.normalize('NFC').trim().replace(/\s+/g, ' ')
  const key = page.lang + '/' + text.toLocaleLowerCase(page.lang)
  if (descriptions.has(key))
    throw Error(`Duplicate description (${page.lang}): ${page.path} and ${descriptions.get(key)}`)
  descriptions.set(key, page.path)
  versions[page.lang] = { page, render }
  routes.set(page.path, versions)
}

const languages = ['en', 'tr']
for (const lang of languages) {
  const local = posts.filter((p) => p.lang === lang)
  for (const post of local) register(post, () => article(post, local))
  const labels = [...new Set([...Object.keys(topics), ...local.map((p) => p.topic)])]
    .filter((key) => local.some((p) => p.topic === key))
    .map((key) => category(key, lang))
  for (const c of [{ base: '/' }, ...labels]) {
    const group = local.filter((p) => !c.topic || p.topic === c.topic)
    const tracks = c.topic ? [...new Set(group.map((p) => p.series).filter(Boolean))] : []
    const intro = renderIntro(collections[c.topic ?? 'home']?.[lang]?.intro ?? '', lang)
    const total = Math.ceil(group.length / size)
    for (let n = 1; n <= total; n++) {
      const url = (i) => pagePath(c.base, i)
      const path = url(n)
      const page = {
        ...c,
        lang,
        path,
        n,
        total,
        count: group.length,
        ...listingMeta(c, lang, n, group.slice((n - 1) * size, n * size)),
        intro,
        prev: n > 1 ? url(n - 1) : null,
        next: n < total ? url(n + 1) : null,
        headings: [{ id: 'main' }, { id: 'library' }],
      }
      register(page, () => home(page, labels, n === 1 ? tracks : []))
    }
  }
}
function verify(post, target) {
  const file = post.path
  if (!target || !/^(?:https?:\/\/|mailto:|\/[^/]|\/$|#)/.test(target)) {
    throw Error(file + ' → Kökten başlayan bağlantı kullan: ' + target)
  }
  const url = new URL(target, origin + file)
  if (
    url.origin !== origin ||
    ['/rss.xml', '/rss.tr.xml', '/sitemap.xml', '/recents', '/recents.json'].includes(url.pathname)
  )
    return
  if (url.pathname.startsWith('/assets/') && existsSync('.' + url.pathname)) return
  const page = routes.get(url.pathname)?.[post.lang]?.page
  if (!page || (url.hash && !page.headings.some((h) => h.id === url.hash.slice(1)))) {
    throw Error(file + ' → Kırık bağlantı: ' + target)
  }
}
for (const versions of routes.values()) {
  for (const { page } of Object.values(versions)) {
    if (page.n === 1) page.intro.links.forEach((link) => verify(page, link))
  }
}
for (const post of posts) {
  verify(post, '/assets/' + post.cover + '.webp')
  post.links.forEach((link) => verify(post, link))
}

function write(path, content) {
  const out = 'dist' + path + (path.endsWith('/') ? 'index.html' : '')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, content)
}

rmSync('dist', { recursive: true, force: true })
cpSync('assets', 'dist/assets', { recursive: true })
write('/assets/app.js', client)
cpSync('node_modules/lucide-static/LICENSE', 'dist/assets/lucide-static-LICENSE.txt')
const neutralRoutes = {}
const pages = new Map()
for (const [path, versions] of routes) {
  if (!versions.en) throw Error('Eksik İngilizce sayfa: ' + path)
  const variants = {}
  for (const lang of Object.keys(versions)) {
    const target = localized(path, lang)
    if ((target !== path && routes.has(target)) || pages.has(target) || redirects.aliases[target])
      throw Error('Adres çakışması: ' + target)
    variants[lang] = target
    pages.set(target, versions[lang].page)
  }
  neutralRoutes[path] = variants
  for (const { page, render } of Object.values(versions)) {
    page.variants = variants
    write(variants[page.lang], layout(page, render()))
  }
}

function aliasTarget(from, path) {
  const lang = from.startsWith('/en/') ? 'en' : 'tr'
  return neutralRoutes[path][lang] ?? neutralRoutes[path].en
}
// Only existing bookmarks need redirect files. New articles never create aliases.
for (const [from, original] of Object.entries(redirects.aliases)) {
  if (routes.has(from) || !routes.has(original)) throw Error('Geçersiz yönlendirme: ' + from)
  const path = aliasTarget(from, original)
  const anchors = redirects.headings[from.replace(/^\/posts\//, '/')] ?? {}
  write(
    from,
    `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="color-scheme" content="dark"><meta name="robots" content="noindex">
<link rel="canonical" href="${origin}${path}"><title>${name}</title>
<script>
  const anchors = ${JSON.stringify(anchors)}
  const id = location.hash.slice(1)
  location.replace("${path}" + location.search + (Object.hasOwn(anchors, id) ? '#' + anchors[id] : location.hash))
</script><meta http-equiv="refresh" content="0;url=${path}"><a href="${path}">${name}</a></html>`,
  )
}

const recents = JSON.stringify(
  posts
    .filter((p) => p.lang === 'en')
    .slice(0, 10)
    .map(({ path, date, important }) => ({
      seo: path.slice(1, -1),
      url: origin + path,
      date,
      important,
    })),
  null,
  2,
)
for (const path of ['/recents', '/recents.json', '/en/recents', '/en/recents.json'])
  write(path, recents)
write(rulesPath, JSON.stringify({ prefetch: [] }))
write(
  '/_headers',
  Object.entries(headers)
    .map(([pattern, fields]) =>
      [pattern, ...Object.entries(fields).map(([key, value]) => '  ' + key + ': ' + value)].join('\n'),
    )
    .join('\n') + '\n',
)
// Preserve permanent redirects from the previous /*-en/ and /*-tr/ URL scheme and legacy aliases.
// Fragments never reach the server. Keep the HTML remapper for translated section IDs.
const redirectLines = [
  ...Object.entries(neutralRoutes).flatMap(([path, variants]) => {
    const stem = path === '/' ? '/home' : path.slice(0, -1)
    const lines = [`${stem}-en/ ${variants.en} 301`, `${stem}-en ${variants.en} 301`]
    if (variants.tr) lines.push(`${stem}-tr/ ${variants.tr} 301`, `${stem}-tr ${variants.tr} 301`)
    return lines
  }),
  ...Object.entries(redirects.aliases)
    .filter(([from]) => !redirects.headings[from.replace(/^\/posts\//, '/')])
    .map(([from, to]) => `${from} ${aliasTarget(from, to)} 301`),
]
write('/_redirects', redirectLines.join('\n') + '\n')
for (const lang of languages) {
  const local = posts.filter((p) => p.lang === lang)
  const suffix = lang === 'en' ? '' : '.tr'
  write(
    '/search' + suffix + '.json',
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
  write(
    '/rss' + suffix + '.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${name}</title><link>${origin}${localized('/', lang)}</link>
<description>${e(collections.home[lang].description)}</description><language>${lang}</language>
${local
  .slice(0, 50)
  .map(
    (p) => `<item><title>${e(p.title)}</title>
<link>${origin}${localized(p.path, lang)}</link><guid isPermaLink="false">${origin}${p.path}</guid>
<description>${e(p.description)}</description>
<pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`,
  )
  .join('\n')}
</channel></rss>`,
  )
}
// Preserve existing English RSS subscriptions and cached search clients.
cpSync('dist/rss.xml', 'dist/en/rss.xml')
cpSync('dist/search.json', 'dist/en/search.json')
write('/404.html', missing())
write('/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
write(
  '/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[...pages]
  .map(
    ([path, p]) =>
      `<url><loc>${origin}${path}</loc>${p.date ? `<lastmod>${p.updated || p.date}</lastmod><image:image><image:loc>${origin}/assets/${p.cover}.webp</image:loc></image:image>` : ''}</url>`,
  )
  .join('\n')}
</urlset>`,
)
console.log(posts.length + ' dil sürümü, ' + pages.size + ' sayfa oluşturuldu.')
