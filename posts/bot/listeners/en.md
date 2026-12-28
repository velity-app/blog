---
title: Remove a temporary listener
description: Detach a callback using its original function reference.
date: 2026-12-28
order: 1435
related:
  - bot/keyword
  - bot/grup-etiketleri
  - bot/connection-log
  - bot/retry-key
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`listeners.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const probe = () => {
  console.log('Observed')
  bot.off('message', probe)
}
bot.on('message', probe)
console.log(bot.listenerCount('message'))
await bot.login(token)
```

## Try it

```sh
node listeners.mjs
```

Send two messages. The temporary log should appear once. Passing a new arrow function to off would leave the original in place. Use once for an unconditional single event.
