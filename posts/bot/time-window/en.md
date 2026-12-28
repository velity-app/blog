---
title: Count messages since midnight UTC
description: Build a half-open window using millisecond timestamps.
date: 2026-12-28
order: 1335
related:
  - bot/literal-search
  - bot/author-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`time-window.mjs`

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
      name: 'today',
      description: 'Count messages since midnight UTC',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'today') return
  const since = new Date().setUTCHours(0, 0, 0, 0)
  const items = await ctx.channel.messages.search({
    since,
    until: since + 86400000,
    limit: 50,
  })
  return ctx.reply(
    'Today (UTC): ' + items.length + (items.length === 50 ? '+' : ''),
  )
})

await bot.login(token)
```

## Try it

```sh
node time-window.mjs
```

Run `/today` and compare the UTC date with your local date. A message at the next midnight belongs to the next window. At fifty results this is a lower bound.
