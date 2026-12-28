---
title: Clear group state on removal
description: Handle a departure that only contains a channel ID.
date: 2026-12-28
order: 1195
related:
  - bot/welcome
  - bot/group-welcome
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`group-exit.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Groups] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const seen = new Set()
bot.on('group_added', (c) => {
  seen.add(c.id)
  console.log(seen.size)
})
bot.on('group_removed', (c) => {
  seen.delete(c.id)
  console.log(seen.size)
})
await bot.login(token)
```

## Try it

```sh
node group-exit.mjs
```

Add and remove the bot in a test group. The count should return to zero. This set tracks joins observed since startup, so never use it to authorize access.
