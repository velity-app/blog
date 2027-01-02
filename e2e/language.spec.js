import { test, expect } from '@playwright/test'

test('Ana adres varsayılan olarak İngilizce sunulur, eski adresler kalıcı yönlenir', async ({
  request,
}) => {
  for (const [path, lang] of [
    ['/', 'tr-TR'],
    ['/', 'de-DE'],
    ['/bots/', 'tr-TR'],
    ['/bots/first-bot/', 'tr-TR'],
  ]) {
    const response = await request.get(path, {
      headers: { 'Accept-Language': lang, 'Sec-Fetch-Mode': 'navigate' },
      maxRedirects: 0,
    })
    expect(response.status(), path).toBe(200)
    expect(await response.text()).toContain('<html lang="en">')
  }

  for (const [legacy, target] of [
    ['/home-en/', '/'],
    ['/home-tr/', '/tr/'],
    ['/bots-en/', '/bots/'],
    ['/bots-tr/', '/tr/bots/'],
    ['/bots/first-bot-en/?src=app', '/bots/first-bot/?src=app'],
    ['/bots/first-bot-tr/?src=app', '/tr/bots/first-bot/?src=app'],
  ]) {
    const response = await request.get(legacy, { maxRedirects: 0 })
    expect(response.status(), legacy).toBe(301)
    expect(new URL(response.headers().location, response.url()).href).toBe(
      new URL(target, response.url()).href,
    )
  }
})

test('JavaScript kapalıyken SEO hreflang önerisi ve /tr/ dil bağlantıları çalışır', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, locale: 'tr-TR', javaScriptEnabled: false })
  await page.goto('/bots/first-bot/?src=app#install-the-package')
  await expect(page).toHaveURL(/\/bots\/first-bot\/\?src=app#install-the-package$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('link[rel="alternate"][hreflang="tr"]')).toHaveAttribute(
    'href',
    'https://blog.velity.app/tr/bots/first-bot/',
  )
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    'href',
    'https://blog.velity.app/bots/first-bot/',
  )
  await page.locator('header noscript a[lang=tr]').click()
  await expect(page).toHaveURL(/\/tr\/bots\/first-bot\/$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
  await expect(page.locator('.adjacent a').last()).toHaveAttribute('href', '/tr/bots/commands/')
  await page.close()
})

test('Dil değiştirirken güncel bölüm, sorgu ve geri tuşu çalışır', async ({ page }) => {
  await page.goto('/tr/bots/first-bot/?source=share')
  await page.evaluate(() => {
    location.hash = 'install-the-package'
  })
  await page.locator('#language').click()
  await page.locator('#languages a[lang=en]').click()
  await expect(page).toHaveURL(/\/bots\/first-bot\/\?source=share#install-the-package$/)
  await expect(page.locator('.prose :target')).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/tr\/bots\/first-bot\/\?source=share#install-the-package$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
})
