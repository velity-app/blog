---
title: "Detect when someone removes a message reaction"
description: "Two volunteers give a thumbs-up and one takes it back. Read the added flag on reaction_update to tell which event just reached your bot."
date: 2026-12-28
updated: 2026-12-29
order: 1235
related:
  - bot/react
  - bot/message-edit
tags:
  - Node.js
  - JavaScript
  - SDK
---

Two volunteers acknowledge a packing list with a thumbs-up. One then withdraws it. To show who is still available, your bot needs both directions of the change and the identity of each participant.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Listen for changes to one emoji {#implementation}

`reaction-events.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Reactions] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('reaction_update', (r) => {
  if (r.emoji.name === '👍') console.log(r.added ? 'Added' : 'Removed')
})
await bot.login(token)
```

## Add and remove a thumbs-up {#try-it}

```sh
node reaction-events.mjs
```

Add and remove a thumbs-up. Look for both directions. Other emoji should produce no line. For a durable count, record membership by message and user rather than incrementing on every delivery.

## Reconstruct the expected attendance

Have Ada react to message A, then Bora react to A. Remove Ada’s reaction. The console should show `Added`, `Added`, `Removed`. Only Bora remains. A heart on the same message should produce no new line. The comparison uses the exact emoji string, so variants may need their own entries.

Repeat on message B. If your count mixes A and B, inspect the key used for the list. Use `r.message.channel.id` and `r.message.id` to identify the target.

## Make repeated events harmless

For each target, add `r.user.id` to a set on addition and delete it on removal. Repeating either operation leaves the same membership. Starting from an empty set midway through a discussion misses earlier reactions. For the opposite direction, learn to [send a reaction](/bots/react/).

## Test duplicate deliveries and a late removal

Put this sequence in `roll-call.mjs` and run `node roll-call.mjs`. Each pair represents the user ID and `added` flag for one message after the emoji check.

```js
import assert from 'node:assert/strict'
const present = new Set()
for (const [id, added] of [['Ada', true], ['Ada', true], ['Bora', true], ['Ada', false]]) {
  if (added) present.add(id)
  else present.delete(id)
}
assert.deepEqual([...present], ['Bora'])
```

A counter that blindly adds or subtracts one would end at two. The set contains only Bora. Now reverse Ada’s last two **different** actions. A removal followed by an addition should leave Ada on the list. A set tolerates repeated actions but cannot repair an incorrect event order. Keep changes to the same list in order when [processing jobs concurrently](https://github.com/velity-app/velity-bot-node#delivery-and-recovery).
