---
title: Validate a seat count
description: Enforce a booking range after the SDK parses an integer.
date: 2026-12-28
order: 1055
related:
  - bot/decimal
  - bot/option-errors
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`seat-count.mjs`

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
      name: 'seats',
      description: 'Validate a seat count',
      options: [
        {
          name: 'count',
          description: 'count',
          type: 'INTEGER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'seats') return
  const n = ctx.options.getInteger('count')
  if (!ctx.options.valid || n === undefined || n < 1 || n > 6)
    return ctx.reply('/seats 1–6')
  return ctx.reply('Tables needed: ' + Math.ceil(n / 2))
})

await bot.login(token)
```

## Try it

```sh
node seat-count.mjs
```

Test 0, 1, 6, 7 and 2.5. Only whole numbers from one through six should reach the estimate. No reservation is stored. Validate the business range even after parsing succeeds.
