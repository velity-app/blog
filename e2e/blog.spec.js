import { test, expect } from '@playwright/test'
import { size, localized } from '../assets/catalog.js'
async function switchLanguage(page, lang) {
  await page.locator('#language').click()
  await page.locator('#languages [lang=' + lang + ']').click()
  await expect(page.locator('html')).toHaveAttribute('lang', lang)
}

async function pageSize(page, base = '/', n = 2) {
  const list = await (await page.request.get(base + 'search.json')).json()
  return Math.min(size, list.length - (n - 1) * size)
}

test('Konu, tam metin, kalıcı yer imi ve Velity görünümü', async ({ page }, info) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page).toHaveTitle('Velity Blog · Messaging, privacy and community guides')
  await expect(page.locator('footer a[href*="github.com"]')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await switchLanguage(page, 'tr')
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: info.outputPath('home.png') })
  const cards = page.locator('.card:visible')
  const total = await cards.count()
  const privacy = (await (await page.request.get('/search.json')).json()).filter(
    (p) => p.topic === 'gizlilik',
  ).length
  const sessions = page.locator('.card[data-path="/privacy/sessions/"]')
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
  for (const file of ['/search.json', '/search.tr.json']) {
    const data = await (await page.request.get(file)).json()
    paths.push(...data)
  }
  test.setTimeout(30000 + 1200 * paths.length)
  await page.goto('/')
  for (const { path, lang, title, cover, description } of paths) {
    const response = await page.goto(localized(path, lang))
    expect(response.status()).toBe(200)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      'https://blog.velity.app' + localized(path, lang),
    )
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page.locator('.post h1')).toHaveText(title)
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', description)
    await expect(page.locator('.post .lead')).toHaveText(description)
    await expect(page.locator('.cover')).toHaveAttribute('src', '/assets/' + cover + '.webp')
    await expect(page.locator('[property="og:image"]')).toHaveAttribute(
      'content',
      'https://blog.velity.app/assets/' + cover + '.webp',
    )
    await expect(page.locator('body')).toHaveJSProperty('scrollWidth', page.viewportSize().width)
    if (await page.locator('.cover').count())
      expect(await page.locator('.cover').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
    for (const link of await page.locator('aside .desktop-toc a').all()) {
      const id = (await link.getAttribute('href')).slice(1)
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(1)
    }
    const blocks = await page.locator('.prose pre').count()
    await expect(page.locator('.prose pre button')).toHaveCount(blocks)
    if (path === '/bots/first-bot/') {
      expect(blocks).toBeGreaterThan(0)
      await page.screenshot({ path: info.outputPath('article.png') })
    }
  }
  expect((await page.goto('/missing')).status()).toBe(404)
})

