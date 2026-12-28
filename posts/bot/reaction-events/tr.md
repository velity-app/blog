---
title: Tepki ekleme ile kaldırmayı ayır
description: Her teslimi yeni oy saymadan beğeni olaylarını izle.
date: 2026-12-28
order: 1235
related:
  - bot/react
  - bot/message-edit
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`reaction-events.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Reactions] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('reaction_update', (r) => {
  if (r.emoji.name === '👍') console.log(r.added ? 'Added' : 'Removed')
})
await bot.login(token)
```

## Deneme

```sh
node reaction-events.mjs
```

Beğeni ekleyip kaldır. İki yönü de gözle. Diğer emojiler satır üretmemeli. Kalıcı sayım için her teslimde artırmak yerine mesaj ve kullanıcı bazında kayıt tut.
