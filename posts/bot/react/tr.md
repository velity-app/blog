---
title: Komutu tepkiyle onayla
description: İkinci balon göndermeden komutu işaretle.
date: 2026-12-28
order: 1245
related:
  - bot/reaction-events
  - bot/message-edit
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`react.mjs`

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
      name: 'seen',
      description: 'Acknowledge a command with a reaction',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'seen') return
  await ctx.message.react('✅')
})

await bot.login(token)
```

## Deneme

```sh
node react.mjs
```

`/seen` gönder. Tepkinin komut üzerinde göründüğünü doğrula. Botun eklediği tepkiyi geri almak için aynı mesajda `ctx.message.unreact("✅")` çağır.
