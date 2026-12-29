---
title: "Count daily chat messages without double-counting midnight"
description: "Set since and until for one UTC day. Check which day owns a message sent at midnight and why a full first page is reported as 50+."
date: 2026-12-28
updated: 2026-12-29
order: 1335
related:
  - bot/literal-search
  - bot/author-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

A daily report adds Monday and Tuesday totals. A message sent at exactly midnight should count once. Sharing the same boundary between both searches prevents a duplicate or a gap.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Filter messages by UTC day {#implementation}

`time-window.mjs`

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
      name: 'today',
      description: 'Count messages since midnight UTC',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'today') return
  const since = new Date().setUTCHours(0, 0, 0, 0)
  const items = await ctx.channel.messages.search({
    since,
    until: since + 86400000,
    limit: 50,
  })
  return ctx.reply(
    'Today (UTC): ' + items.length + (items.length === 50 ? '+' : ''),
  )
})

await bot.login(token)
```

## Compare UTC with your local date {#try-it}

```sh
node time-window.mjs
```

Run `/today` and compare the UTC date with your local date. A message at the next midnight belongs to the next window. At fifty results this is a lower bound.

## Place three timestamps on the boundary

For Monday UTC, `00:00:00.000` belongs to Monday. Monday `23:59:59.999` also belongs. Tuesday `00:00:00.000` is excluded and becomes the next `since`. Setting `until` to the last millisecond of Monday would accidentally exclude that millisecond.

The SDK accepts milliseconds. `setUTCHours(0, 0, 0, 0)` returns a timestamp, and adding 86,400,000 selects the following UTC midnight. Passing seconds would target the wrong date.

## Explain differences from a local report

At a UTC+3 offset, 01:30 Tuesday is still 22:30 Monday UTC. Include the reporting zone in the reply. For a local calendar, derive both midnights in the intended zone. To replace `50+` with a total, [iterate over the same interval](/bots/history-iterator/) until exhausted, reporting any cap.

## Verify a UTC+3 day without changing your computer clock

For a report covering December 29 at a fixed UTC+3 offset, spell out both boundaries in `day.mjs`. Run `node day.mjs` in any time zone.

```js
import assert from 'node:assert/strict'
const since = Date.parse('2026-12-29T00:00:00+03:00')
const until = Date.parse('2026-12-30T00:00:00+03:00')
const inside = ms => since <= ms && ms < until
assert.equal(inside(Date.parse('2026-12-28T21:00:00Z')), true)
assert.equal(inside(until - 1), true)
assert.equal(inside(until), false)
```

A row at 21:00 UTC on December 28 is the very first row of the local 29th. The same UTC hour a day later belongs to the 30th. If your reporting zone changes offset with the seasons, calculate the two offsets for those specific dates. Adding exactly 24 hours can cross the wrong local midnight.