test('Sayfalama, sıralama, arama ve çeviri', async ({ page }) => {
  await page.goto('/')
  await page.locator('.pager [rel=next]').click()
  await expect(page).toHaveURL(/\/page\/2-en\/$/)
  await switchLanguage(page, 'tr')
  await switchLanguage(page, 'en')
  await expect(page).toHaveURL(/\/page\/2-en\/$/)
  await expect(page.locator('.grid .card')).toHaveCount(await pageSize(page))
  await page.getByRole('searchbox').fill('username')
  await expect(page.locator('.card[data-path="/getting-started/first-steps/"]')).toBeVisible()
  await page.getByRole('searchbox').fill('')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://blog.velity.app/home-en/',
  )
  await expect(page.locator('.grid .card')).toHaveCount(size)
  await expect(page.locator('.pager [rel=next]')).toHaveAttribute('href', '/page/2-en/')
  await page.locator('.sort > button').click()
  await page.locator('.sort [value=az]').click()
  await expect(page).toHaveURL(/s=az/)
  await page.locator('.pager [rel=next]').click()
  await expect(page).toHaveURL(/s=az&p=2/)
  await expect(page.locator('.grid .card')).toHaveCount(await pageSize(page))
  await switchLanguage(page, 'tr')
  await expect(page).toHaveURL(/\/\?s=az&p=2/)
  await expect(page.locator('.grid .card')).toHaveCount(await pageSize(page))
})
test('Seri sırası, ilerleme ve kayıtlar diller arasında korunur', async ({ page }) => {
  await page.goto('/bots/')
  await page.locator('[data-start]').click()
  await page.locator('.post .bookmark').click()
  await page.locator('[data-done]').click()
  await switchLanguage(page, 'tr')
  await expect(page).toHaveURL(/\/bots\/first-bot-tr\/$/)
  await expect(page.locator('.post .bookmark')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-done]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.adjacent a').last().click()
  await expect(page.locator('.outline [aria-current]')).toHaveAttribute('data-step', 'bot/komutlar')
  await page.locator('.crumbs a').last().click()
  await expect(page.locator('[data-start]')).toHaveAttribute('href', /\/bots\/commands-tr\/$/)
  await page.locator('[data-start]').click()
  await page.locator('.adjacent a').first().click()
  await expect(page).toHaveURL(/\/first-bot-tr\/$/)
})
test('Eski bağlantı ve kayıtlar çalışır', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('blog-saved', '["/posts/gizlilik/hesap/"]'))
  await page.goto('/posts/gizlilik/hesap/#hesabini-gizle')
  await expect(page).toHaveURL(/4321\/privacy\/account-tr\/#make-your-account-private/)
  await expect(page.locator('.post .bookmark')).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/?konu=gizlilik')
  await expect(page).toHaveURL(/\/privacy-en\/$/)
})
test('JSON, sitemap, RSS ve JavaScript olmadan sayfalama', async ({ page, browser, baseURL }) => {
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
    expect(await (await page.request.get(base + 'rss.xml')).text()).toContain(
      '<link>https://blog.velity.app' + localized(catalog[0].path, 'en') + '</link>',
    )
  }
  const sitemap = await (await page.request.get('/sitemap.xml')).text()
  const urls = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map((m) => m[1])
  expect(new Set(urls).size).toBe(urls.length)
  expect(sitemap).not.toMatch(
    /\/(en|tr|posts|sayfa|bot|gizlilik|paylasim|mesajlasma|baslangic)\/|hreflang/,
  )
  const articles = await (await page.request.get('/search.json')).json()
  const covers = articles.filter((p) => p.topic === 'bot').map((p) => p.cover)
  expect(new Set(covers).size).toBeGreaterThanOrEqual(5)
  for (const article of articles)
    expect(urls).toContain('https://blog.velity.app' + localized(article.path, 'en'))
  const reader = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: page.viewportSize(),
  })
  await reader.goto('/')
  await expect(reader.locator('html')).toHaveAttribute('lang', 'en')
  await reader.locator('.pager [rel=next]').click()
  await expect(reader.locator('.grid .card')).toHaveCount(await pageSize(page))
  await reader.locator('.grid .card a').first().click()
  await expect(reader.locator('.post h1')).toBeVisible()
  await reader.close()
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
  for (const path of ['/', '/bots/first-bot/', '/getting-started/first-steps/']) {
    await page.goto(path)
    await expect(page.locator('img:not([loading=lazy]):not(.loaded)')).toHaveCount(0)
    await page.evaluate(() =>
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a.effect.getTiming().iterations !== Infinity)
          .map((a) => a.finished.catch(() => {})),
      ),
    )
    const shift = await page.evaluate(() => window.shifts.reduce((a, b) => a + b, 0))
    expect(shift, path).toBeLessThan(0.01)
  }
})

test('Yazının devamı gelirken seri menüsü başlığı kaydırmaz', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  // Pause the parser after the article header, before the remaining HTML arrives.
  const resume = Promise.withResolvers()
  await page.route('**/pause.js', async (route) => {
    await resume.promise
    await route.fulfill({ contentType: 'text/javascript', body: '' })
  })
  await page.route('**/bots/first-bot/', async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace(
      '<div class="prose">',
      '<script src="/pause.js"></script><div class="prose">',
    )
    await route.fulfill({ response, body })
  })
  await page.goto('/bots/first-bot/', { waitUntil: 'commit' })
  const top = () => page.locator('.post h1').evaluate((el) => el.getBoundingClientRect().top)
  const initial = await top().finally(() => resume.resolve())
  await page.waitForLoadState('load')
  expect(await top()).toBe(initial)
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
  await page.goto('/bots/first-bot/')
  const mobile = page.viewportSize().width <= 920
  if (mobile) await page.locator('.mobile-toc summary').click()
  const links = page.locator(mobile ? '.mobile-toc a' : '.desktop-toc a')
  await links.nth(1).click()
  await expect(page.locator('.prose :target')).toBeInViewport()
  await expect
    .poll(() =>
      page
        .locator('.prose :target')
        .evaluate((heading) => Math.abs(heading.getBoundingClientRect().top - 30)),
    )
    .toBeLessThan(2)
})

