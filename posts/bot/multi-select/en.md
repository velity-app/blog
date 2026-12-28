---
title: Collect two workshop interests
description: Set explicit minimum and maximum selection counts.
date: 2026-12-28
order: 1135
related:
  - bot/butonlar
  - bot/single-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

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
