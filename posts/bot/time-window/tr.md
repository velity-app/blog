---
title: UTC gün başından beri mesajları say
description: Milisaniye damgalarıyla başlangıcı dahil, sonu hariç aralık kur.
date: 2026-12-28
order: 1335
related:
  - bot/literal-search
  - bot/author-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`time-window.mjs`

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
      name: 'today',
      description: 'Count messages since midnight UTC',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'today') return
  const since = new Date().setUTCHours(0, 0, 0, 0)
  const items = await ctx.channel.messages.search({
    since,
    until: since + 86400000,
    limit: 50,
  })
  return ctx.reply(
    'Today (UTC): ' + items.length + (items.length === 50 ? '+' : ''),
  )
})

await bot.login(token)
```

## Deneme

```sh
node time-window.mjs
```

`/today` çalıştır ve UTC tarihini yerel tarihle karşılaştır. Ertesi gece yarısındaki mesaj sonraki aralığa aittir. Elli sonuçta sayı alt sınırdır.
