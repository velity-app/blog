import { t, pagePath, localized, pager, meta, card, bookmark } from '../assets/catalog.js'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { escape as e } from './content.js'

import { name, seo, titleTag } from './seo.js'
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
const sprite = ['bookmark', 'clock-3', 'chevron-left', 'chevron-right']
  .map(
    (id) =>
      `<symbol id="icon-${id}" viewBox="0 0 24 24">${icon(id).split(/<\/?svg[^>]*>/)[1]}</symbol>`,
  )
  .join('')
export function layout(page, content, translation) {
  const { lang, title, description } = page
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
<title>${e(titleTag(title))}</title>
<meta name="description" content="${e(description)}">
${seo(page)}
<link rel="icon" href="/assets/velity.png">
<link rel="alternate" type="application/rss+xml" href="${lang === 'tr' ? '/rss.tr.xml' : '/rss.xml'}" title="${name}">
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
  const filters = new URLSearchParams(location.search)
  if (${!!page.items} && (filters.has('saved') || filters.has('kayitli') || filters.get('q') || filters.get('s'))) {
    document.querySelector('meta[name=robots]').content = 'noindex, follow'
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
  const { lang, title, description } = page
  const home = localized('/', lang)
  const l = t(lang)
  const save = l('Kaydedilenler', 'Saved')
  const feed = lang === 'tr' ? '/rss.tr.xml' : '/rss.xml'
  return `<a class="skip" href="#main">${l('İçeriğe geç', 'Skip to content')}</a>
<header><nav class="wrap">
<a class="brand" href="${home}"><img width="43" height="35" src="/assets/velity.png" alt="">velity<span>Blog</span></a>
<a id="saved" aria-label="${save}" href="${home}?saved=1" rel="nofollow">${icon('bookmark')}<span>${save}</span></a>
<div class="languages">
<button id="language" aria-expanded="false" aria-controls="languages" aria-label="${l('Dil', 'Language')}">${icon('globe')}${lang.toUpperCase()}${icon('chevron-down')}</button>
<div id="languages" hidden>
${Object.entries(page.variants).map(([code, target]) =>
  `<a href="${target}" lang="${code}" hreflang="${code}" ${lang === code ? 'aria-current="page"' : ''}>${code === 'tr' ? 'Türkçe' : 'English'}${lang === code ? icon('check') : ''}</a>`).join('')}
</div></div>
<noscript>${Object.entries(page.variants).filter(([code]) => code !== lang).map(([code, target]) =>
  `<a href="${target}" lang="${code}" hreflang="${code}">${code.toUpperCase()}</a>`).join('')}</noscript>
<a class="visit portal" href="https://velity.app" aria-label="${l('Velity’ye git', 'Go to Velity')}"><i aria-hidden="true"></i><span>${l('Velity’ye git', 'Go to Velity')}</span>${icon('arrow-up-right')}</a>
</nav></header>
<main id="main" data-title="${e(titleTag(title))}" data-description="${e(description)}">${body}</main>
<footer class="wrap"><a href="${home}">${name}</a><a href="${feed}">${icon('rss')} RSS</a></footer>
<div role="status" id="toast" hidden></div>`
}
function picker(type, label, choices) {
  const selected = choices.find(([value]) => value === 'new')
  return `<div class="picker ${type}">
    <button type="button" aria-expanded="false" aria-label="${label}">${icon(type === 'sort' ? 'arrow-up-down' : 'list-tree')}<span>${selected?.[1] ?? label}</span>${icon('chevron-down')}</button>
    <div class="choices" role="group" aria-label="${label}" hidden>
    ${choices.map(([value, text]) => `<button type="button" value="${value}" ${value === 'match' ? 'hidden' : ''} ${selected ? `aria-pressed="${value === 'new'}"` : ''}>${e(text)}${selected ? icon('check') : ''}</button>`).join('')}
    </div></div>`
}
function outline(series, current) {
  const jump = t(series.steps[0].lang)('Bölüme git', 'Jump to section')
  const chapters =
    series.sections.length > 1
      ? picker(
          'jump',
          jump,
          series.sections.map(({ title, posts }) => [posts[0].id, title]),
        )
      : ''
  return `<details class="outline" ${current ? 'open' : ''}><summary>${icon('list-ordered')}<span>${e(series.title)}</span><small>${current ? current.step : 0} / ${series.steps.length}</small></summary>
 <div class="outline-body" data-nosnippet>${chapters}
 <div class="chapters">${series.sections.map((section) => `<div class="chapter"><strong>${e(section.title)}</strong>${section.posts.map((p) => `<a href="${localized(p.path, p.lang)}" data-step="${p.id}" ${p === current ? 'aria-current="step"' : ''}><span>${p.step}</span>${e(p.title)}</a>`).join('')}</div>`).join('')}</div></div></details>`
}
export function home(page, topics, series) {
  const { lang, topic, label, base, n, total, items } = page,
    l = t(lang)
  const all = l('Tümü', 'All'),
    search = l('Yazılarda ara', 'Search articles')
  const tracks = series
    .map(
      (s) =>
        `<section class="track">${outline(s)}<a class="start" data-start href="${localized(s.steps[0].path, lang)}">${l('Seriye başla', 'Start series')} ${icon('arrow-right')}</a></section>`,
    )
    .join('')
  return frame(
    `<section class="wrap hero">
 <div class="edition" data-nosnippet>${icon('book-open')}${page.count} ${l('rehber', 'guides')}<span></span>${topic ? l('Konu dizini', 'Topic index') : topics.length + l(' konu', ' topics')}</div>
 <h1>${label ? e(label) : 'Velity <span>Blog</span>'}</h1><p>${page.intro.html}</p>
 <form role="search" action="${localized(base, lang)}">${icon('search')}<input name="q" type="search" aria-label="${search}" placeholder="${search}…" autocomplete="off"><kbd>⌘ K</kbd></form>
 </section>
 <div class="wrap library" id="library" data-base="${base}" data-topic="${topic || ''}" data-page="${n}">
 <div class="tools" data-nosnippet>
 <nav aria-label="${l('Konular', 'Topics')}" class="topics">
 ${[{ topic: '', base: '/', label: all, icon: 'grid-2x2' }, ...topics].map((c) => `<a data-filter="${c.topic}" href="${localized(c.base, lang)}" ${c.base === base ? 'aria-current="page"' : ''}>${icon(c.icon)}${e(c.label)}</a>`).join('')}
 </nav>
 ${picker('sort', l('Sırala', 'Sort'), [
   ['match', l('En ilgili', 'Best match')],
   ['new', l('En yeni', 'Newest')],
   ['old', l('En eski', 'Oldest')],
   ['az', 'A → Z'],
 ])}</div>
 ${tracks}
 <div class="results" hidden><span aria-live="polite"></span><a href="${localized(base, lang)}">${l('Sıfırla', 'Reset')} ${icon('x')}</a></div>
 <div class="grid">${items.map(card).join('')}</div>
 <nav class="pager" aria-label="${l('Sayfalar', 'Pages')}">${pager(lang, n, total, (i) => localized(pagePath(base, i), lang))}</nav>
 <div class="empty" hidden>${icon('book-open')}<h2></h2><p></p><a class="visit" href="${localized('/', lang)}">${l('Tüm yazılara dön', 'All articles')}</a></div>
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
 <nav class="crumbs"><a href="${localized('/', lang)}">${back}</a>${icon('chevron-right')}<a href="${localized(p.base, lang)}">${e(p.label)}</a></nav>
 <div class="columns">
 <aside id="series">${series ? outline(series, p) : ''}
 ${
   toc.length
     ? `<nav class="desktop-toc" aria-label="${tocLabel}"><strong>${tocLabel}</strong>${tocLinks}</nav>
 <details class="mobile-toc outline"><summary>${tocLabel}</summary><nav class="outline-body" aria-label="${tocLabel}">${tocLinks}</nav></details>`
     : ''
 }
 </aside>
 <article class="post"><div class="actions" data-nosnippet>${meta(p)}${date(p.date)}
 <button id="copy" title="${l('Bağlantıyı kopyala', 'Copy link')}" aria-label="${l('Bağlantıyı kopyala', 'Copy link')}">${icon('link')}</button>${bookmark(p)}</div>
 <h1>${e(p.title)}</h1>${p.lead ? '<p class="lead">' + e(p.lead) + '</p>' : ''}
 ${p.updated ? `<small>${l('Güncelleme', 'Updated')} · ${date(p.updated)}</small>` : ''}
 ${series ? `<div class="step-label"><a href="#series">${icon('list-ordered')} ${e(series.title)} · ${step}/${series.steps.length}</a><span>${e(p.section)}</span></div>` : ''}
 <img class="cover${p.cover.startsWith('field-') ? ' symbol-cover' : ''}" fetchpriority="high" src="/assets/${p.cover}.webp" alt="" width="1200" height="600">
 <div class="prose">${p.html}</div>
 ${
   series
     ? `<div class="step-end" data-nosnippet>
 <div class="step-status"><span>${l('Adım', 'Step')} ${step} / ${series.steps.length}</span>
 <button class="complete" data-done="${p.id}" aria-pressed="false">${icon('circle-check')}<span>${l('Adımı tamamla', 'Mark complete')}</span></button></div>
 <nav class="adjacent" aria-label="${l('Seride gezin', 'Browse the series')}">
 ${before ? `<a href="${localized(before.path, lang)}"><small>${icon('arrow-left')} ${l('Önceki', 'Previous')}</small>${e(before.title)}</a>` : ''}
 <a href="${localized(after?.path || p.base, lang)}"><small>${after ? l('Sonraki', 'Next') : l('Serinin sonu', 'End of series')} ${icon('arrow-right')}</small>${after ? e(after.title) : e(p.label)}</a></nav></div>`
     : ''
 }</article></div>
 ${others.length ? `<section class="related" data-nosnippet><h2>${l('İlgili yazılar', 'Related articles')}</h2><div class="grid">${others.map(card).join('')}</div></section>` : ''}</div>`,
    p,
  )
}
export function missing() {
  const page = (lang) => ({
    lang,
    title: t(lang)('404 · Sayfa bulunamadı', '404 · Page not found'),
    description: t(lang)(
      'Aradığın rehberi bulmak için blogda ara.',
      'Search the blog to find the guide you need.',
    ),
    missing: true,
    variants: { en: '?lang=en', tr: '?lang=tr' },
  })
  const content = (lang) => {
    const l = t(lang)
    const search = l('Yazılarda ara', 'Search articles')
    return frame(
      `<section class="wrap lost">
       <div class="error-code" aria-hidden="true">4<i></i>4</div>
       <h1>${l('Sayfa bulunamadı', 'Page not found')}</h1>
       <p>${l('Bağlantı değişmiş veya yazı kaldırılmış olabilir.', 'The link may have changed or the article may have been removed.')}</p>
       <form action="${localized('/', lang)}" role="search">${icon('search')}<input type="search" name="q" required aria-label="${search}" placeholder="${search}…"><button aria-label="${l('Ara', 'Search')}">${icon('arrow-right')}</button></form>
       <a href="${localized('/', lang)}">${icon('arrow-left')}${l('Tüm yazılara dön', 'Back to all articles')}</a>
       </section>`,
      page(lang),
    )
  }
  return layout(page('en'), content('en'), content('tr'))
}
