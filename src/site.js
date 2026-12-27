import { readFileSync } from 'node:fs'
import { escape as e, topics } from './content.js'

export const origin = 'https://blog.velity.app'
const name = 'Velity Rehberi'
const summary = 'İlk adımlardan bot geliştirmeye kadar Velity hakkında bilmek istediklerin.'
const icons = new Map()
function icon(id) {
  if (!icons.has(id)) {
    const svg = readFileSync('node_modules/lucide-static/icons/' + id + '.svg', 'utf8')
    icons.set(id, svg.slice(svg.indexOf('<svg')).replace('<svg', '<svg aria-hidden="true"'))
  }
  return icons.get(id)
}
function layout(
  body,
  { title = name, path = '/', description = summary, cover = 'lake', article = false } = {},
) {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}${title === name ? '' : ' · ' + name}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${origin}${path}">
<meta property="og:url" content="${origin}${path}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:image" content="${origin}/assets/${cover}.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/velity.png">
<link rel="alternate" type="application/rss+xml" href="/rss.xml" title="${name}">
<script src="/assets/theme.js"></script>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/app.js" defer></script>
</head>
<body>
<a class="skip" href="#main">İçeriğe geç</a>
<header><nav class="wrap">
<a class="brand" href="/"><img width="43" height="35" src="/assets/velity.png" alt="">velity<span>Rehber</span></a>
<a id="saved" aria-label="Kaydedilenler" href="/?kayitli=1">${icon('bookmark')}<span>Kaydedilenler</span></a>
<button id="theme" aria-label="Koyu tema" title="Koyu tema">${icon('moon')}${icon('sun')}</button>
<a class="visit" href="https://velity.app">Velity’ye git ${icon('arrow-up-right')}</a>
</nav></header>
<main id="main">${body}</main>
<footer class="wrap"><a href="/">Velity Rehberi</a><a href="https://github.com/velity-app/guide">GitHub ${icon('arrow-up-right')}</a><a href="/rss.xml">${icon('rss')} RSS</a></footer>
<div role="status" id="toast" hidden></div>
</body></html>`
}

function bookmark(p) {
  return `<button class="bookmark" data-save="${p.path}" aria-pressed="false" aria-label="Kaydet · ${e(p.title)}" title="Kaydet">${icon('bookmark')}</button>`
}
function meta(p) {
  return `<div class="meta"><span class="tag topic-${p.topic}">${e(p.label)}</span>${icon('clock-3')}${p.minutes} dk okuma</div>`
}
function card(p, i) {
  return `<article class="card" data-topic="${p.topic}" data-path="${p.path}">
    <a href="${p.path}">
    <div class="picture"><img src="/assets/${p.cover}.webp" alt="" width="720" height="358" ${i >= 3 ? 'loading="lazy"' : ''}></div>
    ${meta(p)}
    <h2>${e(p.title)}</h2><p>${e(p.description)}</p></a>${bookmark(p)}
  </article>`
}
export function home(posts) {
  const list = [...new Set([...Object.keys(topics), ...posts.map((p) => p.topic)])]
    .map((id) => posts.find((p) => p.topic === id))
    .filter(Boolean)
  return layout(`<section class="hero">
    <h1>${name}</h1><p>${summary}</p>
    <form role="search" action="/">
      ${icon('search')}<input name="q" type="search" aria-label="Rehberlerde ara" placeholder="Rehberlerde ara..." autocomplete="off"><kbd>⌘ K</kbd>
    </form>
  </section>
  <div class="wrap library">
    <div class="tools">
    <nav aria-label="Konular" class="topics">
    <button data-filter="" aria-pressed="true">${icon('grid-2x2')}Tümü</button>
    ${list.map((p) => `<button data-filter="${p.topic}" aria-pressed="false">${icon(p.icon)}${e(p.label)}</button>`).join('')}
    </nav>
    <label class="sort">${icon('arrow-up-down')}<select aria-label="Sırala"><option value="new">En yeni</option><option value="old">En eski</option><option value="az">A → Z</option></select>${icon('chevron-down')}</label>
    </div>
    <div class="results" hidden><span aria-live="polite"></span><button>Sıfırla ${icon('x')}</button></div>
    <div class="grid">${posts.map(card).join('')}</div>
    <div class="empty" hidden>${icon('book-open')}<h2></h2><p></p><button class="visit">Tüm rehberlere dön</button></div>
  </div>`)
}
export function article(p, posts) {
  const others = posts
    .filter((x) => x !== p)
    .sort((a, b) => Number(b.topic === p.topic) - Number(a.topic === p.topic))
    .slice(0, 3)
  const date =
    p.date && new Date(p.date).toLocaleDateString('tr-TR', { dateStyle: 'long', timeZone: 'UTC' })
  return layout(
    `<div class="wrap reading">
  <nav class="crumbs"><a href="/">Tüm rehberler</a>${icon('chevron-right')}<a href="/?konu=${p.topic}">${e(p.label)}</a></nav>
  <div class="columns">
  <article class="post"><div class="actions">${meta(p)}${date ? `<time datetime="${p.date}">${date}</time>` : ''}
  <button id="copy" title="Bağlantıyı kopyala" aria-label="Bağlantıyı kopyala">${icon('link')}</button>${bookmark(p)}</div>
  <h1>${e(p.title)}</h1>${p.lead ? '<p class="lead">' + e(p.lead) + '</p>' : ''}
  <img class="cover" src="/assets/${p.cover}.webp" alt="" width="720" height="358">
  <div class="prose">${p.html}</div></article>
  <aside>${
    p.headings.length
      ? `<nav aria-label="Bu rehberde"><strong>Bu rehberde</strong>
  ${p.headings
    .filter((h) => h.level <= 3)
    .map((h) => `<a class="level${h.level}" href="#${h.id}">${e(h.title)}</a>`)
    .join('')}</nav>`
      : ''
  }
  <a href="/">${icon('chevron-left')} Tüm rehberler</a></aside></div>
  ${others.length ? `<section class="related"><h2>Diğer rehberler</h2><div class="grid">${others.map(card).join('')}</div></section>` : ''}
  </div>`,
    { ...p, article: true },
  )
}
export const missing = () =>
  layout(
    `<section class="empty"><h1>Rehber bulunamadı</h1>
<p>Bağlantı değişmiş olabilir.</p><a class="visit" href="/">Tüm rehberlere dön</a></section>`,
    { title: 'Sayfa bulunamadı', path: '/404.html' },
  )
