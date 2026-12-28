---
title: Çıkarılan grubun durumunu temizle
description: Yalnızca kanal kimliği içeren ayrılmayı işle.
date: 2026-12-28
order: 1195
related:
  - bot/welcome
  - bot/group-welcome
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`group-exit.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Groups] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const seen = new Set()
bot.on('group_added', (c) => {
  seen.add(c.id)
  console.log(seen.size)
})
bot.on('group_removed', (c) => {
  seen.delete(c.id)
  console.log(seen.size)
})
await bot.login(token)
```

## Deneme

```sh
node group-exit.mjs
```

Botu test grubuna ekleyip çıkar. Sayı sıfıra dönmeli. Küme yalnızca başlangıçtan beri görülen katılımları izler, yetkilendirme amacıyla kullanma.
