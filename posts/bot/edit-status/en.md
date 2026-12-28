---
title: Update a status message in place
description: Reuse the revision returned by each edit.
date: 2026-12-28
order: 1395
related:
  - bot/typing-indicator
  - bot/uptime
  - bot/retry-key
  - bot/publish-text
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`edit-status.mjs`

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
      name: 'progress',
      description: 'Update a status message in place',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'progress') return
  const msg = await ctx.send('Queued')
  const step = await bot.editMessage(
    ctx.chatId,
    msg.id,
    'Working',
    msg.revision,
  )
  await bot.editMessage(ctx.chatId, msg.id, 'Ready', step.revision)
})

await bot.login(token)
```

## Try it

```sh
node edit-status.mjs
```

Run `/progress`. One bubble should end at Ready. The previous revision seeds the next edit. An HTTP 409 signals stale state. Recheck the latest state before retrying. Bot edits must fit within 15 minutes.
