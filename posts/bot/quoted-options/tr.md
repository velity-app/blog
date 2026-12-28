---
title: Tırnaklı durak adlarını ayrıştır
description: İki sıralı argümandan ilkinde boşlukları koru.
date: 2026-12-28
order: 1095
related:
  - bot/parametreler
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`quoted-options.mjs`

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
      name: 'route',
      description: 'Parse a route with quoted stops',
      options: [
        {
          name: 'start',
          description: 'start',
          type: 'STRING',
          required: true,
        },
        {
          name: 'end',
          description: 'end',
          type: 'STRING',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'route') return
  if (!ctx.options.valid)
    return ctx.reply('Try /route "North Pier" City Park')
  return ctx.reply(
    ctx.options.getString('start') + ' → ' + ctx.options.getString('end'),
  )
})

await bot.login(token)
```

## Deneme

```sh
node quoted-options.mjs
```

`/route "North Pier" City Park` gönder. Tırnakları kaldırınca ilk alanın North olarak kaldığını gör. Yalnızca son STRING kalan kelimeleri toplar. Zorunlu seçenekleri isteğe bağlılardan önce koy.
