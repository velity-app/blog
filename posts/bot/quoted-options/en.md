---
title: Parse a route with quoted stops
description: Keep spaces in the first of two positional arguments.
date: 2026-12-28
order: 1095
related:
  - bot/parametreler
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`quoted-options.mjs`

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
      name: 'route',
      description: 'Parse a route with quoted stops',
      options: [
        {
          name: 'start',
          description: 'start',
          type: 'STRING',
          required: true,
        },
        {
          name: 'end',
          description: 'end',
          type: 'STRING',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'route') return
  if (!ctx.options.valid)
    return ctx.reply('Try /route "North Pier" City Park')
  return ctx.reply(
    ctx.options.getString('start') + ' → ' + ctx.options.getString('end'),
  )
})

await bot.login(token)
```

## Try it

```sh
node quoted-options.mjs
```

Send `/route "North Pier" City Park`. Remove the quotes to see the first option shrink to North. Only the last STRING collects the remaining words. Put required options before optional ones.
