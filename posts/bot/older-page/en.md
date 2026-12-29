---
title: "Load older chat messages with the before cursor"
description: "Fetch five messages, save the oldest ID and use it for the next page. Check for overlap when someone sends a new message between requests."
date: 2026-12-28
updated: 2026-12-29
order: 1285
related:
  - bot/recent-messages
  - bot/newer-page
  - bot/history-iterator
tags:
  - Node.js
  - JavaScript
  - SDK
---

A handover summary needs the five messages just before the latest five. Fetching the newest page twice is unreliable because another person can post between requests. Anchor the second request to a message you already saw.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Use the oldest ID as the next boundary {#implementation}

`older-page.mjs`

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
      name: 'older',
      description: 'Fetch the next older page',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'older') return
  const first = await ctx.channel.fetchMessages({ limit: 5 })
  const before = first.at(-1)?.id
  if (!before) return ctx.reply('No history')
  const older = await ctx.channel.fetchMessages({ limit: 5, before })
  return ctx.reply('Earlier messages: ' + older.length)
})

await bot.login(token)
```

## Verify that pages do not overlap {#try-it}

```sh
node older-page.mjs
```

Run `/older` in a chat with over five messages. The second page excludes the boundary. Never substitute the first item’s ID or the two pages can overlap.

## Trace the cursor across twelve messages

Label the visible rows 1 to 12 in sending order. These numbers are labels only. Pass the real ID returned by the SDK.

- First request returns 12, 11, 10, 9, 8. Save the ID on row 8.
- Requesting records before 8 yields 7, 6, 5, 4, 3. Row 8 is excluded.
- Before 3, only 2 and 1 remain. A new row 13 at the top leaves that boundary intact.

Using row 12 for the second request repeats rows 11 through 8.

## When to stop requesting pages

`No history` means the first page was empty. `Earlier messages: 0` means a boundary existed but no older visible row followed. If you reverse a page for display, save the cursor first. For multiple pages, try the [bounded iterator](/bots/history-iterator/).

## Port a 100-message Discord history request

[Discord’s Get Channel Messages](https://docs.discord.com/developers/resources/message#get-channel-messages) supports up to 100 rows per request and defaults to 50. [Velity’s SDK](https://github.com/velity-app/velity-bot-node#commands-and-resources) accepts up to 50 per history page and defaults to 20. A loop that stops when fewer than 100 rows arrive would stop after the first full Velity page.

For a 100-row export, request 50, keep the last ID and request up to 50 more before it. With 73 visible messages, expect pages of 50 and 23. Compare the distinct IDs with the combined length before exporting. A mismatch suggests that the page boundary repeated. Keep each service’s IDs with its own channel.
