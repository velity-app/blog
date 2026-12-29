---
title: "Remove retracted messages from a bot’s support queue"
description: "Use message_delete to clear the right queue entry by ID, even when the text is gone. Keep edited questions in place and cancel obsolete reminders."
date: 2026-12-28
updated: 2026-12-29
order: 1225
related:
  - bot/message-edit
  - bot/cache-hit
tags:
  - Node.js
  - JavaScript
  - SDK
---

A support queue keeps a marker for each recent question. When someone retracts a message, the queue should drop the matching marker even if the original text is unavailable. The channel and message IDs are enough to locate it.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Track support requests by message ID {#implementation}

`message-delete.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Messages, Intents.MessageDeletes],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const recent = new Set()
bot.on('message', (m) => {
  recent.add(JSON.stringify([m.channel.id, m.id]))
  if (recent.size > 200) recent.delete(recent.values().next().value)
})
bot.on('message_delete', (m) => {
  recent.delete(JSON.stringify([m.channel.id, m.id]))
  console.log(recent.size)
})
await bot.login(token)
```

## Retract a test request and inspect the queue {#try-it}

```sh
node message-delete.mjs
```

Send a test message and retract it. The set loses its marker. Deleting an older uncached message is a safe no-op. The example keeps only 200 recent markers.

## Follow two identical questions

Send “Where?” twice in a quiet test chat. The text matches but the IDs differ. Retract the first message. With only these two entries, the first log line should read `1`. Retract the second and expect `0`. Keying by content would have merged the two questions.

The SDK evicts the deleted message from its own cache before calling the listener. The example’s `recent` set belongs to your application. Removing one entry there is a separate step.

## When the count stays unchanged

The 201st distinct message removes the earliest marker across all chats. A later deletion of that old message cannot lower the count again. To diagnose this, inspect the Boolean returned by `recent.delete(key)`. For a support tool, cancel any reminder tied to that same key. Handle [edits](/bots/message-edit/) separately so a corrected question retains its place.

## Test a removal after the SDK loses the original text

The two caches have different limits. Reproduce the distinction offline instead of sending hundreds of messages. In `delete.mjs`, assume the SDK has already dropped the oldest message in a busy channel, while the application still holds its marker.

```js
import assert from 'node:assert/strict'
const key = (room, id) => JSON.stringify([room, id])
const open = new Set([key('A', '42'), key('B', '42')])
assert.equal(open.delete(key('A', '42')), true)
assert.equal(open.delete(key('A', '42')), false)
assert.equal(open.size, 1)
assert.ok(open.has(key('B', '42')))
```

Run `node delete.mjs`. The first deletion succeeds despite the missing text. The duplicate does nothing. The final size proves that clearing the marker for A left B alone. In a live group, check [read access](/groups/bot-permissions/) before expecting a deletion event.
