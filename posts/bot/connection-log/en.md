---
title: Observe connection recovery
description: Log lifecycle transitions without printing tokens or message bodies.
date: 2026-12-28
order: 1425
related:
  - bot/command-list
  - bot/komutlar
  - bot/retry-key
  - bot/listeners
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`connection-log.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () => console.log('Ready', bot.readyAt))
bot.on('disconnect', () => console.log('Disconnected'))
bot.on('reconnect', (n) => console.log('Attempt', n))
bot.on('error', (e) => console.error(e.name))
try {
  await bot.login(token)
} catch {
  process.exitCode = 1
}
```

## Try it

```sh
node connection-log.mjs
```

Use a development connection. Compare ready with reconnect attempts during a temporary outage. Let the SDK retry transient failures. A rejected login needs investigation before restarting.
