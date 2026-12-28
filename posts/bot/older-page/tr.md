---
title: Bir önceki mesaj sayfasını getir
description: Son mesaj kimliğiyle ilerle ve boş ilk sayfayı işle.
date: 2026-12-28
order: 1285
related:
  - bot/recent-messages
  - bot/newer-page
  - bot/history-iterator
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`older-page.mjs`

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
      name: 'older',
      description: 'Fetch the next older page',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'older') return
  const first = await ctx.channel.fetchMessages({ limit: 5 })
  const before = first.at(-1)?.id
  if (!before) return ctx.reply('No history')
  const older = await ctx.channel.fetchMessages({ limit: 5, before })
  return ctx.reply('Earlier messages: ' + older.length)
})

await bot.login(token)
```

## Deneme

```sh
node older-page.mjs
```

Beşten fazla mesaj olan sohbette `/older` çalıştır. İkinci sayfa sınır mesajını içermez. İlk öğenin kimliğini kullanırsan sayfalar örtüşebilir.
