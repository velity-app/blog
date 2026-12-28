---
title: Count replies on one bot publication
description: Scope a public comment query to a particular parent.
date: 2026-12-28
order: 1535
related:
  - bot/comment-reply-bot
  - bot/community
  - bot/community-cursor
  - bot/community-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Implementation

`community-replies.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const [post] = (await bot.community.posts.fetch({ limit: 1 })).items
if (post) {
  const replies = await bot.community.comments.fetch({
    postId: post.id,
    limit: 20,
  })
  console.log('Visible replies on page', replies.items.length)
} else console.log('No posts')
```

## Try it

```sh
node community-replies.mjs
```

Check the latest visible bot post. Supplying postId can include visible human replies as well as bot replies. The returned length covers just this page. Handle an empty community without reading an undefined item.
