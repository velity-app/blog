---
title: Route a single-choice menu
description: Map a short option ID to a longer venue description.
date: 2026-12-28
order: 1125
related:
  - bot/butonlar
  - bot/multi-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`single-select.mjs`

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
      name: 'venue',
      description: 'Route a single-choice menu',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'venue') return
  return ctx.reply('Meeting point', {
    components: [
      {
        type: 'select',
        custom_id: 'venue',
        label: 'Where?',
        options: [
          { id: 'park', label: 'Park' },
          { id: 'pier', label: 'Pier' },
        ],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'select' || c.custom_id !== 'venue') return
  if (c.values.choice === 'park') return c.reply('East gate')
  if (c.values.choice === 'pier') return c.reply('Dock 2')
})
await bot.login(token)
```

## Try it

```sh
node single-select.mjs
```

Send `/venue`, pick Park and submit. You should see the east gate. Single choice defaults to one selection. Keep the action ID distinct from the option IDs.
