---
title: Parse a user argument without a lookup
description: Show what a USER field returns and what it cannot prove.
date: 2026-12-28
order: 1085
related:
  - bot/switch
  - bot/option-errors
  - bot/quoted-options
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`user-option.mjs`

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
      name: 'greet',
      description: 'Parse a user argument without a lookup',
      options: [
        {
          name: 'person',
          description: 'person',
          type: 'USER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'greet') return
  const person = ctx.options.getUser('person')
  if (!ctx.options.valid || !person) return ctx.reply('Try /greet @atlas')
  return ctx.reply('Welcome, ' + person)
})

await bot.login(token)
```

## Try it

```sh
node user-option.mjs
```

Try `/greet @atlas`. The returned value omits the leading @. A syntactically valid name can still describe a nonexistent account. Use the authenticated sender ID for access decisions.
