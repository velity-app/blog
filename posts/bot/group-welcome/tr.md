---
title: Gruba katılım olayında bir kez selamla
description: Botun kendi üyelik olayına bağlı teslimi kullan.
date: 2026-12-28
order: 1185
related:
  - bot/welcome
  - bot/group-exit
  - bot/grup-etiketleri
  - groups/add-bot
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`group-welcome.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Groups] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('groupAdded', (c) =>
  c.send(
    'Workshop assistant joined. Ask the organizer about the schedule.',
  ),
)
await bot.login(token)
```

## Deneme

```sh
node group-welcome.mjs
```

Yöneticiden botu test grubuna eklemesini iste. Başka bir insanın eklenmesi karşılamayı tetiklememeli. Aynı iş için tek katılım dinleyicisi kaydet.
