---
title: "Require exactly two choices in a Velity bot menu"
description: "Set minValues and maxValues for a three-track workshop. Read both selections from values.choices and check what happens with one or three picks."
date: 2026-12-28
updated: 2026-12-29
order: 1135
related:
  - bot/butonlar
  - bot/single-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

A workshop has room for two sessions per attendee. Three tracks are available. If the bot reads just one answer it may reserve only half the schedule, even though the participant selected two topics.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`multi-select.mjs`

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
      name: 'topics',
      description: 'Collect two workshop interests',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'topics') return
  return ctx.reply('Workshop', {
    components: [
      {
        type: 'select',
        custom_id: 'pair',
        label: 'Pick two',
        minValues: 2,
        maxValues: 2,
        options: ['art', 'code', 'design'].map((id) => ({
          id,
          label: id,
        })),
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type === 'select' && c.custom_id === 'pair')
    return c.reply('Selected: ' + c.values.choices.join(' + '))
})
await bot.login(token)
```

## Try it

```sh
node multi-select.mjs
```

Choose two topics in `/topics`. Verify the response contains both IDs. A third selection should be outside the allowed range. Use the choices array even if your next menu permits only one.

## Test all three pairs

Submit art with code, art with design, then code with design. Check the two names in each reply. `join(' + ')` makes the array readable. Keep the array itself for any later counting.

To allow one or two tracks, lower only `minValues` to 1. A single selection now gives one item. If you add options later, keep `maxValues` at 2 while the schedule still has two slots. The menu accepts up to ten choices.

## Count the same combination once

For a popularity report, derive a key with `[...c.values.choices].sort().join('+')`. Both orders of code and art yield `art+code` without mutating the interaction. This groups equivalent pairs. To stop one person voting twice, also [track submissions per person](/bots/repeat-tap/). Decide whether a new choice replaces the previous pair.
