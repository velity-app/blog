---
title: Remove local markers when messages disappear
description: Use channel and message IDs even when no cached text exists.
date: 2026-12-28
order: 1225
related:
  - bot/message-edit
  - bot/cache-hit
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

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

## Try it

```sh
node message-delete.mjs
```

Send a test message and retract it. The set loses its marker. Deleting an older uncached message is a safe no-op. The example keeps only 200 recent markers.
