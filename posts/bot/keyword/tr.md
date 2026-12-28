---
title: Belirli bir anahtar kelimeyi yanıtla
description: İlgisiz ifadeleri yakalamadan boşlukları işle.
date: 2026-12-28
order: 1205
related:
  - bot/listeners
  - bot/grup-etiketleri
  - bot/one-answer
  - bot/collector-timeout
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`keyword.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message', (m) => {
  if (!m.channel.isGroup && m.content.trim().toLowerCase() === 'hours')
    return m.reply('Mon–Fri · 10:00–17:00')
})
await bot.login(token)
```

## Deneme

```sh
node keyword.mjs
```

Özelde “ HOURS ” ve “What are your hours?” gönder. Yalnızca ilki eşleşir. Messages açık olsa da normal grup mesajları geniş okuma izni gerektirir.
