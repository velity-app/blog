---
title: "Avoid duplicate bot replies when an update is retried"
description: "Derive an idempotencyKey from updateId for /ticket. Reuse it after a restart while letting a second request from the same person get its own reply."
date: 2026-12-28
updated: 2026-12-29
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

A support ticket acknowledgement reaches the chat just before the receiver stops. The same update may return when processing resumes. The bot needs to recognize that original operation while still accepting a second ticket from the same person.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Assign a stable key to a ticket reply {#implementation}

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

## Distinguish two commands from one redelivery {#try-it}

```sh
node retry-key.mjs
```

Send `/ticket` twice. Independent commands have different update IDs. A replay of one delivery must reuse its original key and payload. For external effects persist a separate unique record in your database.

## Compare three inputs locally

Run only the key-building lines in a scratch file with `ctx.updateId` replaced by a test value. Try `A`, `A` and `B`. The first two runs use `ticket:A` and produce the same key. The third uses `ticket:B`. A timestamp or random suffix would break that repeatability. A user ID alone would merge distinct tickets.

If the same update also sends a separate receipt, give that operation a different prefix. Keep the original payload stable on every retry.

## Protect the ticket itself

The send key covers the acknowledgement. Store the update ID with the ticket under a unique constraint and reuse the stored ticket number after a restart. For two separate taps on one sign-up card, use a [reservation key](/bots/repeat-tap/) because those taps carry distinct updates.

## Moving from Telegram polling to Velity acknowledgements

In [Telegram’s getUpdates flow](https://core.telegram.org/bots/api#getupdates), advancing the offset past an update confirms it. The [Velity Node SDK](https://github.com/velity-app/velity-bot-node#delivery-and-recovery) manages acknowledgements per delivery. Your handler can finish successfully even when the acknowledgement later fails. Keep the update ID intact instead of calculating a new offset.

Suppose update A creates ticket 417, then the process loses the acknowledgement. On redelivery, find 417 by the original update ID and reconstruct the same reply. A new command B from that customer creates 418. In a recovery drill, assert two ticket rows after processing A, A, B and check that the first two attempts both referred to 417.
