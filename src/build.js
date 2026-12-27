import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { dirname } from 'node:path'
import { loadPosts, escape as e } from './content.js'
import { home, article, missing, origin, name } from './site.js'

const posts = loadPosts()
const routes = new Map(posts.map((p) => [p.path, p]))
routes.set('/', { headings: [{ id: 'main' }] })
function verify(file, target) {
  if (!target || !/^(?:https?:\/\/|mailto:|\/[^/]|\/$|#)/.test(target)) {
    throw Error(file + ' → Kökten başlayan bağlantı kullan: ' + target)
  }
  const url = new URL(target, origin + file)
  if (url.origin !== origin || ['/rss.xml', '/sitemap.xml'].includes(url.pathname)) return
  if (url.pathname.startsWith('/assets/') && existsSync('.' + url.pathname)) return
  const page = routes.get(url.pathname)
  if (!page || (url.hash && !page.headings.some((h) => h.id === url.hash.slice(1)))) {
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
  cpSync('node_modules/' + pkg + '/LICENSE', 'dist/assets/' + pkg.split('/').at(-1) + '-LICENSE.txt')
}
write('/', home(posts))
for (const post of posts) write(post.path, article(post, posts))
write('/404.html', missing())
write('/search.json', JSON.stringify(Object.fromEntries(posts.map((p) => [p.path, p.search]))))
write('/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
write(
  '/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...routes.keys()].map((path) => `<url><loc>${origin}${path}</loc></url>`).join('\n')}
</urlset>`,
)
write(
  '/rss.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${name}</title><link>${origin}/</link>
<description>Velity hakkında kullanım ve geliştirici yazıları</description><language>tr</language>
${posts
  .slice(0, 50)
  .map(
    (p) => `<item><title>${e(p.title)}</title>
<link>${origin}${p.path}</link><guid>${origin}${p.path}</guid>
<description>${e(p.description)}</description>
${p.date ? '<pubDate>' + new Date(p.date).toUTCString() + '</pubDate>' : ''}</item>`,
  )
  .join('\n')}
</channel></rss>`,
)
console.log(posts.length + ' yazı oluşturuldu.')
