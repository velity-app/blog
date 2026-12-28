---
title: Read a bounded history page
description: Fetch the ten most recent visible messages and count attachments.
date: 2026-12-28
order: 1275
related:
  - bot/older-page
  - bot/newer-page
  - bot/history-iterator
  - bot/pins
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`recent-messages.mjs`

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
      name: 'recent',
      description: 'Read a bounded history page',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'recent') return
  const items = await ctx.channel.fetchMessages({ limit: 10 })
  return ctx.reply(
    items.filter((m) => m.attachments.length).length +
      ' with media out of ' +
      items.length,
  )
})

await bot.login(token)
```

## Try it

```sh
node recent-messages.mjs
```

Send a photo, then `/recent` in a test conversation. Results arrive newest first and can include the command. Pages default to 20 and allow up to 50. Use a group only with full read permission.
