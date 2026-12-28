---
title: Check an incoming attachment during delivery
description: Use the original event while access is still valid.
date: 2026-12-28
order: 1475
related:
  - bot/text-file
  - bot/two-files
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`incoming-file.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message', async (m) => {
  const file = m.attachments.find((a) => a.kind === 'file')
  if (!file) return
  const media = await bot.getMedia(m.event, file)
  console.log(media.kind)
})
await bot.login(token)
```

## Try it

```sh
node incoming-file.mjs
```

Send one document in an authorized chat. Only the media kind should be printed. Avoid logging the returned URL. A copied event or a delayed callback cannot reuse the active delivery receipt.
