---
title: Count messages after a reply target
description: Use an exclusive forward cursor from a known parent.
date: 2026-12-28
order: 1295
related:
  - bot/recent-messages
  - bot/older-page
  - bot/history-iterator
  - bot/message-parent
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`newer-page.mjs`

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
      name: 'newer',
      description: 'Count messages after a reply target',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'newer') return
  const after = ctx.message.replyToMessageId
  if (!after) return ctx.reply('Reply to a message first')
  const page = await ctx.channel.messages.search({ after, limit: 20 })
  return ctx.reply('Newer in this page: ' + page.length)
})

await bot.login(token)
```

## Try it

```sh
node newer-page.mjs
```

Reply to an older message with `/newer`. The page begins with the earliest newer message. It may include the command. A full page indicates that more results are possible.
