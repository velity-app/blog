import { t, pagePath, pager, meta, card, bookmark } from '../assets/catalog.js'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { escape as e } from './content.js'

export const origin = 'https://blog.velity.app'
export const name = 'Velity Blog'
// A cached script must match the markup that was built with it.
function asset(file, contents = readFileSync('assets/' + file)) {
  const hash = createHash('sha256').update(contents).digest('hex')
  return '/assets/' + file + '?v=' + hash.slice(0, 12)
}
const language = readFileSync(new URL('./language.js', import.meta.url), 'utf8')
const stylesheet = asset('style.css')
const catalog = asset('catalog.js')
export const client = readFileSync('assets/app.js', 'utf8').replace(
  "'./catalog.js'",
  "'" + catalog + "'",
)
const script = asset('app.js', client)
const icons = new Map()
function icon(id) {
  if (!icons.has(id)) {
    const svg = readFileSync('node_modules/lucide-static/icons/' + id + '.svg', 'utf8')
    icons.set(id, svg.slice(svg.indexOf('<svg')).replace('<svg', '<svg aria-hidden="true"'))
  }
  return icons.get(id)
}
export const summary = (lang) =>
  t(lang)(
    'Velity için adım adım anlatımlar ve kod örnekleri.',
    'Step-by-step instructions and code examples for Velity.',
  )
const sprite = ['bookmark', 'clock-3', 'chevron-left', 'chevron-right']
  .map(
    (id) =>
      `<symbol id="icon-${id}" viewBox="0 0 24 24">${icon(id).split(/<\/?svg[^>]*>/)[1]}</symbol>`,
  )
  .join('')
