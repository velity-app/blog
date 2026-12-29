import { test, expect } from '@playwright/test'

test('Blog kendi ön yükleme kurallarını sunar', async ({ request }) => {
  for (const path of ['/home-en/', '/bots/first-bot-tr/', '/bots/page/2-en/']) {
    const response = await request.get(path)
    expect(response.headers()['speculation-rules']).toBe('"/navigation-rules.json"')
    expect(response.headers()['cache-control']).toMatch(/max-age=60\b/)
    expect(await response.text()).not.toContain('speculationrules')
  }
  const rules = await request.get('/navigation-rules.json')
  expect(rules.headers()['content-type']).toContain('application/speculationrules+json')
  expect(await rules.json()).toEqual({ prefetch: [] })
})

test('Sonraki rehber bir kere yüklenir ve tıklamada tarayıcı önbelleğinden açılır', async ({
  page,
}, info) => {
  const target = '/bots/commands-tr/'
  const mobile = info.project.name === 'mobile'
  const requests = []
  page.on('request', (req) => {
    if (req.resourceType() === 'fetch') requests.push(new URL(req.url()).pathname)
  })
  await page.goto('/bots/first-bot-tr/')
  const next = page.locator('.adjacent a').last()
  const loaded = page.waitForResponse((r) =>
    r.request().resourceType() === 'fetch' && new URL(r.url()).pathname === target,
  )
  if (mobile) await next.scrollIntoViewIfNeeded()
  else await next.hover()
  const response = await loaded
  expect(response.status()).toBe(200)
  expect((await response.request().allHeaders())['sec-purpose']).toBeUndefined()
  await response.finished()
  await next.focus()
  await page.waitForTimeout(200)
  expect(requests).toEqual([target])
  if (mobile) await next.tap()
  else await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new RegExp(target + '$'))
  await page.waitForLoadState('load')
  expect(await page.evaluate(() => performance.getEntriesByType('navigation')[0].transferSize)).toBe(0)
  await expect(page.locator('.post h1')).toBeVisible()
})

test('Veri tasarrufu açıkken bağlantıya odaklanmak indirme başlatmaz', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', {
    value: { saveData: true },
  }))
  const requests = []
  page.on('request', (req) => {
    if (req.resourceType() === 'fetch') requests.push(req.url())
  })
  await page.goto('/home-en/')
  const bots = page.locator('[data-filter="bot"]')
  await bots.focus()
  await page.waitForTimeout(250)
  expect(requests).toEqual([])
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/bots-en\/$/)
})
