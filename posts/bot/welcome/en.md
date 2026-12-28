---
title: Welcome a new direct conversation
description: Send one introduction on the start event instead of repeating it for every message.
date: 2026-12-28
order: 1175
related:
  - bot/group-welcome
  - bot/group-exit
  - bot/bot-contact
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`welcome.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Chats] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('chatStarted', (c) =>
  c.send('Welcome to the workshop. Ask the organizer for access.'),
)
await bot.login(token)
```

## Try it

```sh
node welcome.mjs
```

Start a new test conversation, then send two normal messages. The greeting belongs to chatStarted. If the chat was already active, a routine message may produce no new start event.
