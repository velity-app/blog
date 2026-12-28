---
title: Tek bot gönderisinin yanıtlarını say
description: Açık yorum sorgusunu belirli bir gönderiye sınırla.
date: 2026-12-28
order: 1535
related:
  - bot/comment-reply-bot
  - bot/community
  - bot/community-cursor
  - bot/community-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`community-replies.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const [post] = (await bot.community.posts.fetch({ limit: 1 })).items
if (post) {
  const replies = await bot.community.comments.fetch({
    postId: post.id,
    limit: 20,
  })
  console.log('Visible replies on page', replies.items.length)
} else console.log('No posts')
```

## Deneme

```sh
node community-replies.mjs
```

Görünen son bot gönderisini kontrol et. postId verildiğinde bot yanıtları yanında görünen insan yanıtları da gelebilir. Uzunluk yalnızca bu sayfayı kapsar. Boş toplulukta tanımsız kaydı okumaktan kaçın.
