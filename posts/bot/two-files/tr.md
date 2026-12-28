---
title: İki farklı dosyayı birlikte gönder
description: Ayrı referanslardan boşluksuz ek listesi oluştur.
date: 2026-12-28
order: 1465
related:
  - bot/text-file
  - bot/incoming-file
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`two-files.mjs`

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
      name: 'kit',
      description: 'Send two different files together',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'kit') return
  const media = []
  for (const line of ['Studio B', 'Doors at 18:00']) {
    media.push(
      await bot.upload(Buffer.from(line), {
        kind: 'file',
        mime: 'text/plain',
      }),
    )
  }
  await ctx.send('Venue and time', { media })
})

await bot.login(token)
```

## Deneme

```sh
node two-files.mjs
```

`/kit` çalıştırıp iki belgeyi say. Her ek tek mesaja bağlanabilir. En çok on farklı referansı arada boşluk olmadan ver. Bağımsız yeni gönderim yeni yükleme gerektirir.
