---
title: İki atölye tercihi al
description: En az ve en çok seçim sayılarını açıkça belirle.
date: 2026-12-28
order: 1135
related:
  - bot/butonlar
  - bot/single-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`multi-select.mjs`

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
      name: 'topics',
      description: 'Collect two workshop interests',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'topics') return
  return ctx.reply('Workshop', {
    components: [
      {
        type: 'select',
        custom_id: 'pair',
        label: 'Pick two',
        minValues: 2,
        maxValues: 2,
        options: ['art', 'code', 'design'].map((id) => ({
          id,
          label: id,
        })),
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type === 'select' && c.custom_id === 'pair')
    return c.reply('Selected: ' + c.values.choices.join(' + '))
})
await bot.login(token)
```

## Deneme

```sh
node multi-select.mjs
```

`/topics` içinde iki konu seç. Yanıtın iki kimliği de içerdiğini doğrula. Üçüncü seçim sınır dışıdır. Sonraki menün tek seçenekli olsa da choices dizisini kullanabilirsin.
