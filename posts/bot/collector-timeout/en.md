---
title: Inspect why a collector ended
description: Separate a timeout from hitting the collection limit.
date: 2026-12-28
order: 1385
related:
  - bot/one-answer
  - bot/keyword
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`collector-timeout.mjs`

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
      name: 'sample',
      description: 'Inspect why a collector ended',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'sample') return
  if (ctx.channel.isGroup) return
  const run = ctx.channel.createMessageCollector({
    max: 2,
    time: 15000,
    filter: (m) => m.author?.id === ctx.user.id,
  })
  void run.done.then((items) => console.log(run.reason, items.length))
  await ctx.send('Send two messages within 15 seconds')
})

await bot.login(token)
```

## Try it

```sh
node collector-timeout.mjs
```

Send `/sample` in a direct chat. First wait 15 seconds without answering. Next time send two messages. Compare time and limit in the console. Restarting the process loses in-memory collectors.
