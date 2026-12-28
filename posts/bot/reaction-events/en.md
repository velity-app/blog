---
title: Distinguish reaction adds and removals
description: Track thumbs-up events without treating every delivery as a new vote.
date: 2026-12-28
order: 1235
related:
  - bot/react
  - bot/message-edit
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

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

## Try it

```sh
node reaction-events.mjs
```

Add and remove a thumbs-up. Look for both directions. Other emoji should produce no line. For a durable count, record membership by message and user rather than incrementing on every delivery.
