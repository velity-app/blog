---
title: Silinen mesajın yerel işaretini kaldır
description: Önbellekte metin yokken bile kanal ve mesaj kimliklerini kullan.
date: 2026-12-28
order: 1225
related:
  - bot/message-edit
  - bot/cache-hit
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`message-delete.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Messages, Intents.MessageDeletes],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const recent = new Set()
bot.on('message', (m) => {
  recent.add(JSON.stringify([m.channel.id, m.id]))
  if (recent.size > 200) recent.delete(recent.values().next().value)
})
bot.on('message_delete', (m) => {
  recent.delete(JSON.stringify([m.channel.id, m.id]))
  console.log(recent.size)
})
await bot.login(token)
```

## Deneme

```sh
node message-delete.mjs
```

Deneme mesajı gönderip geri çek. Kümeden işareti düşer. Önbellekte olmayan eski mesajı silmek değişiklik yapmaz. Örnek yalnızca yakın tarihli 200 işareti tutar.
