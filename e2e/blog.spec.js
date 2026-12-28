import { test, expect } from '@playwright/test'
import { size } from '../assets/catalog.js'
async function pageSize(page, base = '/', n = 2) {
  const list = await (await page.request.get(base + 'search.json')).json()
  return Math.min(size, list.length - (n - 1) * size)
}

test('Konu, tam metin, kalıcı yer imi ve Velity görünümü', async ({ page }, info) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page).toHaveTitle('Velity Blog')
  await expect(page.locator('footer a[href^="https://github.com/"]')).toHaveAttribute(
    'href',
    'https://github.com/velity-app/blog',
  )
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: info.outputPath('home.png') })
  const cards = page.locator('.card:visible')
  const total = await cards.count()
  const privacy = (await (await page.request.get('/search.json')).json()).filter(
    (p) => p.topic === 'gizlilik',
  ).length
  const sessions = page.locator('.card[data-path="/gizlilik/oturumlar/"]')
  expect(total).toBeGreaterThan(0)
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', page.viewportSize().width)
  await page.getByRole('link', { name: 'Gizlilik', exact: true }).click()
  await expect(cards).toHaveCount(Math.min(size, privacy))
  await page.getByRole('searchbox').fill('diger oturumlari')
  await expect(sessions).toBeVisible()
  await page.reload()
  await expect(sessions).toBeVisible()
  await sessions.locator('button').click()
  await page.getByRole('link', { name: 'Kaydedilenler' }).click()
  await expect(cards).toHaveCount(1)
  await cards.locator('a').click()
  await page.emulateMedia({ colorScheme: 'light' })
  await page.reload()
  await expect(page.locator('#theme')).toHaveCount(0)
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(page.locator('.post .bookmark')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.post .bookmark').click()
  await page.getByRole('link', { name: 'Kaydedilenler' }).click()
  await expect(page.locator('.empty')).toBeVisible()
  await page.locator('.empty a').click()
  await expect(cards).toHaveCount(total)
  expect(errors).toEqual([])
})

test('Yazılar, kod blokları, görseller ve bölüm bağlantıları', async ({ page }, info) => {
  const paths = []
  for (const prefix of ['/', '/en/']) {
    const data = await (await page.request.get(prefix + 'search.json')).json()
    paths.push(...data.map((p) => p.path))
  }
  test.setTimeout(30000 + 1200 * paths.length)
  for (const path of paths) {
    const response = await page.goto(path)
    expect(response.status()).toBe(200)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      'https://blog.velity.app' + path,
    )
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      path.startsWith('/en/') ? 'en' : 'tr',
    )
    await expect(page.locator('.post h1')).toBeVisible()
    await expect(page.locator('body')).toHaveJSProperty('scrollWidth', page.viewportSize().width)
    if (await page.locator('.cover').count())
      expect(await page.locator('.cover').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
    for (const link of await page.locator('aside .desktop-toc a').all()) {
      const id = (await link.getAttribute('href')).slice(1)
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(1)
    }
    const blocks = await page.locator('.prose pre').count()
    await expect(page.locator('.prose pre button')).toHaveCount(blocks)
    if (path === '/bot/ilk-bot/') {
      expect(blocks).toBeGreaterThan(0)
      await page.screenshot({ path: info.outputPath('article.png') })
    }
  }
  expect((await page.goto('/missing')).status()).toBe(404)
})