test('Kategori değişince arama ve menü sabit kalır, açılış hareketi tekrarlanmaz', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.entrances = 0
    addEventListener('animationstart', (event) => {
      if (event.animationName === 'rise') window.entrances++
    })
  })
  await page.goto('/')
  const positions = () =>
    page.evaluate(() =>
      ['form', '.topics'].map((key) => document.querySelector(key).getBoundingClientRect().top),
    )
  await expect.poll(() => page.evaluate(() => window.entrances)).toBeGreaterThan(0)
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.animationName === 'rise')
        .map((a) => a.finished),
    ),
  )
  const original = await positions()
  expect(await page.locator('.hero img').count()).toBe(0)
  const artwork = await page.locator('link[as="image"][fetchpriority="high"]').getAttribute('href')
  expect(
    await page.locator('.hero').evaluate((el) => getComputedStyle(el, '::before').backgroundImage),
  ).toContain(artwork)
  expect(
    await page.evaluate(
      (path) => performance.getEntriesByName(new URL(path, location.href).href).length,
      artwork,
    ),
  ).toBe(1)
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
  await page.goto('/')
  const top = () => page.locator('form').evaluate((form) => form.getBoundingClientRect().top)
  const original = await top()
  await page.locator('.pager [rel=next]').click()
  await expect(page).toHaveURL(/\/page\/2-en\/$/)
  expect(await top()).toEqual(original)
})

