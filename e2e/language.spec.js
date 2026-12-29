import { test, expect } from '@playwright/test'

test('Tarayıcı tercihi yalnızca dil eki olmayan sayfaları yönlendirir', async ({ request }) => {
  for (const [path, lang, target] of [
    ['/', 'tr-TR', '/home-tr/'],
    ['/', 'de-DE', '/home-en/'],
    ['/bots', 'en-GB', '/bots-en/'],
    ['/bots/page/2/', 'tr;q=0.5,en-US', '/bots/page/2-en/'],
    ['/bots/first-bot/?src=app', 'de,tr;q=0.9', '/bots/first-bot-tr/?src=app'],
  ]) {
    const response = await request.get(path, {
      headers: { 'Accept-Language': lang, 'Sec-Fetch-Mode': 'navigate' },
      maxRedirects: 0,
    })
    expect(response.status()).toBe(302)
    expect(new URL(response.headers().location, response.url()).href).toBe(new URL(target, response.url()).href)
    expect(response.headers()['cache-control']).toContain('no-store')
    expect(response.headers().vary.toLowerCase()).toContain('accept-language')
  }
})

test('JavaScript kapalıyken dil etiketi, bölüm ve doğrudan bağlantılar korunur', async ({
  browser, baseURL,
}) => {
  const page = await browser.newPage({ baseURL, locale: 'tr-TR', javaScriptEnabled: false })
  await page.goto('/bots/first-bot/?src=app#install-the-package')
  await expect(page).toHaveURL(/first-bot-tr\/\?src=app#install-the-package$/)
  await expect(page.locator('.prose :target')).toHaveText('Paketi kur')
  await page.locator('header noscript a[lang=en]').click()
  await expect(page).toHaveURL(/first-bot-en\/$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.adjacent a').last()).toHaveAttribute('href', '/bots/commands-en/')
  await page.close()
})

test('Dil değiştirirken güncel bölüm, sorgu ve geri tuşu çalışır', async ({ page }) => {
  await page.goto('/bots/first-bot-tr/?source=share')
  await page.evaluate(() => { location.hash = 'install-the-package' })
  await page.locator('#language').click()
  await page.locator('#languages a[lang=en]').click()
  await expect(page).toHaveURL(/first-bot-en\/\?source=share#install-the-package$/)
  await expect(page.locator('.prose :target')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/first-bot-tr\/\?source=share#install-the-package$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
})
