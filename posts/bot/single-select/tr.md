---
title: Tek seçimli menüyü yönlendir
description: Kısa seçenek kimliğini uzun mekân tarifine eşleştir.
date: 2026-12-28
order: 1125
related:
  - bot/butonlar
  - bot/multi-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`single-select.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Commands, Intents.Interactions],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'venue',
      description: 'Route a single-choice menu',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'venue') return
  return ctx.reply('Meeting point', {
    components: [
      {
        type: 'select',
        custom_id: 'venue',
        label: 'Where?',
        options: [
          { id: 'park', label: 'Park' },
          { id: 'pier', label: 'Pier' },
        ],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'select' || c.custom_id !== 'venue') return
  if (c.values.choice === 'park') return c.reply('East gate')
  if (c.values.choice === 'pier') return c.reply('Dock 2')
})
await bot.login(token)
```

## Deneme

```sh
node single-select.mjs
```

`/venue` gönderip Park seç ve onayla. Doğu kapısı görünmeli. Varsayılan seçim sayısı birdir. Eylem kimliğini seçenek kimliklerinden ayrı tut.