test('Sayfalama, sıralama, arama ve çeviri', async ({ page }) => {
  await page.goto('/')
  await page.locator('.pager [rel=next]').click()
  await expect(page).toHaveURL(/\/sayfa\/2\/$/)
  await page.locator('#language').click()
  await expect(page).toHaveURL(/\/en\/page\/2\/$/)
  await expect(page.locator('.grid .card')).toHaveCount(await pageSize(page, '/en/'))
  await page.getByRole('searchbox').fill('username')
  await expect(page.locator('.card[data-path="/en/getting-started/first-steps/"]')).toBeVisible()
  await page.getByRole('searchbox').fill('')
  await expect(page.locator('.grid .card')).toHaveCount(size)
  await expect(page.locator('.pager [rel=next]')).toHaveAttribute('href', '/en/page/2/')
  await page.getByRole('combobox').selectOption('az')
  await expect(page).toHaveURL(/s=az/)
  await page.locator('.pager [rel=next]').click()
  await expect(page).toHaveURL(/s=az&p=2/)
  await expect(page.locator('.grid .card')).toHaveCount(await pageSize(page, '/en/'))
  await page.locator('#language').click()
  await expect(page).toHaveURL(/\/\?s=az&p=2/)
  await expect(page.locator('.grid .card')).toHaveCount(await pageSize(page))
})
test('Seri sırası, ilerleme ve kayıtlar diller arasında korunur', async ({ page }) => {
  await page.goto('/bot/')
  await page.locator('[data-start]').click()
  await page.locator('.post .bookmark').click()
  await page.locator('[data-done]').click()
  await page.locator('#language').click()
  await expect(page).toHaveURL(/\/en\/bots\/first-bot\/$/)
  await expect(page.locator('.post .bookmark')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-done]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.adjacent a').last().click()
  await expect(page.locator('.outline [aria-current]')).toHaveAttribute('data-step', 'bot/komutlar')
  await page.locator('.crumbs a').last().click()
  await expect(page.locator('[data-start]')).toHaveAttribute('href', /\/en\/bots\/commands\/$/)
  await page.locator('[data-start]').click()
  await page.locator('.adjacent a').first().click()
  await expect(page).toHaveURL(/\/first-bot\/$/)
})
test('Eski bağlantı ve kayıtlar çalışır', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('blog-saved', '["/posts/gizlilik/hesap/"]'))
  await page.goto('/posts/gizlilik/hesap/#hesabini-gizle')
  await expect(page).toHaveURL(/4321\/gizlilik\/hesap\/#hesabini-gizle/)
  await expect(page.locator('.post .bookmark')).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/?konu=gizlilik')
  await expect(page).toHaveURL(/\/gizlilik\/$/)
})
test('JSON, sitemap, RSS ve JavaScript olmadan sayfalama', async ({ page, context }) => {
  for (const base of ['/', '/en/']) {
    const items = await (await page.request.get(base + 'recents')).json()
    expect(items).toEqual(await (await page.request.get(base + 'recents.json')).json())
    const catalog = await (await page.request.get(base + 'search.json')).json()
    expect(items.length).toBe(Math.min(10, catalog.length))
    items.forEach(({ url, date, seo, important }, i) => {
      expect(typeof important).toBe('boolean')
      expect(url).toBe('https://blog.velity.app/' + seo + '/')
      expect(url).toBe('https://blog.velity.app' + catalog[i].path)
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      if (i) expect(date <= items[i - 1].date).toBeTruthy()
    })
    expect(await (await page.request.get(base + 'rss.xml')).text()).toContain(items[0].url)
  }
  expect(await (await page.request.get('/sitemap.xml')).text()).not.toContain('/posts/')
  await context.route(/\.js(?:\?|$)/, (route) => route.abort())
  await page.goto('/')
  await page.locator('.pager [rel=next]').click()
  await expect(page.locator('.grid .card')).toHaveCount(await pageSize(page))
  await page.locator('.grid .card a').first().click()
  await expect(page.locator('.post h1')).toBeVisible()
})

