---
title: Resolve the first visible public attachment
description: Stop a community walk after finding a media reference.
date: 2026-12-28
order: 1545
related:
  - bot/community-cursor
  - bot/community-replies
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Implementation

`community-media.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
let inspected = 0
for await (const post of bot.community.posts.iterate({ limit: 10 })) {
  const ref = post.media[0]
  if (ref) {
    const result = await bot.getPostMedia(post, ref)
    console.log(result.kind)
    break
  }
  if (++inspected >= 10) {
    console.log('No attachment in ten posts')
    break
  }
}
```

## Try it

```sh
node community-media.mjs
```

Inspect up to ten items and print only the media kind. A later visibility change can still deny access. Keep the returned media URL out of application logs.
