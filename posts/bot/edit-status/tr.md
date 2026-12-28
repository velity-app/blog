---
title: Durum mesajını yerinde güncelle
description: Her düzenlemenin döndürdüğü sürümü yeniden kullan.
date: 2026-12-28
order: 1395
related:
  - bot/typing-indicator
  - bot/uptime
  - bot/retry-key
  - bot/publish-text
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`edit-status.mjs`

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
      name: 'progress',
      description: 'Update a status message in place',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'progress') return
  const msg = await ctx.send('Queued')
  const step = await bot.editMessage(
    ctx.chatId,
    msg.id,
    'Working',
    msg.revision,
  )
  await bot.editMessage(ctx.chatId, msg.id, 'Ready', step.revision)
})

await bot.login(token)
```

## Deneme

```sh
node edit-status.mjs
```

`/progress` çalıştır. Tek balon Ready durumunda bitmeli. Önceki sürüm sonraki düzenlemeye girer. HTTP 409 eski sürümü belirtir. Yeniden denemeden güncel durumu kontrol et. Bot düzenlemeleri 15 dakika içinde yapılmalı.
