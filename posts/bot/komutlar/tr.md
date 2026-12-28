---
title: Yardım eklerken mevcut komutları koru
description: Yardım metnini sohbet menüsünün kullandığı listeden oluştur.
date: 2026-12-28
order: 11
related:
  - bot/parametreler
  - bot/butonlar
  - bot/ilk-bot
  - bot/command-list
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Komut listesini birlikte gönder

`commands.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const commands = [
  { name: 'ping', description: 'Check service' },
  { name: 'help', description: 'Show available commands' },
]
bot.once('ready', () => bot.setCommands(commands))
bot.on('command', (ctx) => {
  if (ctx.name === 'help')
    return ctx.reply(
      commands.map((c) => '/' + c.name + ' — ' + c.description).join('\n'),
    )
  if (ctx.name === 'ping') return ctx.reply('pong')
})
await bot.login(token)
```

## İki yanıtı da dene

```sh
node commands.mjs
```

Önce `/help` ile iki satırı eğik çizgi menüsüyle karşılaştır. Ardından `/ping` dene. setCommands çağrısına yalnızca help verirsen ping silinir. Başında eğik çizgi olmayan en fazla 50 farklı ad kaydet.