const locale = (lang) => (lang === 'tr' ? 'tr_TR' : 'en_US')
export function layout(page, content, translation) {
  const {
    lang,
    path,
    title,
    description = summary(lang),
    cover = 'first-steps',
    date,
    updated,
    prev,
    next,
    missing,
  } = page
  const home = '/'
  const url = origin + path,
    image = origin + '/assets/' + cover + '.webp'
  const site = { '@type': 'WebSite', name, url: origin + home, inLanguage: lang }
  const publisher = { '@type': 'Organization', name: 'Velity', url: 'https://velity.app' }
  const crumbs = [{ title: name, path: home }]
  if (page.topic) crumbs.push({ title: page.label, path: page.base })
  if (path !== crumbs.at(-1).path) crumbs.push({ title, path })
  const graph = [
    site,
    {
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.title,
        item: origin + c.path,
      })),
    },
  ]
  if (date)
    graph.push({
      '@type': 'BlogPosting',
      headline: title,
      description,
      url,
      mainEntityOfPage: url,
      image,
      datePublished: date,
      dateModified: updated || date,
      inLanguage: lang,
      author: publisher,
      publisher,
      articleSection: page.label,
      keywords: page.tags,
    })
  else if (page.items)
    graph.push({
      '@type': 'ItemList',
      itemListElement: page.items.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: origin + p.path,
        name: p.title,
      })),
    })
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#04060e">
<style>html{background:#04060e;color:#f8fafc}</style>
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="${stylesheet}">
<link rel="preload" as="image" href="/assets/velity.png">
${page.items ? '<link rel="preload" as="image" href="/assets/journal.webp" fetchpriority="high">' : ''}
<title>${e(title)}${title === name ? '' : ' · ' + name}</title>
<meta name="description" content="${e(description)}">
${
  missing
    ? '<meta name="robots" content="noindex">'
    : `<link rel="canonical" href="${url}">
${prev ? `<link rel="prev" href="${origin}${prev}">` : ''}${next ? `<link rel="next" href="${origin}${next}">` : ''}
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="${name}">
<meta property="og:locale" content="${locale(lang)}">

<meta property="og:type" content="${date ? 'article' : 'website'}">
${date ? `<meta property="article:published_time" content="${date}"><meta property="article:modified_time" content="${updated || date}">` : ''}
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>`
}
<link rel="icon" href="/assets/velity.png">
<link rel="alternate" type="application/rss+xml" href="${home}rss.xml" title="${name}">
<script type="speculationrules">
{"prefetch":[{"where":{"href_matches":"/*/"},"eagerness":"moderate"}]}
</script>
<link rel="modulepreload" href="${catalog}">
<script type="text/javascript">
  // A cross-document snapshot already animates the incoming content.
  addEventListener('pagereveal', event => {
    if (event.viewTransition) document.documentElement.classList.add('navigated')
  })
  // Listen before the parser reaches any images, including cached ones.
  document.addEventListener('load', event => {
    if (event.target instanceof HTMLImageElement) event.target.classList.add('loaded')
  }, true)
  document.documentElement.classList.add('js')
  const appLanguage = navigator.userAgent.match(/VelityBlog\\/(en|tr)\\b/)?.[1]
  let preferred = appLanguage
  try { preferred ??= localStorage.getItem('blog-language') } catch {}
  if (${!!translation} && (preferred ?? history.state?.language) === 'tr') {
    document.documentElement.lang = 'tr'
    document.documentElement.classList.add('translating')
  }
  const filters = new URLSearchParams(location.search)
  if (filters.has('saved') || filters.has('kayitli') || filters.get('q') || filters.get('s')) {
    document.documentElement.classList.add('filtering')
    const index = document.createElement('link')
    index.rel = 'preload'
    index.as = 'fetch'
    index.crossOrigin = 'anonymous'
    index.href = document.documentElement.lang === 'tr' ? '/search.tr.json' : '/search.json'
    document.head.append(index)
    addEventListener('error', event => {
      if (event.target instanceof HTMLScriptElement) document.documentElement.classList.remove('filtering')
    }, true)
  }
</script>
<script type="module" src="${script}"></script>
</head>
<body>
<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true">${sprite}</svg>
${content}
${translation ? `<template id="translation" lang="tr">${translation}</template>` : ''}
<script type="text/javascript">
${language}
</script>
</body></html>`
}

function frame(body, page) {
  const { lang, title, description = summary(lang) } = page
  const l = t(lang)
  const save = l('Kaydedilenler', 'Saved')
  const feed = lang === 'tr' ? '/rss.tr.xml' : '/rss.xml'
  return `<a class="skip" href="#main">${l('İçeriğe geç', 'Skip to content')}</a>
<header><nav class="wrap">
<a class="brand" href="/"><img width="43" height="35" src="/assets/velity.png" alt="">velity<span>Blog</span></a>
<a id="saved" aria-label="${save}" href="/?saved=1">${icon('bookmark')}<span>${save}</span></a>
<div class="languages">
<button id="language" aria-expanded="false" aria-controls="languages" aria-label="${l('Dil', 'Language')}">${icon('globe')}${lang.toUpperCase()}${icon('chevron-down')}</button>
<div id="languages" hidden>
${['en', 'tr'].map((code) => `<button lang="${code}" aria-pressed="${lang === code}" ${page.variants[code] ? '' : 'disabled'}>${code === 'tr' ? 'Türkçe' : 'English'}${lang === code ? icon('check') : ''}</button>`).join('')}
</div></div>
<a class="visit portal" href="https://velity.app" aria-label="${l('Velity’ye git', 'Go to Velity')}"><i aria-hidden="true"></i><span>${l('Velity’ye git', 'Go to Velity')}</span>${icon('arrow-up-right')}</a>
</nav></header>
<main id="main" data-title="${e(title)}${title === name ? '' : ' · ' + name}" data-description="${e(description)}">${body}</main>
<footer class="wrap"><a href="/">${name}</a><a href="https://github.com/velity-app/blog">GitHub ${icon('arrow-up-right')}</a><a href="${feed}">${icon('rss')} RSS</a></footer>
<div role="status" id="toast" hidden></div>`
}
function outline(series, current) {
  const jump = t(series.steps[0].lang)('Bölüme git', 'Jump to section')
  const chapters =
    series.sections.length > 1
      ? `<label class="jump">${icon('list')}<select aria-label="${jump}"><option value="">${jump}</option>${series.sections.map(({ title, posts }) => `<option value="${posts[0].id}">${e(title)}</option>`).join('')}</select>${icon('chevron-down')}</label>`
      : ''
  return `<details class="outline" ${current ? 'open' : ''}><summary>${icon('list-ordered')}<span>${e(series.title)}</span><small>${current ? current.step : 0} / ${series.steps.length}</small></summary>
 <div class="outline-body">${chapters}
 ${series.sections.map((section) => `<strong>${e(section.title)}</strong>${section.posts.map((p) => `<a href="${p.path}" data-step="${p.id}" ${p === current ? 'aria-current="step"' : ''}><span>${p.step}</span>${e(p.title)}</a>`).join('')}`).join('')}</div></details>`
}
export function home(page, topics, series) {
  const { lang, topic, label, base, n, total, items } = page,
    l = t(lang)
  const all = l('Tümü', 'All'),
    search = l('Yazılarda ara', 'Search articles')
  const tracks = series
    .map(
      (s) =>
        `<section class="track">${outline(s)}<a class="start" data-start href="${s.steps[0].path}">${l('Seriye başla', 'Start series')} ${icon('arrow-right')}</a></section>`,
    )
    .join('')
  return frame(
    `<section class="wrap hero">
 <div class="edition">${icon('book-open')}${page.count} ${l('rehber', 'guides')}<span></span>${topic ? l('Konu dizini', 'Topic index') : topics.length + l(' konu', ' topics')}</div>
 <h1>${label ? e(label) : 'Velity <span>Blog</span>'}</h1><p>${e(topic ? page.description : summary(lang))}</p>
 <form role="search" action="${base}">${icon('search')}<input name="q" type="search" aria-label="${search}" placeholder="${search}…" autocomplete="off"><kbd>⌘ K</kbd></form>
 </section>
 <div class="wrap library" id="library" data-base="${base}" data-topic="${topic || ''}" data-page="${n}">
 <div class="tools">
 <nav aria-label="${l('Konular', 'Topics')}" class="topics">
 ${[{ topic: '', base: '/', label: all, icon: 'grid-2x2' }, ...topics].map((c) => `<a data-filter="${c.topic}" href="${c.base}" ${c.base === base ? 'aria-current="page"' : ''}>${icon(c.icon)}${e(c.label)}</a>`).join('')}
 </nav>
 <label class="sort">${icon('arrow-up-down')}<select aria-label="${l('Sırala', 'Sort')}"><option value="match" hidden>${l('En ilgili', 'Best match')}</option><option value="new" selected>${l('En yeni', 'Newest')}</option><option value="old">${l('En eski', 'Oldest')}</option><option value="az">A → Z</option></select>${icon('chevron-down')}</label></div>
 ${tracks}
 <div class="results" hidden><span aria-live="polite"></span><a href="${base}">${l('Sıfırla', 'Reset')} ${icon('x')}</a></div>
 <div class="grid">${items.map(card).join('')}</div>
 <nav class="pager" aria-label="${l('Sayfalar', 'Pages')}">${pager(lang, n, total, (i) => pagePath(base, i))}</nav>
 <div class="empty" hidden>${icon('book-open')}<h2></h2><p></p><a class="visit" href="/">${l('Tüm yazılara dön', 'All articles')}</a></div>
 </div>`,
    page,
  )
}
export function article(p, posts) {
  const { lang, series, step } = p,
    l = t(lang)
  const before = series?.steps[step - 2],
    after = series?.steps[step]
  const neighbors = [...p.neighbors].map((id) => posts.find((q) => q.id === id))
  const others = [...new Set([...neighbors, ...posts.filter((q) => q.topic === p.topic)])]
    .filter((q) => q && q !== p && q !== before && q !== after)
    .slice(0, 3)
  const date = (d) =>
    `<time datetime="${d}">${new Date(d).toLocaleDateString(lang, { dateStyle: 'long', timeZone: 'UTC' })}</time>`
  const toc = p.headings.filter((h) => h.level <= 3)
  const back = l('Tüm yazılar', 'All articles')
  const tocLabel = l('Bu yazıda', 'On this page')
  const tocLinks = toc
    .map((h) => `<a class="level${h.level}" href="#${h.id}">${e(h.title)}</a>`)
    .join('')
  return frame(
    `<div id="progress"></div><div class="wrap reading">
 <nav class="crumbs"><a href="/">${back}</a>${icon('chevron-right')}<a href="${p.base}">${e(p.label)}</a></nav>
 <div class="columns">
 <aside id="series">${series ? outline(series, p) : ''}
 ${
   toc.length
     ? `<nav class="desktop-toc" aria-label="${tocLabel}"><strong>${tocLabel}</strong>${tocLinks}</nav>
 <details class="mobile-toc outline"><summary>${tocLabel}</summary><nav class="outline-body" aria-label="${tocLabel}">${tocLinks}</nav></details>`
     : ''
 }
 </aside>
 <article class="post"><div class="actions">${meta(p)}${date(p.date)}
 <button id="copy" title="${l('Bağlantıyı kopyala', 'Copy link')}" aria-label="${l('Bağlantıyı kopyala', 'Copy link')}">${icon('link')}</button>${bookmark(p)}</div>
 <h1>${e(p.title)}</h1>${p.lead ? '<p class="lead">' + e(p.lead) + '</p>' : ''}
 ${p.updated ? `<small>${l('Güncelleme', 'Updated')} · ${date(p.updated)}</small>` : ''}
 ${series ? `<div class="step-label"><a href="#series">${icon('list-ordered')} ${e(series.title)} · ${step}/${series.steps.length}</a><span>${e(p.section)}</span></div>` : ''}
 <img class="cover${p.cover.startsWith('field-') ? ' symbol-cover' : ''}" fetchpriority="high" src="/assets/${p.cover}.webp" alt="" width="1200" height="600">
 <div class="prose">${p.html}</div>
 ${
   series
     ? `<button class="complete" data-done="${p.id}" aria-pressed="false">${icon('check')}<span>${l('Adımı tamamla', 'Mark complete')}</span></button>
 <nav class="adjacent">${before ? `<a href="${before.path}"><small>← ${l('Önceki', 'Previous')}</small>${e(before.title)}</a>` : ''}
 <a href="${after?.path || p.base}"><small>${after ? l('Sonraki', 'Next') : l('Serinin sonu', 'End of series')} →</small>${after ? e(after.title) : e(p.label)}</a></nav>`
     : ''
 }</article></div>
 ${others.length ? `<section class="related"><h2>${l('İlgili yazılar', 'Related articles')}</h2><div class="grid">${others.map(card).join('')}</div></section>` : ''}</div>`,
    p,
  )
}
export function missing() {
  const page = { lang: 'en', title: '404', missing: true, variants: { en: '/', tr: '/' } }
  const content = (lang) => {
    const l = t(lang)
    return frame(
      `<section class="empty"><h1>${l('Sayfa bulunamadı', 'Page not found')}</h1>
      <a class="visit" href="/">${l('Tüm yazılar', 'All articles')}</a></section>`,
      { ...page, lang },
    )
  }
  return layout(page, content('en'), content('tr'))
}
