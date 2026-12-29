---
title: "Update one bot message as a report progresses"
description: "Move a report from queued to ready with editMessage. Pass each returned revision to the next edit and handle a change made in the meantime."
date: 2026-12-28
updated: 2026-12-29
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

A report passes through a queue and a rendering step before it is ready. Three separate announcements can leave a reader looking at an outdated status. Keep one message ID and change the text as the job advances.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Edit the same reply through each stage {#implementation}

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

## Verify that one message reaches Ready {#try-it}

```sh
node edit-status.mjs
```

Run `/progress`. One bubble should end at Ready. The previous revision seeds the next edit. An HTTP 409 signals stale state. Recheck the latest state before retrying. Bot edits must fit within 15 minutes.

## Trace the revisions

Suppose `Queued` returns ID A at revision 1. Send the edit for `Working` against A and revision 1. If the response carries revision 2, the `Ready` edit must use A and 2. Always take that number from the response. Sending both edits in parallel risks using the same starting version twice.

The example moves quickly. To see the transition in a test chat, insert `await new Promise(r => setTimeout(r, 1500))` just before the final edit.

## Avoid moving a completed job backwards

After a conflict, check whether another worker already marked the report ready. Discard a late `Working` update. Editing preserves attachments, so publish a new file separately if the report itself changes. For very short waits, a [typing indicator](/bots/typing-indicator/) may be enough.

## Recover when the final edit succeeds but its response is lost

At 10:04 the worker sends `Ready` against revision 2. The connection drops before the response arrives. Retrying with revision 2 could conflict even if the first edit succeeded.

1. Check the job record to confirm rendering finished. Fetch the same message by ID if the bot still has [history access](/bots/cache-hit/).
2. If the stored text already says `Ready` for this job, record completion without sending another message.
3. If it says `Cancelled`, investigate who changed the job. Never replace it just because you have a newer revision number.

Keep job IDs separate from message IDs. Two reports can legitimately finish in the same chat.
