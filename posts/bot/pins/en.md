---
title: "Find pinned messages with the Velity Node.js SDK"
description: "Check for a meeting link pinned weeks ago with fetchPinned. Learn what an empty page means and how it differs from a rejected request."
date: 2026-12-28
updated: 2026-12-29
order: 1355
related:
  - bot/moderator-pin
  - bot/recent-messages
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

A group keeps the current meeting link pinned. Hundreds of later messages can push it far outside the recent conversation. A pinned query finds the relevant subset without guessing how far back to look.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Fetch the pinned messages in a chat {#implementation}

`pins.mjs`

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
      name: 'pins',
      description: 'List pinned items without scanning the chat',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pins') return
  const pins = await ctx.channel.messages.fetchPinned()
  return ctx.reply(
    pins.length
      ? 'Pinned on first page: ' + pins.length
      : 'No visible pins',
  )
})

await bot.login(token)
```

## Compare results before and after unpinning {#try-it}

```sh
node pins.mjs
```

Pin a test message and send `/pins`. Unpin it and compare. Reading pins in a group requires history access.

## Test a pin that predates the latest page

In a test group, pin a visible schedule older than the newest twenty messages. Run `/pins`. Expect `Pinned on first page: 1`. Send a few ordinary messages and run it again. The count should hold. Unpin the schedule and expect `No visible pins` even though the original message remains in history.

Filtering a [recent page](/bots/recent-messages/) locally would miss the schedule from the start.

## Reading and changing pins

Although `fetchPinned()` returns an array, a conversation has one current pin. [Pin a correction](/messaging/pin-message/) while the schedule is pinned. The count stays at one. Compare the message ID to verify the replacement. A rejected request is a separate outcome from an empty list. To make the bot [pin a triggering message](/bots/moderator-pin/), check the moderation grant separately.

## Distinguish a replacement from an edit

At 09:00 the meeting notice has ID A and revision 1. At 09:15 you read one pin again. Save the ID and revision as plain values at each successful read.

- A, revision 2 means the same message has a newer revision. Recheck its details before sharing the old time.
- B, revision 1 means a different message is pinned. Comparing revisions alone misses the change.
- An empty list means this read returned no visible pin. If the call throws, keep the last successful check marked as stale.

Use a separate record per channel. Keeping the whole [cached message object](/bots/cache-hit/) can make yesterday’s record change underneath you.
