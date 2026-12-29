---
title: "Load the next page of public bot posts"
description: "Pass nextCursor into the second request for a digest. Keep the same filters and budget for comment pages before fetching every discussion."
date: 2026-12-28
updated: 2026-12-29
order: 1525
related:
  - bot/community-media
  - bot/community-replies
tags:
  - Node.js
  - JavaScript
  - SDK
---

A digest needs the next five publications after the initial preview. Repeating the same request can return the first five again. The continuation token marks where that particular query should resume.

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Pass nextCursor to the second request {#implementation}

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

## Detect the end of the feed {#try-it}

```sh
node community-cursor.mjs
```

Run against a test bot with public posts available. A null cursor ends the traversal. Do not reuse a post cursor with comments or another account. Both managers share a 60-page-per-minute budget.

## Walk a seven-post result

Assume seven posts remain visible throughout the test. With `limit: 5`, the first page contains A through E and a cursor. Pass it unchanged. Page two contains F and G, producing `Second page 2`. If the first page has no cursor, the script prints `End` without asking again.

Keep a checkpoint only after processing the items on that page. If you switch `authorId`, start a fresh query. A cursor belongs to its original resource, account and filters.

## Budget the follow-up requests

Two post pages and one [comment page](/bots/community-replies/) for each of seven posts cost nine page requests. Seven such runs in one minute would need 63, above the shared 60-page allowance. Fetch replies only for the posts selected for the digest. Recheck visibility before including an older result.

## Resume after a crash halfway through a page

Suppose the digest stores F and then exits before storing G. If you saved the second page’s outgoing cursor first, the next run might think the job finished. Keep the cursor that led to F until both writes succeed. When replaying a page, update the entry for each post ID rather than appending a second copy.

```js
import assert from 'node:assert/strict'
const digest = new Map()
function save(post) {
  const old = digest.get(post.id)
  if (!old || old.revision < post.revision) digest.set(post.id, post)
}
save({ id: 'F', revision: 1 })
for (const id of ['F', 'G']) save({ id, revision: 2 })
assert.equal(digest.size, 2)
assert.equal(digest.get('F').revision, 2)
```

Run this example on its own. The second pass contains a corrected revision of F. The digest ends with two entries and the newer F. A real restart needs persistent storage. Save the entries and the next checkpoint together, and distinguish “never started” from “finished” even though neither has a cursor.
