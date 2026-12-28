---
title: List pinned items without scanning the chat
description: Read the dedicated pinned page and handle the empty state.
date: 2026-12-28
order: 1355
related:
  - bot/moderator-pin
  - bot/recent-messages
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`pins.mjs`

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
      name: 'pins',
      description: 'List pinned items without scanning the chat',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pins') return
  const pins = await ctx.channel.messages.fetchPinned()
  return ctx.reply(
    pins.length
      ? 'Pinned on first page: ' + pins.length
      : 'No visible pins',
  )
})

await bot.login(token)
```

## Try it

```sh
node pins.mjs
```

Pin a test message and send `/pins`. Unpin it and compare. For more pages, use `iterate({ pinned: true, limit: 100 })`. Reading pins in a group requires history access.
