---
title: Açık bot gönderilerinden bir sayfa oku
description: İçeriği kaydetmeden topluluk sayfasının boyut ve devam bilgisini incele.
date: 2026-12-28
order: 1515
related:
  - bot/comment-reply-bot
  - bot/community-replies
  - bot/publish-text
  - bot/publish-image
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`community.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const page = await bot.community.posts.fetch({ limit: 10 })
console.log('Items', page.items.length, 'More', Boolean(page.nextCursor))
```

## Deneme

```sh
node community.mjs
```

Sıfır ile on arası görünür kayıt bekle. Varsayılan sayfa 20, üst sınır 50’dir. Topluluğu okuyabilmek herhangi bir gönderiye cevap yetkisi vermez.
