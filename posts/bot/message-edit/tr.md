---
title: Düzenlemeyi önceki kayıtla karşılaştır
description: Mesajları günlüğe yazmadan metin değişimini algıla.
date: 2026-12-28
order: 1215
related:
  - bot/message-delete
  - bot/cache-hit
  - bot/reaction-events
  - bot/react
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`message-edit.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Messages, Intents.MessageEdits],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message_edit', (before, after) => {
  console.log(
    before.partial
      ? 'No baseline'
      : before.content === after.content
        ? 'Same text'
        : 'Changed text',
  )
})
await bot.login(token)
```

## Deneme

```sh
node message-edit.mjs
```

Bir mesaj gönderip düzelt. Dinleyiciyi yeniden başlatıp eski mesajı düzenlediğinde günlüğü karşılaştır. Kısmi önceki kayıtta eski metin bulunmaz. Grup düzenlemeleri tam okuma ister.