test('Geciken görseller ve betikler yerleşimi değiştirmez', async ({ page }) => {
  await page.addInitScript(() => {
    window.shifts = []
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.shifts.push(entry.value)
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.route(/\.(webp|js|woff2)(\?|$)/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    await route.continue()
  })
  for (const path of ['/', '/bot/ilk-bot/', '/en/getting-started/first-steps/']) {
    await page.goto(path)
    await expect(page.locator('img:not([loading=lazy]):not(.loaded)')).toHaveCount(0)
    await page.evaluate(() =>
      Promise.all(document.getAnimations().filter((a) =>
        a.effect.getTiming().iterations !== Infinity,
      ).map((a) => a.finished.catch(() => {}))),
    )
    const shift = await page.evaluate(() => window.shifts.reduce((a, b) => a + b, 0))
    expect(shift, path).toBeLessThan(0.01)
  }
})

test('Sayfa ve düğme hareketleri sistem tercihini izler', async ({ page }) => {
  await page.addInitScript(() => {
    window.effects = []
    addEventListener('animationstart', (event) => window.effects.push(event.animationName))
    addEventListener('pagereveal', (event) => {
      if (event.viewTransition) window.effects.push('navigation')
    })
  })
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/')
    const motion = reducedMotion === 'no-preference'
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', motion ? 'smooth' : 'auto')
    await page.locator('.card .bookmark').first().click()
    await expect(page.locator('#toast')).toBeVisible()
    expect(await page.evaluate(() => window.effects.includes('rise'))).toBe(motion)
    await page.locator('.card a').first().click()
    await expect(page.locator('.post')).toBeVisible()
    await page.evaluate(() => new Promise(requestAnimationFrame))
    expect(await page.evaluate(() => window.effects.includes('navigation'))).toBe(motion)
    if (!motion) expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  }
})

test('Bölüm bağlantısı seçilen başlığa kaydırır', async ({ page }) => {
  await page.goto('/bot/ilk-bot/')
  const mobile = page.viewportSize().width <= 920
  if (mobile) await page.locator('.mobile-toc summary').click()
  const links = page.locator(mobile ? '.mobile-toc a' : '.desktop-toc a')
  await links.nth(1).click()
  await expect(page.locator('.prose :target')).toBeInViewport()
  await expect.poll(() => page.locator('.prose :target').evaluate(
    (heading) => Math.abs(heading.getBoundingClientRect().top - 30),
  )).toBeLessThan(2)
})

test('Kategori değişince arama ve menü sabit kalır, açılış hareketi tekrarlanmaz', async ({ page }) => {
  await page.addInitScript(() => {
    window.entrances = 0
    addEventListener('animationstart', (event) => {
      if (event.animationName === 'rise') window.entrances++
    })
  })
  await page.goto('/')
  const positions = () => page.evaluate(() =>
    ['form', '.topics'].map((key) => document.querySelector(key).getBoundingClientRect().top),
  )
  await expect.poll(() => page.evaluate(() => window.entrances)).toBeGreaterThan(0)
  await page.evaluate(() => Promise.all(
    document.getAnimations().filter((a) => a.animationName === 'rise').map((a) => a.finished),
  ))
  const original = await positions()
  expect(await page.locator('.hero img').count()).toBe(0)
  await page.locator('[data-filter="bot"]').click()
  await expect(page.locator('html')).toHaveClass(/navigated/)
  await page.evaluate(() => document.activeViewTransition?.finished)
  expect(await positions()).toEqual(original)
  expect(await page.evaluate(() => window.entrances)).toBe(0)
  const start = await page.evaluate(() => performance.timeOrigin)
  await page.locator('[aria-current="page"][data-filter]').click()
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(start)
  await page.locator('[data-start]').click()
  await expect(page.locator('html')).toHaveClass(/navigated/)
  await page.evaluate(() => document.activeViewTransition?.finished)
  expect(await page.evaluate(() => window.entrances)).toBe(0)
})

test('Dar ekranda sayfalama başlığı arama alanını kaydırmaz', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/en/')
  const top = () => page.locator('form').evaluate((form) => form.getBoundingClientRect().top)
  const original = await top()
  await page.locator('.pager [rel=next]').click()
  await expect(page).toHaveURL(/\/en\/page\/2\/$/)
  expect(await top()).toEqual(original)
})

test('Yavaş geçişte ilerleme çizgisi görünür ve gezinme iptalinde temizlenir', async ({ page }) => {
  await page.goto('/')
  // Inspect the pending navigation in the old document. Locator assertions wait for commit.
  await page.route('**/bot/', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    await route.abort().catch(() => {})
  })
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      if (!document.documentElement.classList.contains('waiting')) return
      observer.disconnect()
      window.observedWaiting = true
      window.stop()
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    document.querySelector('[data-filter="bot"]').click()
  })
  await expect.poll(() => page.evaluate(() => window.observedWaiting)).toBe(true)
  await expect(page.locator('html')).not.toHaveClass(/waiting/)
  await expect(page).toHaveURL(/4321\/$/)
})
