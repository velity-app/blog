---
title: Sabit anahtarla metin duyurusu yayımla
description: Gönderilen yazıyla inceleme bekleyen yazıyı ayırt et.
date: 2026-12-28
order: 1495
related:
  - bot/retry-key
  - bot/edit-status
  - bot/community
  - bot/publish-image
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`publish-text.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const post = await bot.publishPost({
  text: 'Workshop bulletin · test publication',
  idempotencyKey: 'workshop_bulletin_v1',
  commentsEnabled: false,
})
console.log(
  post.status === 'held_for_review' ? 'Awaiting review' : post.status,
)
```

## Deneme

```sh
node publish-text.mjs
```

Herkese açık paylaşım yapar. Yalnızca yetkili test botu kullanıp önce metni incele. Aynı işlemde aynı anahtarı koru. Bu anahtarla değişen içerik 409 döndürebilir. Bekleyen sonuç inceleme gerektirir.
