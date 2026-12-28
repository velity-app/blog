---
title: Dinleyici çalışma süresini saniye olarak göster
description: SDK saatini dönüştür ve istemcinin hazır olma anını doğrula.
date: 2026-12-28
order: 1415
related:
  - bot/typing-indicator
  - bot/edit-status
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`uptime.mjs`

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
      name: 'uptime',
      description: 'Report receiver uptime in seconds',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'uptime') return
  if (bot.isReady()) return ctx.reply(Math.floor(bot.uptime / 1000) + ' s')
})

await bot.login(token)
```

## Deneme

```sh
node uptime.mjs
```

Birkaç saniye arayla iki kez `/uptime` çalıştır. Farkı geçen saniyeyle karşılaştır. Değer çalışan istemciden milisaniye olarak gelir. Yeni başlangıç için süreci yeniden başlat.
