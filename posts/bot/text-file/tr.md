---
title: Oluşturulan kontrol listesini gönder
description: UTF-8 metni dosya olarak yükleyip yanıta ekle.
date: 2026-12-28
order: 1455
related:
  - bot/two-files
  - bot/incoming-file
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`text-file.mjs`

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
      name: 'checklist',
      description: 'Deliver a generated checklist',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'checklist') return
  const bytes = Buffer.from(
    '1. Check camera\n2. Charge batteries\n',
    'utf8',
  )
  const file = await bot.upload(bytes, {
    kind: 'file',
    mime: 'text/plain',
  })
  await ctx.send('checklist.txt', { media: [file] })
})

await bot.login(token)
```

## Deneme

```sh
node text-file.mjs
```

`/checklist` gönderip dosyayı aç. İki satırı doğrula. MIME türü belgeyi açıklamasından ayrı tanımlar. Aynı mesajın tekrarları için yükleme referansını sakla.
