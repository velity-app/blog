---
title: Bot gönderisi için fotoğraf hazırla
description: Yayın amacıyla yüklenen görseli onaylı gönderiye bağla.
date: 2026-12-28
order: 1505
related:
  - bot/avatar
  - bot/bot-username
  - bot/publish-text
  - bot/community
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`publish-image.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
if (process.env.PUBLISH !== 'yes')
  throw Error('Review the public post first')
const { readFile } = await import('node:fs/promises')
const photo = await bot.upload(await readFile('venue.png'), {
  kind: 'image',
  mime: 'image/png',
  purpose: 'post',
})
console.log('Keep for retry', photo.id)
const result = await bot.publishPost({
  text: 'Venue preview',
  media: [photo],
  idempotencyKey: 'venue_preview_01',
})
console.log(result.status)
```

## Deneme

```sh
node publish-image.mjs
```

İzinli görseli venue.png olarak koy. Betik yalnızca PUBLISH=yes ile yayımlar. Tekrarda ilk ek referansını ve anahtarı koru. Baytlar aynı görünse de yeni yükleme isteği değiştirebilir.
