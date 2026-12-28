---
title: Geçmişte nesne tekrarını kontrol et
description: Getirilen mesajı bellekteki referansıyla karşılaştır.
date: 2026-12-28
order: 1365
related:
  - bot/message-delete
  - bot/message-edit
  - bot/recent-messages
  - bot/message-parent
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`cache-hit.mjs`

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
      name: 'cache',
      description: 'Check whether history reused an object',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'cache') return
  const [item] = await ctx.channel.fetchMessages({ limit: 1 })
  if (!item) return ctx.reply('Empty')
  return ctx.reply(
    'Same instance: ' + (item === ctx.channel.messages.get(item.id)),
  )
})

await bot.login(token)
```

## Deneme

```sh
node cache-hit.mjs
```

Geçmiş izniyle `/cache` çalıştır. Getirdikten hemen sonra true bekle. Kanal başına 100 mesaj tutulabilir. Bellekteki nesne erişimin sürdüğünü veya sunucuda yeni sürüm olmadığını kanıtlamaz.
