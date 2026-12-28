---
title: İş bitince yazıyor işaretini temizle
description: Eşzamansız önizlemede etkinliği göster ve hatada durdur.
date: 2026-12-28
order: 1255
related:
  - bot/edit-status
  - bot/uptime
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`typing-indicator.mjs`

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
      name: 'preview',
      description: 'Clear typing when work finishes',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'preview') return
  await ctx.channel.typing()
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await ctx.send('Preview ready')
  } catch (error) {
    await ctx.channel.stopTyping()
    throw error
  }
})

await bot.login(token)
```

## Deneme

```sh
node typing-indicator.mjs
```

`/preview` çalıştır. Bekleme yavaş sorguyu temsil eder. Başarılı gönderim yazıyor işaretini kaldırır. Sorgu başarısızsa işareti durdurup hatayı ilet, teslim sessizce onaylanmasın.
