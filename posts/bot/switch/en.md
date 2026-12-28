---
title: Handle false and omitted flags separately
description: Give a summary command an optional detail mode.
date: 2026-12-28
order: 1075
related:
  - bot/option-errors
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`switch.mjs`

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
      name: 'details',
      description: 'Handle false and omitted flags separately',
      options: [
        {
          name: 'verbose',
          description: 'verbose',
          type: 'BOOLEAN',
          required: false,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'details') return
  if (!ctx.options.valid) return ctx.reply('Use true or false')
  const flag = ctx.options.getBoolean('verbose')
  return ctx.reply(
    flag === undefined
      ? 'Default schedule'
      : flag
        ? '18:30 · Studio B · Level 2'
        : '18:30',
  )
})

await bot.login(token)
```

## Try it

```sh
node switch.mjs
```

Compare `/details`, `/details false` and `/details true`. A missing value selects the default. Only lowercase true and false parse as booleans. Avoid replacing an explicit false with a truthy fallback.
