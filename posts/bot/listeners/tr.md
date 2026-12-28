---
title: Geçici dinleyiciyi kaldır
description: Aynı fonksiyon referansıyla geri çağırmayı kaldır.
date: 2026-12-28
order: 1435
related:
  - bot/keyword
  - bot/grup-etiketleri
  - bot/connection-log
  - bot/retry-key
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`listeners.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const probe = () => {
  console.log('Observed')
  bot.off('message', probe)
}
bot.on('message', probe)
console.log(bot.listenerCount('message'))
await bot.login(token)
```

## Deneme

```sh
node listeners.mjs
```

İki mesaj gönder. Geçici günlük bir kez görünmeli. off çağrısına yeni ok fonksiyonu verirsen asıl dinleyici kalır. Koşulsuz tek olay için once kullan.
