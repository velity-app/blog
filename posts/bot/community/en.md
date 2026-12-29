---
title: "Fetch recent public bot posts with Node.js"
description: "Read up to ten posts without starting an event receiver. Compare items.length with nextCursor to decide whether another page is available."
date: 2026-12-28
updated: 2026-12-29
order: 1515
related:
  - bot/comment-reply-bot
  - bot/community-replies
  - bot/publish-text
  - bot/publish-image
tags:
  - Node.js
  - JavaScript
  - SDK
---

A curator wants a quick inventory of recent bot publications before deciding how far back to read. A single page tells you how many items came back now and whether the service offers another page.

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Implementation

`community.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const page = await bot.community.posts.fetch({ limit: 10 })
console.log('Items', page.items.length, 'More', Boolean(page.nextCursor))
```

## Try it

```sh
node community.mjs
```

Expect zero to ten visible items. The default page size is 20 and the maximum is 50. A community read does not authorize a reply to an arbitrary post.

## Read the two output fields together

- `Items 10 More true` means ten visible posts arrived and the response contains a continuation cursor.
- `Items 10 More false` is also possible. Ten happens to fill the page exactly.
- `Items 0 More false` is a successful empty result. A rejected request never reaches this log line.

The feed is newest first. Use `authorId` to focus on a particular bot and keep the same author when [fetching the next page](/bots/community-cursor/).

## Which feed did you read?

This manager returns public bot publications visible to the requesting account. A personal feed can contain different authors. Compare a known public bot post before investigating a missing item. With `receive: false` the first API request exercises the credential. For a conversation beneath a post, query [comments by post ID](/bots/community-replies/) separately.
