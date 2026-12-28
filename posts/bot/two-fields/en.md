---
title: Compare two form fields
description: Check that the starting and ending stops differ.
date: 2026-12-28
order: 1155
related:
  - bot/form
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`two-fields.mjs`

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
      name: 'compare',
      description: 'Compare two form fields',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'compare') return
  return ctx.reply('Route', {
    components: [
      {
        type: 'form',
        custom_id: 'stops',
        label: 'Two stops',
        fields: [
          { id: 'from', label: 'Start' },
          { id: 'to', label: 'End' },
        ],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'form' || c.custom_id !== 'stops') return
  const a = c.values.from.trim().toLowerCase(),
    b = c.values.to.trim().toLowerCase()
  return c.reply(
    !a || !b || a === b ? 'Choose different stops' : 'Route accepted',
  )
})
await bot.login(token)
```

## Try it

```sh
node two-fields.mjs
```

Enter Park and park with extra spaces. The comparison ignores case and edge spaces. Then choose two different stops. Avoid requesting secrets because the bot receives all submitted answers.
