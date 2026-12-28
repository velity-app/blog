---
title: Görünen ilk açık eki çözümle
description: Medya referansı bulununca topluluk taramasını durdur.
date: 2026-12-28
order: 1545
related:
  - bot/community-cursor
  - bot/community-replies
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`community-media.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
let inspected = 0
for await (const post of bot.community.posts.iterate({ limit: 10 })) {
  const ref = post.media[0]
  if (ref) {
    const result = await bot.getPostMedia(post, ref)
    console.log(result.kind)
    break
  }
  if (++inspected >= 10) {
    console.log('No attachment in ten posts')
    break
  }
}
```

## Deneme

```sh
node community-media.mjs
```

En çok on kayıt incele ve yalnızca medya türünü yaz. Sonraki görünürlük değişimi yine erişimi engelleyebilir. Dönen medya URL’sini uygulama günlüklerine yazma.
