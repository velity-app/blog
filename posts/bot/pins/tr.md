---
title: Sohbeti taramadan sabitlenenleri bul
description: Sabit mesaj sayfasını oku ve boş durumu işle.
date: 2026-12-28
order: 1355
related:
  - bot/moderator-pin
  - bot/recent-messages
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`pins.mjs`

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
      name: 'pins',
      description: 'List pinned items without scanning the chat',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pins') return
  const pins = await ctx.channel.messages.fetchPinned()
  return ctx.reply(
    pins.length
      ? 'Pinned on first page: ' + pins.length
      : 'No visible pins',
  )
})

await bot.login(token)
```

## Deneme

```sh
node pins.mjs
```

Bir deneme mesajını sabitle ve `/pins` gönder. Kaldırıp karşılaştır. Daha fazla sayfa için `iterate({ pinned: true, limit: 100 })` kullan. Grupta geçmiş erişimi gerekir.