test('Yavaş geçişte ilerleme çizgisi görünür ve gezinme iptalinde temizlenir', async ({ page }) => {
  await page.goto('/')
  // Inspect the pending navigation in the old document. Locator assertions wait for commit.
  await page.route('**/bots-en/', async (route) => {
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
  await expect(page).toHaveURL(/4321\/home-en\/$/)
})

test('Dil menüsü klavyeyle kapanır ve bölüm adresi korunur', async ({ page }) => {
  await page.goto('/bots/first-bot/#install-the-package')
  const url = page.url()
  const button = page.locator('#language')
  await button.click()
  await expect(page.locator('#languages')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(button).toBeFocused()
  await button.click()
  await page.locator('.post h1').click()
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await switchLanguage(page, 'tr')
  await expect(page).toHaveURL(url.replace('first-bot-en/', 'first-bot-tr/'))
  await expect(page.locator('.prose :target')).toHaveText('Paketi kur')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
})

test('Seri kapanışı kesintisiz ve tersine çevrilebilir', async ({ page }) => {
  await page.goto('/bots/first-bot/')
  const panel = page.locator('aside .outline').first()
  const summary = panel.locator('summary')
  if (!(await panel.evaluate((el) => el.open))) await summary.click()
  await expect(panel).not.toHaveClass(/animating/)
  const progress = await panel.evaluate(async (el) => {
    const trigger = el.querySelector('summary')
    const body = el.querySelector('.outline-body')
    const start = body.offsetHeight
    trigger.click()
    const animation = body.getAnimations()[0]
    animation.pause()
    animation.currentTime = animation.effect.getTiming().duration / 2
    const middle = body.offsetHeight
    trigger.click()
    const reversed = body.offsetHeight
    await animation.finished
    return { start, middle, reversed }
  })
  expect(progress.middle).toBeGreaterThan(0)
  expect(progress.middle).toBeLessThan(progress.start)
  expect(progress.reversed).toBe(progress.middle)
  await expect(panel).toHaveJSProperty('open', true)
  await summary.click()
  await expect(panel).toHaveJSProperty('open', false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await summary.click()
  await expect(panel).toHaveJSProperty('open', true)
  await expect(panel).not.toHaveClass(/animating/)
})

test('WebView dili tarayıcı tercihini değiştirmez', async ({ browser }) => {
  for (const lang of ['tr', 'en']) {
    const page = await browser.newPage({ userAgent: 'VelityBlog/' + lang })
    await page.addInitScript(() => localStorage.setItem('blog-language', 'en'))
    await page.goto('http://127.0.0.1:4321/bots/commands/')
    await expect(page.locator('html')).toHaveAttribute('lang', lang)
    await expect(page).toHaveURL(/bots\/commands\/$/)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href', 'https://blog.velity.app/bots/commands-' + lang + '/',
    )
    expect(await page.evaluate(() => localStorage.getItem('blog-language'))).toBe('en')
    await page.close()
  }
})

test('Uzun seride bölüme git, seçili adımı görünür tut ve dar ekrana geç', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/bots/')
  await page.locator('.track summary').click()
  await page.locator('.track .jump > button').click()
  const last = page.locator('.jump .choices button').last()
  const target = await last.getAttribute('value')
  await last.click()
  const step = page.locator('[data-step="' + target + '"]')
  await expect(step).toBeFocused()
  await expect(step).toBeInViewport()
  await step.click()
  const panel = page.locator('aside details').first()
  if (page.viewportSize().width <= 920) await panel.locator('summary').click()
  await expect(panel.locator('[aria-current=step]')).toBeInViewport()
  await page.setViewportSize({ width: 1090, height: 760 })
  await expect(panel.locator('[aria-current=step]')).toBeInViewport()
  await page.setViewportSize({ width: 360, height: 760 })
  await expect(panel).toHaveJSProperty('open', false)
  await switchLanguage(page, 'tr')
  await panel.locator('summary').click()
  await expect(panel.locator('[aria-current=step]')).toBeInViewport()
})

test('Başlık eşleşmesi, açık sıralama tercihi ve son sayfa', async ({ page }) => {
  await page.goto('/')
  const input = page.getByRole('searchbox')
  await input.fill('incoming attachment')
  const sort = page.locator('.sort [aria-pressed=true]')
  await expect(sort).toHaveAttribute('value', 'match')
  await expect(page.locator('.card').first()).toHaveAttribute('data-path', '/bots/incoming-file/')
  await page.locator('.sort > button').click()
  await page.locator('.sort [value=new]').click()
  await page.reload()
  await expect(sort).toHaveAttribute('value', 'new')
  await input.fill('')
  await expect(page).toHaveURL(/4321\/home-en\/$/)
  await page.locator('.pager a:not([rel])').last().click()
  await expect(page.locator('.pager [rel=next]')).toHaveCount(0)
  await expect(page.locator('.pager [rel=prev]')).toBeVisible()
  await expect(page.locator('.card').first()).toBeVisible()
})

test('404 araması, kısa sayfalarda altbilgi ve klavyeyle sıralama', async ({ page }) => {
  expect((await page.goto('/missing/deep/path/')).status()).toBe(404)
  const robots = page.locator('meta[name=robots]')
  await expect(robots).toHaveAttribute('content', /^noindex/)
  await expect(page.locator('link[rel=canonical],script[type="application/ld+json"]')).toHaveCount(
    0,
  )
  await switchLanguage(page, 'tr')
  await expect(page.locator('h1')).toHaveText('Sayfa bulunamadı')
  await expect
    .poll(() =>
      page
        .locator('footer')
        .evaluate((el) => Math.round(el.getBoundingClientRect().bottom - innerHeight)),
    )
    .toBe(0)
  await page.getByRole('searchbox').fill('hesap')
  await page.getByRole('searchbox').press('Enter')
  await expect(page).toHaveURL(/\/?\?q=hesap/)
  await expect(robots).toHaveAttribute('content', /^noindex/)
  const trigger = page.locator('.sort > button')
  await trigger.press('ArrowDown')
  await expect(page.locator('.sort [value=match]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await trigger.press('End')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/s=az/)
  await page.locator('.results a').click()
  await expect(robots).toHaveAttribute('content', /^index/)
})

test('Sıralama seçenekleri menüde ve ekran içinde kalır', async ({ page }) => {
  await page.goto('/getting-started/')
  await page.locator('.sort > button').click()
  const menu = page.locator('.sort .choices')
  const bounds = await menu.boundingBox()
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize().width)
  for (const option of await menu.locator('button:visible').all()) {
    const rect = await option.boundingBox()
    expect(rect.x).toBeGreaterThanOrEqual(bounds.x)
    expect(rect.x + rect.width).toBeLessThanOrEqual(bounds.x + bounds.width)
    expect(rect.y + rect.height).toBeLessThanOrEqual(bounds.y + bounds.height)
  }
  await page.locator('.sort [value=old]').click()
  await expect(page).toHaveURL(/s=old/)
  await expect(menu).toBeHidden()
})
