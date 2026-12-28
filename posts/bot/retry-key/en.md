---
title: Keep a stable reply key on redelivery
description: Derive an operation key from the update and the intended effect.
date: 2026-12-28
order: 1445
related:
  - bot/repeat-tap
  - bot/butonlar
  - bot/connection-log
  - bot/listeners
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`retry-key.mjs`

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
      name: 'ticket',
      description: 'Keep a stable reply key on redelivery',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ticket') return
  const { createHash } = await import('node:crypto')
  const key = createHash('sha256')
    .update('ticket:' + ctx.updateId)
    .digest('hex')
  await ctx.send('Ticket received', { idempotencyKey: key })
})

await bot.login(token)
```

## Try it

```sh
node retry-key.mjs
```

Send `/ticket` twice. Independent commands have different update IDs. A replay of one delivery must reuse its original key and payload. For external effects persist a separate unique record in your database.
