---
title: Yeniden teslimde sabit yanıt anahtarı kullan
description: İşlem anahtarını olaydan ve amaçlanan etkiden türet.
date: 2026-12-28
order: 1445
related:
  - bot/repeat-tap
  - bot/butonlar
  - bot/connection-log
  - bot/listeners
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`retry-key.mjs`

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
      name: 'ticket',
      description: 'Keep a stable reply key on redelivery',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ticket') return
  const { createHash } = await import('node:crypto')
  const key = createHash('sha256')
    .update('ticket:' + ctx.updateId)
    .digest('hex')
  await ctx.send('Ticket received', { idempotencyKey: key })
})

await bot.login(token)
```

## Deneme

```sh
node retry-key.mjs
```

İki kez `/ticket` gönder. Ayrı komutların olay kimlikleri farklıdır. Aynı teslim tekrarlandığında anahtarı ve içeriği koru. Dış işlemler için veritabanında ayrı benzersiz kayıt sakla.
