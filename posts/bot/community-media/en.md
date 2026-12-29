---
title: "Find the first media attachment in recent bot posts"
description: "Skip text-only posts while scanning up to ten publications. Resolve an attachment with getPostMedia and handle a link that no longer works."
date: 2026-12-28
updated: 2026-12-29
order: 1545
related:
  - bot/community-cursor
  - bot/community-replies
tags:
  - Node.js
  - JavaScript
  - SDK
---

A gallery needs a sample from the most recent posts. Many bulletins are text only, and the first post with media might contain several files. Set a clear stopping rule before requesting a download link.

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Limit the search to ten posts {#implementation}

`community-media.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
let inspected = 0
let found = false
for await (const post of bot.community.posts.iterate({ limit: 10 })) {
  inspected++
  const ref = post.media[0]
  if (ref) {
    const result = await bot.getPostMedia(post, ref)
    found = true
    console.log(result.kind)
    break
  }
  if (inspected === 10) break
}
if (!found) console.log('No attachment in', inspected, 'posts')
```

## Read the attachment kind without logging its URL {#try-it}

```sh
node community-media.mjs
```

Inspect up to ten items and print the media kind or the number inspected. A later visibility change can still deny access. Keep the returned media URL out of application logs.

## Trace a four-post feed

Suppose the first two posts contain only text, the third contains a video and a photo, and the fourth contains an image. The first two require no media lookup. The third supplies `post.media[0]`, so the program resolves the video and stops. To prefer photos, replace that lookup with `post.media.find(m => m.kind === 'image')`.

The iterator’s `limit` controls the page size. The explicit counter enforces the overall ten-post limit. Three text-only results give `No attachment in 3 posts`. An empty feed gives `No attachment in 0 posts`.

## A reference exists but access fails

Use the exact post that supplied the reference. The service checks both visibility and attachment ownership again. If access changes, refresh the [community page](/bots/community/) and skip unavailable items. Log the media kind and inspected count instead of retaining the temporary link.

## Test an image-only gallery at the cutoff

For a photo gallery, apply the post limit before looking for an image. This local fixture puts a video at position ten and a photo just outside the window.

```js
import assert from 'node:assert/strict'
const feed = Array.from({ length: 9 }, () => ({ media: [] }))
feed.push({ media: [{ kind: 'video' }] }, { media: [{ kind: 'image' }] })
const pick = posts => posts.slice(0, 10)
  .flatMap(p => p.media).find(a => a.kind === 'image')
assert.equal(pick(feed), undefined)
assert.equal(pick(feed.slice(1)).kind, 'image')
```

Swap the `slice` and `flatMap` calls and the test fails. Ten posts with little media could cause the gallery to select a photo from much older publications. In the live loop keep the inspection counter outside the media condition and preserve the selected photo’s parent post for the lookup.
