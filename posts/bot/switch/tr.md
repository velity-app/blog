---
title: False ile eksik seçeneği ayır
description: Özet komutuna isteğe bağlı ayrıntı modu ekle.
date: 2026-12-28
order: 1075
related:
  - bot/option-errors
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`switch.mjs`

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
      name: 'details',
      description: 'Handle false and omitted flags separately',
      options: [
        {
          name: 'verbose',
          description: 'verbose',
          type: 'BOOLEAN',
          required: false,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'details') return
  if (!ctx.options.valid) return ctx.reply('Use true or false')
  const flag = ctx.options.getBoolean('verbose')
  return ctx.reply(
    flag === undefined
      ? 'Default schedule'
      : flag
        ? '18:30 · Studio B · Level 2'
        : '18:30',
  )
})

await bot.login(token)
```

## Deneme

```sh
node switch.mjs
```

`/details`, `/details false` ve `/details true` sonuçlarını karşılaştır. Eksik değer varsayılanı seçer. Yalnızca küçük harfle true ve false geçerlidir. Açıkça verilen false değerini varsayılanla ezme.
