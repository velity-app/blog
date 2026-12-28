---
title: Birden çok kelimelik başlık al
description: Sondaki STRING alanını oku ve biçimlendirmeden önce boş girdiyi reddet.
date: 2026-12-28
order: 1025
related:
  - bot/komutlar
  - bot/butonlar
  - bot/ilk-bot
  - bot/quoted-options
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Metni seçenek olarak tanımla

`arguments.mjs`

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
      name: 'title',
      description: 'Accept a multiword title',
      options: [
        {
          name: 'text',
          description: 'text',
          type: 'STRING',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'title') return
  const title = ctx.options.getString('text')?.trim()
  if (!ctx.options.valid || !title)
    return ctx.reply('Try /title Evening walk')
  return ctx.reply('Agenda · ' + title.slice(0, 120))
})

await bot.login(token)
```

## Boş değerleri dene

```sh
node arguments.mjs
```

`/title evening photo walk` dene. Son metin alanı kalan kelimeleri alır. İstemci izin veriyorsa boş argümanla kontrolü sına. Zorunlu değeri yazma alanı da engelleyebilir.
