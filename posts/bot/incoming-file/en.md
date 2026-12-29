---
title: "Find a document among incoming attachments in Node.js"
description: "A photo may come before the file you need. Select the document by type and call getMedia while the message handler still has access."
date: 2026-12-28
updated: 2026-12-29
order: 1475
related:
  - bot/text-file
  - bot/two-files
tags:
  - Node.js
  - JavaScript
  - SDK
---

A submission bot needs to recognize a document even when the sender puts a cover photo first. The first attachment and the first file can occupy different positions. Select by kind before requesting access.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Resolve a file during message delivery {#implementation}

`incoming-file.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message', async (m) => {
  const file = m.attachments.find((a) => a.kind === 'file')
  if (!file) return
  const media = await bot.getMedia(m.event, file)
  console.log(media.kind)
})
await bot.login(token)
```

## Inspect the kind of an incoming document {#try-it}

```sh
node incoming-file.mjs
```

Send one document in an authorized chat. Only the media kind should be printed. Avoid logging the returned URL. A copied event or a delayed callback cannot reuse the active delivery receipt.

## Try three attachment layouts

Send a photo alone. The handler returns without requesting media. Send a photo followed by a document. `find` skips the photo and the log should contain `file`. Finally send [two documents together](/bots/two-files/). Expect one line because `find` stops at the first match.

To inspect both, use a `for...of` loop, skip non-file kinds and await each lookup inside the listener. Count results locally without printing their URLs.

## Why a background task loses access

The SDK associates a receipt with the original `m.event` during dispatch. A copy such as `{ ...m.event }` lacks that association. A timer may also run after the listener finishes. Resolve the file inside the active handler. For a public post, use the separate [post media lookup](/bots/community-media/).

## Count documents before requesting access

A grant application requires exactly one document. Replace the listener with this version to reject ambiguous submissions before fetching any file.

```js
bot.on('message', async m => {
  const docs = m.attachments.filter(a => a.kind === 'file')
  if (docs.length !== 1) {
    console.log('Document count', docs.length)
    return
  }
  const media = await bot.getMedia(m.event, docs[0])
  console.log('Received', media.kind)
})
```

A photo plus two forms produces `2` and no media request. A photo plus one form reaches the lookup. The kind check only tells you that the attachment is a document. If the application requires a PDF, check the actual file before marking the submission complete.
