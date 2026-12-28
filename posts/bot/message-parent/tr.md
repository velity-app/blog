---
title: Görünen yanıt hedefini getir
description: Alıntılı ve alıntısız komutları işle.
date: 2026-12-28
order: 1345
related:
  - bot/newer-page
  - mesajlasma/reply
  - bot/cache-hit
  - bot/recent-messages
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`message-parent.mjs`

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
      name: 'parent',
      description: 'Resolve a visible reply parent',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'parent') return
  if (!ctx.message.replyToMessageId) return ctx.reply('No quote')
  const parent = await ctx.message.fetchReference()
  return ctx.reply(parent ? 'Parent available' : 'Parent unavailable')
})

await bot.login(token)
```

## Deneme

```sh
node message-parent.mjs
```

`/parent` komutunu tek başına ve yanıt olarak gönder. Eksik hedef ile reddedilmiş istek farklıdır. Reddedileni hata politikanla işle. Eski mesajı yeni kitleye kopyalama.
