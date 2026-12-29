---
title: "Attach a photo to a public bot post with Node.js"
description: "Set the image upload purpose to post. Keep the original attachment ID if publication times out to avoid a 409 on the next attempt."
date: 2026-12-28
updated: 2026-12-29
order: 1505
related:
  - bot/avatar
  - bot/bot-username
  - bot/publish-text
  - bot/community
tags:
  - Node.js
  - JavaScript
  - SDK
---

**The enabled example publishes publicly.** A venue preview needs an image prepared for a post. A photo previously sent to a chat may look identical but its upload belongs to a different purpose.

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Upload a photo for a post {#implementation}

`publish-image.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
if (process.env.PUBLISH !== 'yes')
  throw Error('Review the public post first')
const { readFile } = await import('node:fs/promises')
const photo = await bot.upload(await readFile('venue.png'), {
  kind: 'image',
  mime: 'image/png',
  purpose: 'post',
})
console.log('Keep for retry', photo.id)
const result = await bot.publishPost({
  text: 'Venue preview',
  media: [photo],
  idempotencyKey: 'venue_preview_01',
})
console.log(result.status)
```

## Test the safety switch without publishing {#try-it}

Check the guard without publishing. Expect `Review the public post first`.

```sh
PUBLISH=no node publish-image.mjs
```

Place a permitted photo at venue.png. The script publishes only with PUBLISH=yes. Keep the original attachment reference and key on retry. A new upload can change the request even when the bytes look identical.

## Review the venue preview before publishing

1. Open `venue.png` from the working directory. Check that the entrance is recognizable and that no personal information appears on signs.
2. Review `Venue preview` and the operation key. Without `PUBLISH=yes` the guard stops the example before uploading.
3. Only when ready, run `PUBLISH=yes node publish-image.mjs` in a POSIX shell. Keep the resulting attachment ID, kind, caption, key and returned status together.

A post accepts up to four images or videos. Each must be prepared for publication.

## Why rerunning the script can cause a conflict

Every full run uploads again. If publication times out after the first upload, retry just `publishPost` with the original reference and unchanged data. A new attachment ID can cause a 409 with the existing key. For review and cooldown rules, see [text bulletins](/bots/publish-text/).

## Separate a lost response from a second photo set

Imagine a carousel with the entrance and the stage. Record the ordered references before the first call. When someone proposes a second run, compare the request with that record.

| Proposed change | What to do |
| --- | --- |
| No change, response lost | Retry the saved publication with its original key. |
| Same images in reverse order with a new caption | Review as a new editorial decision. Reordering does not clear the 15-minute duplicate media cooldown. |
| Replace the stage photo with a corrected map | Check the map and the new order, then assign a new key for the changed request. |

The cooldown compares the set of media files. The retry check compares the request. These checks answer different questions, so even a fresh key cannot make an immediate duplicate eligible. See the [publication limits](https://github.com/velity-app/velity-bot-node#publish-posts-and-reels).
