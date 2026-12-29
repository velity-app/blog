---
title: "Compare a message before and after an edit"
description: "Use message_edit to detect a changed meeting point without logging the text. Find out what the bot can still tell you when the old version is absent."
date: 2026-12-28
updated: 2026-12-29
order: 1215
related:
  - bot/message-delete
  - bot/cache-hit
  - bot/reaction-events
  - bot/react
tags:
  - Node.js
  - JavaScript
  - SDK
---

An organizer corrects the meeting point from Gate 2 to Gate 3. The bot wants to flag a change without copying the original message into logs. That comparison is reliable only when the receiver actually saw the earlier text.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`message-edit.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Messages, Intents.MessageEdits],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message_edit', (before, after) => {
  console.log(
    before.partial
      ? 'No baseline'
      : before.content === after.content
        ? 'Same text'
        : 'Changed text',
  )
})
await bot.login(token)
```

## Try it

```sh
node message-edit.mjs
```

Send a message and correct it. Compare the log after restarting the receiver and editing an older message. A partial previous snapshot lacks the original text. Group edits require full read access.

## Reproduce a missing baseline

1. Connect the receiver and send `Gate 2` from a test account. Edit it to `Gate 3` while it is still cached. Look for `Changed text`.
2. Restart the bot. Before fetching any history, edit the same message to `Gate 4` while editing is still available. A partial snapshot leads to `No baseline`.
3. Edit again without restarting. The previous update can now supply a baseline.

`Same text` means only that the two content strings match. It does not compare every property of the message.

## Avoid false change alerts

Check `partial` before comparing with an empty string. The SDK retains up to 100 messages per channel, so even a long-running receiver can lose an older baseline. Learn how a [cache hit](/bots/cache-hit/) differs from fetching the current version. Fetching now cannot reconstruct the previous wording.
