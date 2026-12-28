---
title: Compare edits with a cached snapshot
description: Detect a text change without retaining message contents in logs.
date: 2026-12-28
order: 1215
related:
  - bot/message-delete
  - bot/cache-hit
  - bot/reaction-events
  - bot/react
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`message-edit.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Messages, Intents.MessageEdits],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message_edit', (before, after) => {
  console.log(
    before.partial
      ? 'No baseline'
      : before.content === after.content
        ? 'Same text'
        : 'Changed text',
  )
})
await bot.login(token)
```

## Try it

```sh
node message-edit.mjs
```

Send a message and correct it. Compare the log after restarting the receiver and editing an older message. A partial previous snapshot lacks the original text. Group edits require full read access.
