export const size = 6
export const t = (lang) => (tr, en) => (lang === 'tr' ? tr : en)
export const pagePath = (base, n, lang) =>
  n === 1 ? base : base + t(lang)('sayfa', 'page') + '/' + n + '/'
export const svg = (id) =>
  `<svg aria-hidden="true" class="lucide-${id}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"><use href="#icon-${id}"></use></svg>`
const e = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export function bookmark(p) {
  const save = t(p.lang)('Kaydet', 'Save')
  return `<button class="bookmark" data-save="${p.id}" aria-pressed="false" aria-label="${save} · ${e(p.title)}" title="${save}">${svg('bookmark')}</button>`
}
export function meta(p) {
  return `<div class="meta"><span class="tag topic-${p.topic}">${e(p.label)}</span>${svg('clock-3')}${p.minutes} ${t(p.lang)('dk okuma', 'min read')}</div>`
}
export function card(p, i) {
  const cover =
    p.step > 1
      ? `<div class="code-art shade-${p.step % 4}" aria-hidden="true"><span>⌘ &nbsp; ${e(p.section)}</span><b>${String(p.step).padStart(2, '0')}</b><i>&lt;/&gt;</i></div>`
      : `<img src="/assets/${p.cover}.webp" alt="" width="720" height="358" ${i >= 3 ? 'loading="lazy"' : ''}>`
  return `<article class="card" data-topic="${p.topic}" data-path="${p.path}"><a href="${p.path}"><div class="picture">${cover}</div>
 ${meta(p)}<h2>${e(p.title)}</h2><p>${e(p.description)}</p></a>${bookmark(p)}</article>`
}
export function pager(lang, n, total, url) {
  if (total <= 1) return ''
  const l = t(lang)
  const link = (i, label, rel) =>
    `<a href="${e(url(i))}" ${rel ? `rel="${rel}" aria-label="${rel === 'next' ? l('Sonraki', 'Next') : l('Önceki', 'Previous')}"` : i === n ? 'aria-current="page"' : ''}>${label}</a>`
  const parts = []
  if (n > 1) parts.push(link(n - 1, svg('chevron-left'), 'prev'))
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - n) <= 1) parts.push(link(i, i))
    else if (i === 2 || i === n + 2) parts.push('<span>…</span>')
  }
  if (n < total) parts.push(link(n + 1, svg('chevron-right'), 'next'))
  return parts.join('')
}
