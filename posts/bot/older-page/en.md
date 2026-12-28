---
title: Fetch the next older page
description: Advance with the last message ID and handle an empty first page.
date: 2026-12-28
order: 1285
related:
  - bot/recent-messages
  - bot/newer-page
  - bot/history-iterator
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`older-page.mjs`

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
      name: 'older',
      description: 'Fetch the next older page',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'older') return
  const first = await ctx.channel.fetchMessages({ limit: 5 })
  const before = first.at(-1)?.id
  if (!before) return ctx.reply('No history')
  const older = await ctx.channel.fetchMessages({ limit: 5, before })
  return ctx.reply('Earlier messages: ' + older.length)
})

await bot.login(token)
```

## Try it

```sh
node older-page.mjs
```

Run `/older` in a chat with over five messages. The second page excludes the boundary. Never substitute the first item’s ID or the two pages can overlap.
