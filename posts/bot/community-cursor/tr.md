---
title: Topluluk sorgusunu kaldığı yerden sürdür
description: İmleçle ilerlerken filtreleri aynı tut.
date: 2026-12-28
order: 1525
related:
  - bot/community-media
  - bot/community-replies
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`community-cursor.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const posts = bot.community.posts
const first = await posts.fetch({ limit: 5 })
if (first.nextCursor) {
  const second = await posts.fetch({ limit: 5, cursor: first.nextCursor })
  console.log('Second page', second.items.length)
} else console.log('End')
```

## Deneme

```sh
node community-cursor.mjs
```

Açık gönderilere erişebilen test botuyla çalıştır. Boş imleç gezinmeyi bitirir. Gönderi imlecini yorumlarda veya başka hesapta kullanma. İki yönetici dakikada 60 sayfa bütçesini paylaşır.
