---
title: Continue a community query safely
description: Keep the same filters when advancing an opaque cursor.
date: 2026-12-28
order: 1525
related:
  - bot/community-media
  - bot/community-replies
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Implementation

`community-cursor.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const posts = bot.community.posts
const first = await posts.fetch({ limit: 5 })
if (first.nextCursor) {
  const second = await posts.fetch({ limit: 5, cursor: first.nextCursor })
  console.log('Second page', second.items.length)
} else console.log('End')
```

## Try it

```sh
node community-cursor.mjs
```

Run against a test bot with public posts available. A null cursor ends the traversal. Do not reuse a post cursor with comments or another account. Both managers share a 60-page-per-minute budget.
