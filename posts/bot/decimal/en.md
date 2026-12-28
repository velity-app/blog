---
title: Convert decimal distances
description: Turn kilometres into miles without silently accepting a malformed decimal.
date: 2026-12-28
order: 1065
related:
  - bot/seat-count
  - bot/option-errors
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`decimal.mjs`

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
      name: 'miles',
      description: 'Convert decimal distances',
      options: [
        { name: 'km', description: 'km', type: 'NUMBER', required: true },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'miles') return
  const km = ctx.options.getNumber('km')
  if (!ctx.options.valid || km === undefined || km < 0)
    return ctx.reply('Example: /miles 2.5')
  return ctx.reply((km / 1.609344).toFixed(2) + ' mi')
})

await bot.login(token)
```

## Try it

```sh
node decimal.mjs
```

Send `/miles 2.5` for 1.55 mi. Try `2,5` and a negative number. The parser expects a dot and the handler enforces a nonnegative distance.
