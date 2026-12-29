---
title: "Publish a public announcement with a Velity bot"
description: "Review the text before enabling publishPost, turn off comments and check the returned status. Know when to wait before retrying a bulletin."
date: 2026-12-28
updated: 2026-12-29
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

**This command can publish a public post.** Read the final copy and verify the bot account first. The example disables comments for a one-way workshop bulletin. Use a separate help channel if participants need to ask questions.

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Prepare a bulletin with comments disabled {#implementation}

`publish-text.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
if (process.env.PUBLISH !== 'yes') throw Error('Review the public change first')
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

## Publish the reviewed text and read the status {#try-it}

After review, run the following in a POSIX shell to apply the change. Without `PUBLISH=yes` the script stops before calling the API.

```sh
PUBLISH=yes node publish-text.mjs
```

Look at the status in the terminal before checking the bot profile. Confirm that comments are disabled on the published bulletin.

## Plan two editions

For Monday’s bulletin, store the exact text, comment setting and `workshop_bulletin_v1` together. If the network drops before the response arrives, retry that same request. For Tuesday’s new schedule, prepare a separate key and updated text. A 409 after editing Monday’s copy means the original key has been reused with different data.

`Awaiting review` means the submission exists but visibility is pending. Check the original result before making another publication.

## Schedule the next publication

Use `post.publicationIntervalSeconds` to space submissions, including those under review. Duplicate normalized text has a separate 15-minute cooldown. On 429 respect `retryAfterMs` in milliseconds. Before [adding a picture](/bots/publish-image/), include its upload reference in the saved request too.

## Calculate the earliest retry time

Suppose the first bulletin was accepted at 09:30:00 with a 60-second interval. A second, distinct announcement gets a 429 at 09:30:50 with `retryAfterMs = 25000`. The interval ends at 09:31:00, but the retry window ends at 09:31:15. Wait for the later time.

```js
import assert from 'node:assert/strict'
const accepted = Date.parse('2026-06-01T09:30:00Z')
const rejected = accepted + 50_000
const earliest = Math.max(accepted + 60 * 1000, rejected + 25_000)
assert.equal(new Date(earliest).toISOString(), '2026-06-01T09:31:15.000Z')
```

A duplicate text restriction can still apply. Keep the pending entry until you know its status. The [SDK publication rules](https://github.com/velity-app/velity-bot-node#publish-posts-and-reels) also cover Reels from the same account.
