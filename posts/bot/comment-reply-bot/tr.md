---
title: Açık yorum etiketine yanıt ver
description: Etiketle gelen üst gönderiyi kullanarak aynı dizide yanıt ver.
date: 2026-12-28
order: 1265
related:
  - bot/community-replies
  - bot/community
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`comment-reply-bot.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Comments] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('commentMention', (c) =>
  c.send('Media items in this post: ' + c.post.media.length),
)
await bot.login(token)
```

## Deneme

```sh
node comment-reply-bot.mjs
```

Erişilebilir açık gönderi altında botu etiketle. Yanıttaki ek sayısını kontrol et. Gönderimde görünürlük tekrar denetlenir. Yorum etiketi dizide bir yanıta izin verir, özel sohbete erişim sağlamaz.
