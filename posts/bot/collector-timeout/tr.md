---
title: Toplayıcının neden durduğunu incele
description: Zaman aşımı ile sayı sınırına ulaşmayı ayır.
date: 2026-12-28
order: 1385
related:
  - bot/one-answer
  - bot/keyword
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`collector-timeout.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands, Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'sample',
      description: 'Inspect why a collector ended',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'sample') return
  if (ctx.channel.isGroup) return
  const run = ctx.channel.createMessageCollector({
    max: 2,
    time: 15000,
    filter: (m) => m.author?.id === ctx.user.id,
  })
  void run.done.then((items) => console.log(run.reason, items.length))
  await ctx.send('Send two messages within 15 seconds')
})

await bot.login(token)
```

## Deneme

```sh
node collector-timeout.mjs
```

Özelde `/sample` gönder. İlkinde 15 saniye yanıt verme. Sonrakinde iki mesaj gönder. Konsolda time ve limit sonuçlarını karşılaştır. Süreç yeniden başlayınca bellekteki toplayıcılar kaybolur.
