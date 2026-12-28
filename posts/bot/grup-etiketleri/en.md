---
title: Answer a group mention in context
description: Offer a room lookup when a member addresses the bot.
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

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Listen for mentions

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

## Try it in a group

```sh
node group-mentions.mjs
```

Ask an admin to add your bot. Mention it by username and try the suggested command. If several bots share the name, target yours with `/room@username`. A group mention alone grants no direct messaging access.
