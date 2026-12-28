---
title: Bağlantının toparlanmasını izle
description: Anahtar ve mesaj gövdelerini yazmadan bağlantı değişimlerini izle.
date: 2026-12-28
order: 1425
related:
  - bot/command-list
  - bot/komutlar
  - bot/retry-key
  - bot/listeners
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`connection-log.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () => console.log('Ready', bot.readyAt))
bot.on('disconnect', () => console.log('Disconnected'))
bot.on('reconnect', (n) => console.log('Attempt', n))
bot.on('error', (e) => console.error(e.name))
try {
  await bot.login(token)
} catch {
  process.exitCode = 1
}
```

## Deneme

```sh
node connection-log.mjs
```

Geliştirme bağlantısı kullan. Geçici kesintide ready ile yeniden bağlanma denemelerini karşılaştır. Geçici hataları SDK yeniden denesin. Reddedilen girişte tekrar başlatmadan nedeni incele.
