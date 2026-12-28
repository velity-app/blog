---
title: Build an agenda with two buttons
description: Route a tap by its stable ID even when the visible label changes.
date: 2026-12-28
order: 1035
related:
  - bot/parametreler
  - bot/komutlar
  - bot/single-select
  - bot/multi-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Listen for both events

`buttons.mjs`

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
      name: 'agenda',
      description: 'Build an agenda with two buttons',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'agenda') return
  return ctx.reply('Workshop', {
    components: [
      { type: 'button', custom_id: 'time', label: 'When?' },
      { type: 'button', custom_id: 'place', label: 'Where?' },
    ],
  })
})
bot.on('interaction', (ctx) => {
  if (ctx.type !== 'button') return
  if (ctx.custom_id === 'time') return ctx.reply('18:30')
  if (ctx.custom_id === 'place') return ctx.reply('Studio B')
})
await bot.login(token)
```

## Check the button

```sh
node buttons.mjs
```

Send `/agenda`, then try each button. Change only the first label and send a new card. The start time should still appear. Each tap is a new update, so avoid attaching an irreversible operation directly to the button.
