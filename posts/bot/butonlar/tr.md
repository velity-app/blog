---
title: İki düğmeli program kartı oluştur
description: Görünen etiket değişse de dokunuşu sabit kimliğiyle yönlendir.
date: 2026-12-28
order: 1035
related:
  - bot/parametreler
  - bot/komutlar
  - bot/single-select
  - bot/multi-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## İki olayı dinle

`buttons.mjs`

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
      name: 'agenda',
      description: 'Build an agenda with two buttons',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'agenda') return
  return ctx.reply('Workshop', {
    components: [
      { type: 'button', custom_id: 'time', label: 'When?' },
      { type: 'button', custom_id: 'place', label: 'Where?' },
    ],
  })
})
bot.on('interaction', (ctx) => {
  if (ctx.type !== 'button') return
  if (ctx.custom_id === 'time') return ctx.reply('18:30')
  if (ctx.custom_id === 'place') return ctx.reply('Studio B')
})
await bot.login(token)
```

## Düğmeyi kontrol et

```sh
node buttons.mjs
```

`/agenda` gönderip iki düğmeyi dene. Yalnızca ilk etiketi değiştirip yeni kart gönder. Başlangıç saati yine görünmeli. Her dokunuş yeni olaydır, geri alınamaz işlemi doğrudan düğmeye bağlama.
