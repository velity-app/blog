---
title: "Validate minutes in a Node.js bot form"
description: "A timer preview should accept 100 but reject 1e2. Check the typed text before converting it to a number and enforce a 120-minute limit."
date: 2026-12-28
updated: 2026-12-29
order: 1145
related:
  - bot/two-fields
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

A facilitator wants a quick timer preview for a study break. Participants type minutes on different keyboards. JavaScript can interpret `1e2` as 100, but the form promises a simple whole number of minutes.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Validate the time field on submission {#implementation}

`form.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Commands, Intents.Interactions],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'timer',
      description: 'Validate a duration from a form',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'timer') return
  return ctx.reply('Duration', {
    components: [
      {
        type: 'form',
        custom_id: 'timer',
        label: 'Set minutes',
        fields: [{ id: 'minutes', label: 'Minutes (1–120)' }],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'form' || c.custom_id !== 'timer') return
  const v = c.values.minutes.trim()
  return c.reply(
    /^[1-9]\d{0,2}$/.test(v) && Number(v) <= 120
      ? v + ' min'
      : 'Use 1–120',
  )
})
await bot.login(token)
```

## Try zero, whole minutes and scientific notation {#try-it}

```sh
node form.mjs
```

Open `/timer`. Test 0, 30, 121 and 1e2. Only 30 should produce a valid preview. Form fields return text, including numeric-looking answers. This example schedules nothing.

## Check the spelling before converting

`trim()` removes spaces at the edges. The first digit must be 1 through 9. Up to two more digits can follow. Both anchors matter. Without the end anchor, `30min` could pass a prefix test. Only after that test does `Number(v)` check the upper bound.

Compare ` 5 `, `05` and `5.0`. The first becomes `5 min`. Both other inputs return `Use 1–120`. Then compare `120` with `121` to isolate the numeric check.

## Before turning the preview into a reminder

Make the confirmation explicit about when a reminder will fire. Thirty minutes is `30 * 60 * 1000` milliseconds. Save an absolute due time if jobs must survive restarts. Guard against [repeated submissions](/bots/repeat-tap/) before scheduling work. A preview alone creates no job.

## Calculate a deadline that crosses midnight

A participant asks for a 20-minute break at 23:50 UTC. Storing just “00:10” loses the day. Try this isolated calculation in `deadline.mjs` with `node deadline.mjs`.

```js
import assert from 'node:assert/strict'
const start = Date.parse('2026-12-31T23:50:00Z')
const due = start + 20 * 60_000
assert.equal(new Date(due).toISOString(), '2027-01-01T00:10:00.000Z')
assert.equal(due - Date.parse('2027-01-01T00:08:00Z'), 120_000)
```

The expected date is January 1. A process that resumes at 00:08 has two minutes left. Calculate that from the stored deadline and the current clock. Starting a fresh twenty-minute delay would push the reminder to 00:28. Decide separately how to handle a reminder that has already expired.
