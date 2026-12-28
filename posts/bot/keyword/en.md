---
title: Answer a precise keyword
description: Handle whitespace without matching unrelated phrases.
date: 2026-12-28
order: 1205
related:
  - bot/listeners
  - bot/grup-etiketleri
  - bot/one-answer
  - bot/collector-timeout
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`keyword.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message', (m) => {
  if (!m.channel.isGroup && m.content.trim().toLowerCase() === 'hours')
    return m.reply('Mon–Fri · 10:00–17:00')
})
await bot.login(token)
```

## Try it

```sh
node keyword.mjs
```

Send “ HOURS ” and “What are your hours?” in a direct chat. Only the first matches. Ordinary group messages require broad read permission even with Messages enabled.
