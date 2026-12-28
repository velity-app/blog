---
title: Teslimi durdurmadan tek yanıt bekle
description: Soruyu başlatan kişiyle sınırlı kanal toplayıcısı kullan.
date: 2026-12-28
order: 1375
related:
  - bot/collector-timeout
  - bot/keyword
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`one-answer.mjs`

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
      name: 'ask',
      description: 'Wait for one answer without blocking delivery',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ask') return
  if (ctx.channel.isGroup) return
  await ctx.send('Send one answer in 30 seconds')
  ctx.channel.createMessageCollector({
    max: 1,
    time: 30000,
    filter: (m) => m.author?.id === ctx.user.id,
    onCollect: async (m) => {
      await m.reply('Received')
    },
  })
})

await bot.login(token)
```

## Deneme

```sh
node one-answer.mjs
```

Özel sohbette `/ask` dene ve 30 saniye içinde cevap gönder. Sıralı teslim sürsün diye komut işleyicisinden çık. İçeride sonraki olayı beklemek süre aşımına yol açabilir.
