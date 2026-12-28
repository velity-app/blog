---
title: Koltuk sayısını doğrula
description: SDK tam sayıyı ayrıştırdıktan sonra rezervasyon aralığını denetle.
date: 2026-12-28
order: 1055
related:
  - bot/decimal
  - bot/option-errors
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`seat-count.mjs`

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
      name: 'seats',
      description: 'Validate a seat count',
      options: [
        {
          name: 'count',
          description: 'count',
          type: 'INTEGER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'seats') return
  const n = ctx.options.getInteger('count')
  if (!ctx.options.valid || n === undefined || n < 1 || n > 6)
    return ctx.reply('/seats 1–6')
  return ctx.reply('Tables needed: ' + Math.ceil(n / 2))
})

await bot.login(token)
```

## Deneme

```sh
node seat-count.mjs
```

0, 1, 6, 7 ve 2.5 dene. Yalnızca birden altıya tam sayılar tahmine ulaşmalı. Rezervasyon kaydedilmez. Ayrıştırma başarılı olsa bile iş kuralını kontrol et.
