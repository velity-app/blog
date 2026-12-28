---
title: Ondalıklı mesafeleri dönüştür
description: Hatalı ondalığı sessizce kabul etmeden kilometreyi mile çevir.
date: 2026-12-28
order: 1065
related:
  - bot/seat-count
  - bot/option-errors
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`decimal.mjs`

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
      name: 'miles',
      description: 'Convert decimal distances',
      options: [
        { name: 'km', description: 'km', type: 'NUMBER', required: true },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'miles') return
  const km = ctx.options.getNumber('km')
  if (!ctx.options.valid || km === undefined || km < 0)
    return ctx.reply('Example: /miles 2.5')
  return ctx.reply((km / 1.609344).toFixed(2) + ' mi')
})

await bot.login(token)
```

## Deneme

```sh
node decimal.mjs
```

`/miles 2.5` ile 1.55 mi al. `2,5` ve negatif sayı dene. Ayrıştırıcı nokta bekler, işleyici ise negatif mesafeyi engeller.
