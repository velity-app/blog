---
title: "Prevent double sign-ups from repeated button taps"
description: "Key an RSVP by chat, message and user. Test a second tap on the same card and see when a Node.js Set can forget an earlier registration."
date: 2026-12-28
updated: 2026-12-29
order: 1165
related:
  - bot/retry-key
  - bot/butonlar
tags:
  - Node.js
  - JavaScript
  - SDK
---

Someone taps Join on a slow connection. Before the confirmation arrives, they tap again. These can be two genuine interactions even when delivery retries are handled correctly. Which event should consume a seat?

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Track sign-ups for each card {#implementation}

`repeat-tap.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Commands, Intents.Interactions],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'rsvp',
      description: 'Make a repeated RSVP harmless',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'rsvp') return
  return ctx.reply('Meetup', {
    components: [{ type: 'button', custom_id: 'join', label: 'Join' }],
  })
})
const joined = new Set()
bot.on('interaction', (c) => {
  if (c.type !== 'button' || c.custom_id !== 'join') return
  const key = JSON.stringify([c.channel.id, c.message.id, c.user.id])
  const known = joined.has(key)
  joined.add(key)
  if (joined.size > 500) joined.delete(joined.values().next().value)
  return c.reply(known ? 'Already on the list' : 'Added for this demo')
})
await bot.login(token)
```

## Tap Join twice and try another card {#try-it}

```sh
node repeat-tap.mjs
```

Tap Join twice on one card, then try a fresh card. The first pair shares a key. This bounded memory demo forgets earlier entries after restart or eviction. Use a durable unique constraint for real reservations.

## Walk through three sign-ups

1. Ada taps card A. Its channel, message and user IDs form a new key. She sees `Added for this demo`.
2. Ada taps A again. The same key produces `Already on the list`. Bora can still join because his user ID differs.
3. Send another `/rsvp` for the same meetup. Ada can join on B because the message ID changed.

The check and insert run before the first network wait. Moving a slow lookup between them would let two handlers observe the same empty slot.

## Choose the right reservation boundary

The 501st distinct key evicts the oldest. For a real meetup, map every card to a stable event ID. Enforce uniqueness on event and user together in storage. Commit the reservation and seat change together, then send confirmation. If the [reply needs a retry](/bots/retry-key/), read the saved reservation before touching capacity again.

## What if two people claim the last seat?

A unique event and user pair solves Ada tapping twice. It still permits both Ada and Bora to insert a row for the last seat. Test capacity separately with one remaining seat and two different users.

1. In one transaction, check for an existing reservation and claim a seat only while the remaining count is positive. If the reservation insert fails, roll back the seat change too.
2. Run both requests together. Expect one confirmed reservation, one full response and zero remaining seats.
3. Replay the winner’s request after the room fills. They should see their existing confirmation. Checking capacity before looking up that reservation would incorrectly tell them the room is full.

Use the stored outcome to build the reply. A failed chat send should never release a confirmed seat automatically.
