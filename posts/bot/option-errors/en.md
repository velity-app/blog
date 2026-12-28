---
title: Name the invalid command fields
description: Tell the sender which dimension needs correction.
date: 2026-12-28
order: 1105
related:
  - bot/seat-count
  - bot/decimal
  - bot/switch
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`option-errors.mjs`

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
      name: 'box',
      description: 'Name the invalid command fields',
      options: [
        {
          name: 'width',
          description: 'width',
          type: 'INTEGER',
          required: true,
        },
        {
          name: 'height',
          description: 'height',
          type: 'INTEGER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'box') return
  const o = ctx.options
  if (!o.valid) return ctx.reply('Check: ' + o.errors.join(', '))
  const w = o.getInteger('width') ?? 0,
    h = o.getInteger('height') ?? 0
  if (Math.min(w, h) < 1 || Math.max(w, h) > 1000)
    return ctx.reply('Use 1–1000')
  return ctx.reply('Area: ' + w * h)
})

await bot.login(token)
```

## Try it

```sh
node option-errors.mjs
```

Try `/box 6 blue` where free input is possible. The error list names height. Then try 6 and 4 for an area of 24. Distinguish a missing integer from an out-of-range one.
