import { escape as e } from './content.js'
import { t, localized } from '../assets/catalog.js'
import { collections, features } from './collections.js'

export const origin = 'https://blog.velity.app'
export const name = 'Velity Blog'

// Only documentation cited in the article qualifies. Store and navigation links do not.
const references = [
  'https://github.com/velity-app/velity-bot-node#',
  'https://core.telegram.org/bots/api#',
  'https://docs.discord.com/developers/',
  'https://support.apple.com/',
  'https://support.google.com/android/',
  'https://consumer.ftc.gov/',
]

function citations(links = []) {
  const sources = new Set(links.filter((link) => references.some((url) => link.startsWith(url))))
  if (sources.size) return [...sources].map((url) => ({ '@type': 'CreativeWork', url }))
}

export function listingMeta(c, lang, n, items) {
  const key = c.topic ?? 'home'
  const copy = collections[key]?.[lang]
  if (!copy?.intro || !copy.title || !copy.description)
    throw Error(`Missing collection copy for ${key} (${lang})`)
  const { title, description } = copy
  if (n === 1) return { title, description, items }

  const l = t(lang)
  const label = c.label || l('Tüm yazılar', 'All articles')
  const notes = features[key]
  const featured = items.find((p) => notes?.[p.id]?.[lang]) ?? items[0]
  return {
    title: label + l(' · Sayfa ', ' · Page ') + n,
    description: notes?.[featured.id]?.[lang] ?? label + ' · ' + featured.description,
    cover: featured.cover,
    items,
  }
}

export const titleTag = (title) => (title.startsWith(name) ? title : title + ' · ' + name)

export function seo(page) {
  if (page.missing) return '<meta name="robots" content="noindex, follow">'
  const { path, title, description, cover = 'first-steps', date, updated, prev, next, lang } = page
  const url = origin + localized(path, lang)
  const variants = page.variants ?? { [lang]: localized(path, lang) }
  const alternates = { ...variants, 'x-default': variants.en ?? variants[lang] }
  const locales = { en: 'en_US', tr: 'tr_TR' }
  const image = origin + '/assets/' + cover + '.webp'
  const publisher = { '@id': 'https://velity.app/#publisher' }
  const site = { '@id': origin + '/#website' }
  const doc = { '@id': url + '#webpage' }
  const entity = { '@id': url + (date ? '#article' : '#list') }
  const crumbs = [{ title: name, path: '/' }]
  if (page.topic) crumbs.push({ title: page.label, path: page.base })
  if (path !== crumbs.at(-1).path) crumbs.push({ title, path })
  const breadcrumb = crumbs.length > 1 ? { '@id': url + '#breadcrumbs' } : undefined
  const graph = [
    {
      ...publisher,
      '@type': 'Organization',
      name: 'Velity',
      url: 'https://velity.app/',
      logo: { '@type': 'ImageObject', url: origin + '/assets/velity.png', width: 144, height: 117 },
    },
    { ...site, '@type': 'WebSite', name, url: origin + '/', publisher, inLanguage: ['en', 'tr'] },
    {
      ...doc,
      '@type': date ? 'WebPage' : 'CollectionPage',
      name: title,
      url,
      description,
      isPartOf: site,
      inLanguage: lang,
      breadcrumb,
      mainEntity: entity,
      primaryImageOfPage: { '@type': 'ImageObject', url: image, width: 1200, height: 600 },
    },
    date
      ? {
          ...entity,
          '@type': 'BlogPosting',
          headline: title,
          description,
          url,
          mainEntityOfPage: doc,
          image,
          datePublished: date,
          dateModified: updated || date,
          inLanguage: lang,
          author: publisher,
          publisher,
          articleSection: page.label,
          citation: citations(page.links),
          keywords: page.tags,
          hasPart: page.headings
            .filter((h) => h.level === 2)
            .map((h) => ({
              '@type': 'WebPageElement',
              name: h.title,
              url: url + '#' + h.id,
            })),
        }
      : {
          ...entity,
          '@type': 'ItemList',
          numberOfItems: page.items.length,
          itemListElement: page.items.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: origin + localized(p.path, lang),
            name: p.title,
          })),
        },
  ]
  if (breadcrumb)
    graph.push({
      ...breadcrumb,
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.title,
        item: origin + localized(c.path, lang),
      })),
    })
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll(
    '<',
    '\\u003c',
  )
  return `<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
${Object.entries(alternates).map(([code, target]) =>
  `<link rel="alternate" hreflang="${code}" href="${origin}${target}">`).join('\n')}
${prev ? `<link rel="prev" href="${origin}${localized(prev, lang)}">` : ''}${next ? `<link rel="next" href="${origin}${localized(next, lang)}">` : ''}
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="${name}">
<meta property="og:locale" content="${locales[lang]}">
${Object.keys(variants).filter((code) => code !== lang).map((code) =>
  `<meta property="og:locale:alternate" content="${locales[code]}">`).join('\n')}
<meta property="og:type" content="${date ? 'article' : 'website'}">
${
  date
    ? `<meta property="article:published_time" content="${date}">
<meta property="article:modified_time" content="${updated || date}">
<meta property="article:section" content="${e(page.label)}">
${page.tags.map((tag) => `<meta property="article:tag" content="${e(tag)}">`).join('\n')}`
    : ''
}
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/webp">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="600">
<meta property="og:image:alt" content="${e(title)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(title)}">
<meta name="twitter:description" content="${e(description)}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${e(title)}">
<script type="application/ld+json">${data}</script>`
}
