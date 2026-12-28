---
title: Resolve a visible reply parent
description: Handle a command sent with or without a quoted message.
date: 2026-12-28
order: 1345
related:
  - bot/newer-page
  - mesajlasma/reply
  - bot/cache-hit
  - bot/recent-messages
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`message-parent.mjs`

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
      name: 'parent',
      description: 'Resolve a visible reply parent',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'parent') return
  if (!ctx.message.replyToMessageId) return ctx.reply('No quote')
  const parent = await ctx.message.fetchReference()
  return ctx.reply(parent ? 'Parent available' : 'Parent unavailable')
})

await bot.login(token)
```

## Try it

```sh
node message-parent.mjs
```

Send `/parent` alone and as a reply. A missing reference and a denied request differ. Let the latter follow your error policy. Avoid copying an old message into a new audience.
