---
title: Grup etiketine yerinde yanıt ver
description: Üye botu etiketlediğinde salon sorgusu öner.
date: 2026-12-28
order: 1045
related:
  - groups/bot-permissions
  - groups/add-bot
  - bot/moderator-pin
  - bot/bot-contact
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Etiketleri dinle

`group-mentions.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Mentions, Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'room',
      description: 'Answer a group mention in context',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'room') return
  return ctx.reply('Studio B · second floor')
})
bot.on('mention', (m) => {
  if (m.channel.kind === 'group')
    return m.reply('Find the workshop with /room')
})
await bot.login(token)
```

## Grup içinde dene

```sh
node group-mentions.mjs
```

Yöneticiden botu eklemesini iste. Adıyla etiketle ve önerilen komutu dene. Aynı komutu kullanan birkaç bot varsa `/room@username` ile hedefle. Grupta etiketlenmek tek başına özel mesaj izni vermez.
