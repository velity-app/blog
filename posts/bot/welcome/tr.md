---
title: Yeni özel sohbeti karşıla
description: Her mesajda tekrarlamak yerine başlangıç olayında tanıtım gönder.
date: 2026-12-28
order: 1175
related:
  - bot/group-welcome
  - bot/group-exit
  - bot/bot-contact
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`welcome.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Chats] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('chatStarted', (c) =>
  c.send('Welcome to the workshop. Ask the organizer for access.'),
)
await bot.login(token)
```

## Deneme

```sh
node welcome.mjs
```

Yeni deneme sohbeti başlat, ardından iki normal mesaj gönder. Karşılama chatStarted olayına bağlıdır. Zaten aktif sohbette sıradan mesaj yeni başlangıç üretmeyebilir.
