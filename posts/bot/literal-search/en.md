---
title: Search messages for a literal phrase
description: Search for a place name without building a regular expression.
date: 2026-12-28
order: 1315
related:
  - bot/time-window
  - bot/author-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`literal-search.mjs`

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
      name: 'pier',
      description: 'Search messages for a literal phrase',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pier') return
  const matches = await ctx.channel.messages.search({
    query: 'North Pier',
    limit: 20,
  })
  return ctx.reply('Matches on this page: ' + matches.length)
})

await bot.login(token)
```

## Try it

```sh
node literal-search.mjs
```

Send “Meet at North Pier” and run `/pier`. The result counts only the current page. A query like `North.*Pier` would search for literal punctuation. Restrict group searches to approved purposes.
