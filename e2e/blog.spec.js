import { test, expect } from '@playwright/test'

test('Konu, tam metin, kalıcı yer imi ve tema', async ({ page }, info) => {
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
  const privacy = await page.locator('.card[data-topic="gizlilik"]').count()
  const sessions = page.locator('.card[data-path="/posts/gizlilik/oturumlar/"]')
  expect(total).toBeGreaterThan(privacy)
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', page.viewportSize().width)
  await page.getByRole('button', { name: 'Gizlilik', exact: true }).click()
  await expect(cards).toHaveCount(privacy)
  await page.getByRole('searchbox').fill('diger oturumlari')
  await expect(sessions).toBeVisible()
  await page.reload()
  await expect(sessions).toBeVisible()
  await sessions.locator('button').click()
  await page.getByRole('link', { name: 'Kaydedilenler' }).click()
  await expect(cards).toHaveCount(1)
  await cards.locator('a').click()
  await page.getByRole('button', { name: 'Koyu tema' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveClass('dark')
  await expect(page.locator('.post .bookmark')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.post .bookmark').click()
  await page.getByRole('link', { name: 'Kaydedilenler' }).click()
  await expect(page.locator('.empty')).toBeVisible()
  await page.locator('.empty button').click()
  await expect(cards).toHaveCount(total)
  expect(errors).toEqual([])
})

test('Yazılar, kod blokları, görseller ve bölüm bağlantıları', async ({ page }, info) => {
  await page.goto('/')
  await page.getByRole('combobox').selectOption('az')
  const paths = await page.locator('.card a').evaluateAll((links) => links.map((a) => a.pathname))
  for (const path of paths) {
    const response = await page.goto(path)
    expect(response.status()).toBe(200)
    await expect(page.locator('.post h1')).toBeVisible()
    await expect(page.locator('body')).toHaveJSProperty('scrollWidth', page.viewportSize().width)
    expect(await page.locator('.cover').evaluate((img) => img.naturalWidth)).toBeGreaterThan(0)
    for (const link of await page.locator('aside nav a').all()) {
      const id = (await link.getAttribute('href')).slice(1)
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(1)
    }
    const blocks = await page.locator('.prose pre').count()
    await expect(page.locator('.prose pre button')).toHaveCount(blocks)
    if (path === '/posts/bot/ilk-bot/') {
      expect(blocks).toBeGreaterThan(0)
      await page.screenshot({ path: info.outputPath('article.png') })
    }
  }
  expect((await page.goto('/missing')).status()).toBe(404)
})
