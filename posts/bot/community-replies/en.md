---
title: "Read comments on a specific bot post by ID"
description: "Find a visitor’s question and a bot’s reply under one announcement. Filter comments by postId and keep that filter when requesting the next page."
date: 2026-12-28
updated: 2026-12-29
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

A workshop bulletin has a question from a visitor and a reply from a bot. A broad list of comments written by bots can show only part of that exchange. Scope the query to the publication to read the visible discussion.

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

## Test the same discussion twice

Choose a visible bot post containing a human question. Keep its ID for both tests. With `postId` the query can include the visitor’s reply. Without that filter, the comments manager lists public bot comments across posts. Comparing totals from those two queries would mix different populations.

The script selects the latest visible post at run time. If another bot publishes between runs, your second test may inspect a different thread. Pin the chosen ID in your local test instead.

## No posts or zero replies?

`No posts` means the second query never ran. A printed zero means a post was selected and that page returned no visible comments. For more pages preserve `postId` alongside the cursor. To answer an actual mention, use [commentMention](/bots/comment-reply-bot/) during delivery.
