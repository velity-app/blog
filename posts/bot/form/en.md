---
title: Validate a duration from a form
description: Accept whole minutes without accepting scientific notation.
date: 2026-12-28
order: 1145
related:
  - bot/two-fields
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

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

## Try it

```sh
node form.mjs
```

Open `/timer`. Test 0, 30, 121 and 1e2. Only 30 should produce a valid preview. Form fields return text, including numeric-looking answers. This example schedules nothing.
