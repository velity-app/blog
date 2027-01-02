import { test, expect } from '@playwright/test'
import { localized } from '../assets/catalog.js'
import { escape } from '../src/content.js'

test('Site haritasındaki her adres, sosyal önizleme ve yapılandırılmış veri tutarlı', async ({
  request,
}, info) => {
  test.skip(info.project.name !== 'desktop', 'Static HTML is shared by all screen sizes')
  test.setTimeout(90000)
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const paths = [...sitemap.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/g)]
  const urls = new Set(paths.map(([, url]) => url))
  const titles = new Set()
  const descriptions = new Set()
  const catalog = new Map()
  for (const file of ['/search.json', '/search.tr.json']) {
    for (const article of await (await request.get(file)).json())
      catalog.set(localized(article.path, article.lang), article)
  }
  expect(urls.size).toBe(paths.length)
  expect(urls.size).toBeGreaterThan(catalog.size)
  for (const [, url, extras] of paths) {
    const path = new URL(url).pathname
    const response = await request.get(path, { maxRedirects: 0 })
    expect(response.status(), path).toBe(200)
    const html = await response.text()
    const head = html.slice(0, html.indexOf('</head>'))
    expect(head.match(/rel="canonical"/g), path).toHaveLength(1)
    expect(head).toContain(`rel="canonical" href="${url}"`)
    expect(head).toContain(`property="og:url" content="${url}"`)
    expect(head).toContain('name="robots" content="index, follow, max-image-preview:large"')
    titles.add(head.match(/<title>(.+?)<\/title>/)[1])
    const description = head.match(/<meta name="description" content="([^"]+)"/)[1]
    descriptions.add(description)
    expect(head).toContain(`property="og:description" content="${description}"`)
    expect(head).toContain(`name="twitter:description" content="${description}"`)
    const lang = path.startsWith('/tr/') ? 'tr' : 'en'
    expect(lang, path).toBeTruthy()
    expect(html).toContain(`<html lang="${lang}">`)
    expect(html).not.toContain('<template id="translation"')
    expect(head).toContain(`property="og:locale" content="${lang === 'en' ? 'en_US' : 'tr_TR'}"`)
    const neutral = path.replace(/^\/tr(?=\/)/, '') || '/'
    for (const code of ['en', 'tr', 'x-default']) {
      const target = 'https://blog.velity.app' + localized(neutral, code === 'tr' ? 'tr' : 'en')
      if (code === 'tr' && !urls.has(target)) {
        expect(head).not.toContain('hreflang="tr"')
        continue
      }
      expect(urls.has(target), target).toBe(true)
      expect(head).toContain(`rel="alternate" hreflang="${code}" href="${target}"`)
    }
    const broken = [...html.matchAll(/(?:href|action)="(\/[^"?#]*)/g)]
      .map(([, value]) => value)
      .filter((value) => !value.startsWith('/assets/') && !value.endsWith('.xml'))
      .filter((value) => !urls.has('https://blog.velity.app' + value))
    expect(broken, path).toEqual([])
    const graph = JSON.parse(head.match(/ld\+json">(.+?)<\/script>/)[1])['@graph']
    const doc = graph.find((node) => node.url === url && node.mainEntity)
    const main = graph.find((node) => node['@id'] === doc.mainEntity['@id'])
    const image = doc.primaryImageOfPage.url
    expect(escape(doc.description)).toBe(description)
    expect(head).toContain(`property="og:image" content="${image}"`)
    expect(head).toContain(`name="twitter:image" content="${image}"`)
    expect(doc.inLanguage).toBe(lang)
    if (neutral !== '/') {
      const crumbs = graph.find((node) => node['@id'] === doc.breadcrumb['@id'])
      expect(crumbs.itemListElement.at(-1).item).toBe(url)
      for (const { item } of crumbs.itemListElement) expect(urls.has(item)).toBe(true)
    }
    if (catalog.has(path)) {
      expect(main['@type']).toBe('BlogPosting')
      expect(main.inLanguage).toBe(lang)
      expect(main.headline).toBe(catalog.get(path).title)
      expect(main.description).toBe(catalog.get(path).description)
      expect(main.image).toBe(image)
      expect(extras).toContain(`<image:loc>${image}</image:loc>`)
      expect(extras).toContain(`<lastmod>${main.dateModified}</lastmod>`)
      for (const part of main.hasPart)
        expect(html).toContain(`id="${new URL(part.url).hash.slice(1)}"`)
    } else {
      expect(main['@type']).toBe('ItemList')
      if (path.includes('/page/')) {
        const covers = main.itemListElement.map(({ url }) => catalog.get(new URL(url).pathname).cover)
        expect(covers).toContain(image.split('/').pop().replace('.webp', ''))
      }
      const cards = [...html.split('<template')[0].matchAll(/data-path="([^"]+)"/g)]
      expect(main.itemListElement.map((item) => new URL(item.url).pathname)).toEqual(
        cards.map(([, target]) => localized(target, lang)),
      )
    }
  }
  expect(titles.size).toBe(paths.length)
  expect(descriptions.size).toBe(paths.length)
})

test('Giriş bağlantıları, yerel açıklama ve RSS dil değişiminde tutarlı', async ({ page }) => {
  await page.goto('/')
  for (const lang of ['en', 'tr', 'en']) {
    if (await page.locator('html').getAttribute('lang') !== lang) {
      await page.locator('#language').click()
      await page.locator(`#languages [lang="${lang}"]`).click()
    }
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    const description = await page.locator('meta[name=description]').getAttribute('content')
    const rss = await page.locator('link[type="application/rss+xml"]').getAttribute('href')
    const xml = await (await page.request.get(rss)).text()
    expect(xml.split('<item>')[0]).toContain(`<language>${lang}</language>`)
    expect(xml.split('<item>')[0]).toContain(`<description>${escape(description)}</description>`)
    expect(await page.locator('.hero p a').count()).toBeGreaterThan(0)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href', 'https://blog.velity.app' + localized('/', lang),
    )
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /Velity/)
    expect(await page.locator('.hero p').innerText()).not.toBe(description)
  }
})
