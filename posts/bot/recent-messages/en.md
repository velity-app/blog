---
title: "Count media messages in a bot’s last 10 results"
description: "A post with four photos is still one message. Use fetchMessages to count contributions with attachments and compare the result with the number of files."
date: 2026-12-28
updated: 2026-12-29
order: 1275
related:
  - bot/older-page
  - bot/newer-page
  - bot/history-iterator
  - bot/pins
tags:
  - Node.js
  - JavaScript
  - SDK
---

A photo club wants to know how much of the last conversation contained media. A message with four pictures counts as one contribution. The same data answers a different question if you count individual attachments.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Count messages that contain attachments {#implementation}

`recent-messages.mjs`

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
      name: 'recent',
      description: 'Read a bounded history page',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'recent') return
  const items = await ctx.channel.fetchMessages({ limit: 10 })
  return ctx.reply(
    items.filter((m) => m.attachments.length).length +
      ' with media out of ' +
      items.length,
  )
})

await bot.login(token)
```

## Compare the count after a photo arrives {#try-it}

```sh
node recent-messages.mjs
```

Send a photo, then `/recent` in a test conversation. Results arrive newest first and can include the command. Pages default to 20 and allow up to 50. Use a group only with full read permission.

## Calculate a small page by hand

Imagine four visible rows. One has two photos, one has a document and two are plain text including the command. Their attachment counts are `[2, 1, 0, 0]`. The filter keeps two rows, so the answer is `2 with media out of 4`. To get three files instead, sum `items.reduce((n, m) => n + m.attachments.length, 0)`.

Use `items.length` for the denominator. Ten is the requested maximum. Guard against an empty page before turning the ratio into a percentage.

## Repeated runs change the fraction

Each new command and reply can push an older photo out of the window. For a stable comparison, use the same [exclusive before cursor](/bots/older-page/) in both requests. If the question is about one photographer, [filter by author](/bots/author-media/) at query time.

## Exclude the command without shrinking the sample

If the club wants ten messages **before** the request, use the command itself as the boundary. Replace the fetch line with this call.

```js
const items = await ctx.channel.fetchMessages({
  before: ctx.message.id,
  limit: 10,
})
```

Suppose the ten preceding messages include three photos in separate messages and the oldest is a photo. Fetching the latest ten including the command would yield two media rows. Removing the command locally would give two out of nine. Asking for the preceding ten yields three out of ten. An empty result means no earlier rows were returned. A denied request must be reported separately.
