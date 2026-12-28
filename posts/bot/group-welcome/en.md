---
title: Greet a group exactly once per join event
description: Use the delivery attached to the bot’s own membership event.
date: 2026-12-28
order: 1185
related:
  - bot/welcome
  - bot/group-exit
  - bot/grup-etiketleri
  - groups/add-bot
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`group-welcome.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Groups] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('groupAdded', (c) =>
  c.send(
    'Workshop assistant joined. Ask the organizer about the schedule.',
  ),
)
await bot.login(token)
```

## Try it

```sh
node group-welcome.mjs
```

Ask an admin to add the bot to a test group. Adding another human should not trigger this greeting. Register just one join alias for the side effect.
