---
title: Bot sabitlemesini tek düzenleyiciyle sınırla
description: Grup yönetim yetkisini kullanmadan göndereni doğrula.
date: 2026-12-28
order: 1405
related:
  - groups/bot-permissions
  - bot/grup-etiketleri
  - bot/pins
  - bot/recent-messages
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`moderator-pin.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'mark',
      description: 'Restrict a bot pin to one organizer',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'mark') return
  if (!ctx.channel.isGroup || ctx.user.id !== process.env.ORGANIZER_ID)
    return
  await bot.moderate(ctx.event, 'pin', 1)
})

await bot.login(token)
```

## Deneme

```sh
node moderator-pin.mjs
```

ORGANIZER_ID değerini izinli kişinin kimliği yap. Test grubunda sabitleme izni verip `/mark` çalıştır. Başka üyenin tetikleyemediğini kontrol et. Süre 1, 7 veya 30 gündür. Eksik izin 403 döndürebilir.
