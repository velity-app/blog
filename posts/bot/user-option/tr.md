---
title: Kullanıcı argümanını sorgusuz ayrıştır
description: USER alanının ne döndürdüğünü ve neyi kanıtlamadığını gör.
date: 2026-12-28
order: 1085
related:
  - bot/switch
  - bot/option-errors
  - bot/quoted-options
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`user-option.mjs`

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
      name: 'greet',
      description: 'Parse a user argument without a lookup',
      options: [
        {
          name: 'person',
          description: 'person',
          type: 'USER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'greet') return
  const person = ctx.options.getUser('person')
  if (!ctx.options.valid || !person) return ctx.reply('Try /greet @atlas')
  return ctx.reply('Welcome, ' + person)
})

await bot.login(token)
```

## Deneme

```sh
node user-option.mjs
```

`/greet @atlas` dene. Dönen değerde baştaki @ yoktur. Biçimi doğru bir ad gerçekte bulunmayan bir hesaba ait olabilir. Yetki kararlarında doğrulanmış gönderen kimliğini kullan.
