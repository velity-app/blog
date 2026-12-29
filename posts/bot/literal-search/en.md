---
title: "Search Velity messages for an exact phrase"
description: "Compare North Pier with North.*Pier in messages.search. See how literal matching works and avoid counting the same message twice across two searches."
date: 2026-12-28
updated: 2026-12-29
order: 1315
related:
  - bot/time-window
  - bot/author-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

A ferry team needs every mention of North Pier in its handover notes. An operator familiar with regular expressions might try `North.*Pier` to allow extra words. The history search treats those symbols as text.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Find North Pier in message history {#implementation}

`literal-search.mjs`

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
      name: 'pier',
      description: 'Search messages for a literal phrase',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pier') return
  const matches = await ctx.channel.messages.search({
    query: 'North Pier',
    limit: 20,
  })
  return ctx.reply('Matches on this page: ' + matches.length)
})

await bot.login(token)
```

## Check which page the match belongs to {#try-it}

```sh
node literal-search.mjs
```

Send “Meet at North Pier” and run `/pier`. The result counts only the current page. A query like `North.*Pier` would search for literal punctuation. Restrict group searches to approved purposes.

## Make three test messages

1. Send `Meet at North Pier`. The exact phrase appears inside a longer sentence.
2. Send `North Ferry Pier`. The extra word interrupts the phrase.
3. Send `North.*Pier`. Both punctuation marks are now part of the message.

In an otherwise empty chat the sample should count the first row. Replace the query with `North.*Pier` and repeat. This time the third row supplies the match. The count can stay at one while the matching ID changes.

## Avoid counting the same note twice

For two accepted place names, run a search for each and merge message IDs before counting. A note may mention both names. Apply the same [time window](/bots/time-window/) to both searches and continue beyond a full page if an exact total is needed.

## Merge two place names without collecting the text

The ferry stop has an old name, North Pier, and a new name, Blue Dock. In a fresh, empty test chat send one message for each name and one announcing “North Pier is now Blue Dock”. Replace the original search and reply with the following.

```js
const ids = new Set()
const until = Date.now()
for (const query of ['North Pier', 'Blue Dock']) {
  const page = await ctx.channel.messages.search({ query, until, limit: 20 })
  for (const row of page) ids.add(row.id)
}
return ctx.reply('Distinct messages in sample: ' + ids.size)
```

Each query matches two messages, while the combined result is three. If either query reaches its limit the answer is a sample. Freeze the upper time boundary before both calls so that a new announcement arriving between them does not enter just one side of the count.
