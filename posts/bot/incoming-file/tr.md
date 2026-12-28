---
title: Gelen eki teslim sırasında kontrol et
description: Erişim geçerliyken özgün olayı kullan.
date: 2026-12-28
order: 1475
related:
  - bot/text-file
  - bot/two-files
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`incoming-file.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message', async (m) => {
  const file = m.attachments.find((a) => a.kind === 'file')
  if (!file) return
  const media = await bot.getMedia(m.event, file)
  console.log(media.kind)
})
await bot.login(token)
```

## Deneme

```sh
node incoming-file.mjs
```

İzinli sohbete bir belge gönder. Yalnızca medya türü yazılmalı. Dönen URL’yi kaydetme. Kopyalanmış olay veya gecikmiş çağrı aktif teslim bilgisini yeniden kullanamaz.
