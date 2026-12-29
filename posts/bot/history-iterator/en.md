---
title: "Find the latest document with a bounded chat search"
description: "Walk through up to 120 messages with a Node.js async iterator. Stop at the first document and tell a partial search from an exhausted history."
date: 2026-12-28
updated: 2026-12-29
order: 1305
related:
  - bot/recent-messages
  - bot/older-page
  - bot/newer-page
tags:
  - Node.js
  - JavaScript
  - SDK
---

A coordinator needs the latest document shared in a chat full of pictures. Fetching an entire conversation to find a single file wastes requests. A newest-first scan can stop the moment it reaches a document.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Stop the history iterator at the first file {#implementation}

`history-iterator.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'scan',
      description: 'Stop a lazy scan at the first match',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'scan') return
  let scanned = 0
  for await (const m of ctx.channel.messages.iterate({ limit: 120 })) {
    scanned++
    if (m.attachments.some((a) => a.kind === 'file'))
      return ctx.reply('File found after ' + scanned + ' checks')
  }
  return ctx.reply('No file in ' + scanned + ' messages')
})

await bot.login(token)
```

## Run /scan after sharing a document {#try-it}

```sh
node history-iterator.mjs
```

Run `/scan` after sharing a document. The first hit exits the loop and prevents more requests. Here 120 is the total scan limit across pages. A miss says nothing about older history.

## Estimate requests before running the scan

With 120 available rows and a limit of 120, the SDK requests up to 50, 50 and 20 messages in sequence. A file at position 7 needs one page. A file at 51 needs two. A document at 121 stays outside the scan. The counter records inspected messages, so a document in position 7 reports seven checks even if fifty rows arrived.

Test with a photo more recent than a document. The `kind === 'file'` condition skips the photo.

## An interrupted scan has no final answer

Each page is authorized separately. If access changes after page one or a cursor repeats, let the error surface. Reporting “no file” would conceal an incomplete search. To resume manually, preserve the [last inspected message ID](/bots/older-page/) and the remaining budget.

## Resume after checking 63 of 120 messages

Imagine pausing after row 63. The second request may already have returned rows 51 through 100. Saving the last **downloaded** ID would skip rows 64 through 100. Save the ID of row 63 after inspecting it, together with the channel and the remaining 57 checks.

```js
const rest = ctx.channel.messages.iterate({
  before: lastCheckedId,
  limit: 120 - 63,
})
for await (const row of rest) {
  if (row.attachments.some(a => a.kind === 'file')) return ctx.reply('File found')
}
```

Resume inside a fresh command handler using its own `ctx`. The original delivery has ended, so its reply callback is no longer valid. This fragment assumes `lastCheckedId` belongs to this channel. A file in position 64 should be the first hit after resuming. To test with a smaller fixture, pause after two rows of a five-row scan and place the only file in the third row. Keep the same filters on both calls.
