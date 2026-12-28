---
title: İlk eşleşmede geçmiş taramasını durdur
description: Tüm sayfaları yüklemeden yakın tarihli bir dosya bul.
date: 2026-12-28
order: 1305
related:
  - bot/recent-messages
  - bot/older-page
  - bot/newer-page
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`history-iterator.mjs`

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
      name: 'scan',
      description: 'Stop a lazy scan at the first match',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'scan') return
  let scanned = 0
  for await (const m of ctx.channel.messages.iterate({ limit: 120 })) {
    scanned++
    if (m.attachments.some((a) => a.kind === 'file'))
      return ctx.reply('File found after ' + scanned + ' checks')
  }
  return ctx.reply('No file in ' + scanned + ' messages')
})

await bot.login(token)
```

## Deneme

```sh
node history-iterator.mjs
```

Belge paylaşınca `/scan` çalıştır. İlk eşleşmede döngüden çıkmak yeni istekleri önler. 120 tüm sayfaların toplam sınırıdır. Sonuç çıkmaması daha eski geçmiş hakkında bilgi vermez.
