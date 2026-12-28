---
title: Acknowledge a command with a reaction
description: Mark the invoking message without sending a second bubble.
date: 2026-12-28
order: 1245
related:
  - bot/reaction-events
  - bot/message-edit
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`react.mjs`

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
      name: 'seen',
      description: 'Acknowledge a command with a reaction',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'seen') return
  await ctx.message.react('✅')
})

await bot.login(token)
```

## Try it

```sh
node react.mjs
```

Send `/seen`. Check that the reaction appears on the command itself. To undo a reaction created by this bot, call `ctx.message.unreact("✅")` on the same message.
