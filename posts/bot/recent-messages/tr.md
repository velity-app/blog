---
title: Sınırlı geçmiş sayfası oku
description: Görünen son on mesajı al ve ek içerenleri say.
date: 2026-12-28
order: 1275
related:
  - bot/older-page
  - bot/newer-page
  - bot/history-iterator
  - bot/pins
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`recent-messages.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'recent',
      description: 'Read a bounded history page',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'recent') return
  const items = await ctx.channel.fetchMessages({ limit: 10 })
  return ctx.reply(
    items.filter((m) => m.attachments.length).length +
      ' with media out of ' +
      items.length,
  )
})

await bot.login(token)
```

## Deneme

```sh
node recent-messages.mjs
```

Test sohbetinde fotoğraf ve ardından `/recent` gönder. Sonuçlar yeniden eskiye gelir ve komutu içerebilir. Varsayılan sayfa 20, üst sınır 50’dir. Grupta tam okuma izni gerekir.
