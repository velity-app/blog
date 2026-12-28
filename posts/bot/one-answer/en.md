---
title: Wait for one answer without blocking delivery
description: Use a channel collector scoped to the person who started the prompt.
date: 2026-12-28
order: 1375
related:
  - bot/collector-timeout
  - bot/keyword
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`one-answer.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands, Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'ask',
      description: 'Wait for one answer without blocking delivery',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ask') return
  if (ctx.channel.isGroup) return
  await ctx.send('Send one answer in 30 seconds')
  ctx.channel.createMessageCollector({
    max: 1,
    time: 30000,
    filter: (m) => m.author?.id === ctx.user.id,
    onCollect: async (m) => {
      await m.reply('Received')
    },
  })
})

await bot.login(token)
```

## Try it

```sh
node one-answer.mjs
```

Try `/ask` in a direct chat, then send one reply within 30 seconds. Return from the command handler so sequential delivery can continue. Awaiting the next event inside it can stall until timeout.
