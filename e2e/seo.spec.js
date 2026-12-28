import { test, expect } from '@playwright/test'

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
  const articles = await (await request.get('/search.json')).json()
  const catalog = new Map(articles.map((article) => [article.path, article]))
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
    descriptions.add(head.match(/<meta name="description" content="([^"]+)"/)[1])
    const graph = JSON.parse(head.match(/ld\+json">(.+?)<\/script>/)[1])['@graph']
    const doc = graph.find((node) => node.url === url && node.mainEntity)
    const main = graph.find((node) => node['@id'] === doc.mainEntity['@id'])
    const image = doc.primaryImageOfPage.url
    expect(head).toContain(`property="og:image" content="${image}"`)
    expect(head).toContain(`name="twitter:image" content="${image}"`)
    if (path !== '/') {
      const crumbs = graph.find((node) => node['@id'] === doc.breadcrumb['@id'])
      expect(crumbs.itemListElement.at(-1).item).toBe(url)
      for (const { item } of crumbs.itemListElement) expect(urls.has(item)).toBe(true)
    }
    if (catalog.has(path)) {
      expect(main['@type']).toBe('BlogPosting')
      expect(main.headline).toBe(catalog.get(path).title)
      expect(main.description).toBe(catalog.get(path).description)
      expect(main.image).toBe(image)
      expect(extras).toContain(`<image:loc>${image}</image:loc>`)
      expect(extras).toContain(`<lastmod>${main.dateModified}</lastmod>`)
      for (const part of main.hasPart)
        expect(html).toContain(`id="${new URL(part.url).hash.slice(1)}"`)
    } else {
      expect(main['@type']).toBe('ItemList')
      const cards = [...html.split('<template')[0].matchAll(/data-path="([^"]+)"/g)]
      expect(main.itemListElement.map((item) => new URL(item.url).pathname)).toEqual(
        cards.map(([, target]) => target),
      )
    }
  }
  expect(titles.size).toBe(paths.length)
  expect(descriptions.size).toBe(paths.length)
})
