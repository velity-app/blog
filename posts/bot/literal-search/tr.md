---
title: Mesajlarda belirli bir ifade ara
description: Düzenli ifade kurmadan yer adı ara.
date: 2026-12-28
order: 1315
related:
  - bot/time-window
  - bot/author-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`literal-search.mjs`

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
      name: 'pier',
      description: 'Search messages for a literal phrase',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pier') return
  const matches = await ctx.channel.messages.search({
    query: 'North Pier',
    limit: 20,
  })
  return ctx.reply('Matches on this page: ' + matches.length)
})

await bot.login(token)
```

## Deneme

```sh
node literal-search.mjs
```

“Meet at North Pier” gönderip `/pier` çalıştır. Sonuç yalnızca mevcut sayfayı sayar. `North.*Pier` sorgusu noktalama işaretlerini de arar. Grup aramalarını onaylanmış amaçlarla sınırla.
