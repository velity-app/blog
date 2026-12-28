import { escape as e } from './content.js'
import { t } from '../assets/catalog.js'

export const origin = 'https://blog.velity.app'
export const name = 'Velity Blog'
const descriptions = {
  baslangic: [
    'Velity hesabını oluştur, giriş sorunlarını çöz, profilini düzenle ve bildirimlerini her cihaz için ayrı ayarla.',
    'Set up your Velity account, troubleshoot sign-in, edit your profile and choose which notifications reach each device.',
  ],
  mesajlasma: [
    'Velity sohbetlerinde mesaj bulmayı, dosya ve konum paylaşmayı, sesli ve görüntülü aramalarda sorun çözmeyi öğren.',
    'Find messages in a Velity conversation, share files and locations, and troubleshoot audio and video calls.',
  ],
  groups: [
    'Velity gruplarında üyeleri ve izinleri yönet, oylama başlat, bot ekle ve grup sahipliğini devret.',
    'Manage group members and roles in Velity, start votes, add bots and transfer ownership without losing access.',
  ],
  gizlilik: [
    'Velity’de paylaşımlarını kimlerin görebileceğini seç, açık oturumları kontrol et ve istenmeyen etkileşimleri bildir.',
    'Choose who can see your Velity posts, review signed-in devices and learn how to block or report unwanted interactions.',
  ],
  bot: [
    'Node.js ile Velity botu geliştir. Komutları kaydetmek, olayları işlemek ve izinleri sınamak için çalışan kod örneklerini kullan.',
    'Build a Velity bot with Node.js. Try working examples for registering commands, handling events and testing group permissions.',
  ],
  paylasim: [
    'Velity’de gönderi ve hikâye yayınla, görünürlük ayarlarını kontrol et ve arşivdeki içeriklerini bul.',
    'Publish posts and stories on Velity, check audience settings and find saved or archived content.',
  ],
  home: [
    'Velity’de hesabını yönetmek, mesajlaşmak, gruplar kurmak, gizliliğini ayarlamak ve bot geliştirmek için adım adım rehberler.',
    'Explore Velity guides for account setup, messaging, groups, privacy and sharing, plus working Node.js examples for bot developers.',
  ],
}
export function listingMeta(c, lang, n, total, items) {
  const l = t(lang)
  const label = c.label || l('Tüm yazılar', 'All articles')
  const title =
    n > 1
      ? label + ' · ' + l('Sayfa ', 'Page ') + n
      : c.topic
        ? label + l(' rehberleri', ' guides')
        : name + l(' · Rehberler ve örnekler', ' · Guides and examples')
  const description =
    n > 1
      ? label +
        ' (' +
        n +
        '/' +
        total +
        ') — ' +
        items
          .slice(0, 2)
          .map((p) => p.title)
          .join(' · ')
      : l(...(descriptions[c.topic ?? 'home'] ?? [label + ' rehberleri', label + ' guides']))
  return { title, description, items }
}

export const titleTag = (title) => (title.startsWith(name) ? title : title + ' · ' + name)

export function seo(page) {
  if (page.missing) return '<meta name="robots" content="noindex, follow">'
  const { path, title, description, cover = 'first-steps', date, updated, prev, next, lang } = page
  const url = origin + path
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
    { ...site, '@type': 'WebSite', name, url: origin + '/', publisher, inLanguage: lang },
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
            url: origin + p.path,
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
        item: origin + c.path,
      })),
    })
  const data = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll(
    '<',
    '\\u003c',
  )
  return `<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${url}">
${prev ? `<link rel="prev" href="${origin}${prev}">` : ''}${next ? `<link rel="next" href="${origin}${next}">` : ''}
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="${name}">
<meta property="og:locale" content="en_US">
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
