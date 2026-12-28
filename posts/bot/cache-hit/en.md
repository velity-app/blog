---
title: Check whether history reused an object
description: Compare a fetched message with its in-memory reference.
date: 2026-12-28
order: 1365
related:
  - bot/message-delete
  - bot/message-edit
  - bot/recent-messages
  - bot/message-parent
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`cache-hit.mjs`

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
      name: 'cache',
      description: 'Check whether history reused an object',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'cache') return
  const [item] = await ctx.channel.fetchMessages({ limit: 1 })
  if (!item) return ctx.reply('Empty')
  return ctx.reply(
    'Same instance: ' + (item === ctx.channel.messages.get(item.id)),
  )
})

await bot.login(token)
```

## Try it

```sh
node cache-hit.mjs
```

Run `/cache` with history access. Expect true immediately after fetching. Managers retain up to 100 messages per channel. A cached object proves neither continued access nor that the server has no newer revision.
