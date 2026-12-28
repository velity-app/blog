---
title: Gönderenin kendi eklerini bul
description: Yazar filtresi ile medya şartını birleştir.
date: 2026-12-28
order: 1325
related:
  - bot/literal-search
  - bot/time-window
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`author-media.mjs`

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
      name: 'mine',
      description: 'Find the sender’s own attachments',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'mine') return
  const matches = await ctx.channel.messages.search({
    authorId: ctx.user.id,
    hasMedia: true,
    limit: 50,
  })
  return ctx.reply('Your media messages on this page: ' + matches.length)
})

await bot.login(token)
```

## Deneme

```sh
node author-media.mjs
```

İki hesap da fotoğraf gönderince ikisinden de `/mine` dene. Yazar komut olayından alınır. Grup yanıtını herkes okuyabildiği için yalnızca sayı döndür.
