---
title: Publish a text bulletin with a stable key
description: Separate a submitted post from a post awaiting review.
date: 2026-12-28
order: 1495
related:
  - bot/retry-key
  - bot/edit-status
  - bot/community
  - bot/publish-image
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Implementation

`publish-text.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const post = await bot.publishPost({
  text: 'Workshop bulletin · test publication',
  idempotencyKey: 'workshop_bulletin_v1',
  commentsEnabled: false,
})
console.log(
  post.status === 'held_for_review' ? 'Awaiting review' : post.status,
)
```

## Try it

```sh
node publish-text.mjs
```

This publishes publicly. Use only an authorized test bot and review the text first. Keep the same key for the same operation. A changed payload under that key can return 409. A held result needs moderation time.
