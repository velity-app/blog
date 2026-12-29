---
title: "React to a slash command with a check mark"
description: "Keep a roll call in one thread by adding a check mark to each /seen command. Try react and unreact on the same message with the same emoji."
date: 2026-12-28
updated: 2026-12-29
order: 1245
related:
  - bot/reaction-events
  - bot/message-edit
tags:
  - Node.js
  - JavaScript
  - SDK
---

During a roll call, twenty separate “received” replies can bury the original instructions. A check mark on each command keeps the acknowledgement next to the person who asked for it. Decide up front whether it means received or completed.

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

## Check which message changed

Have Ada and Bora send `/seen` in quick succession. Both commands should have their own check mark. `ctx.message` is tied to the triggering command even when another message has arrived. Looking up the latest chat message instead could mark Bora’s command twice and skip Ada’s.

For a reversible test, add `await ctx.message.unreact('✅')` after the reaction with a short delay between calls. Observe the same message during both actions. Keep the exact emoji constant.

## Where to put the acknowledgement

If the check means a booking succeeded, wait for the reservation to finish before reacting. If it only means the request arrived, explain how the final result will appear. Listening for [other people’s reactions](/bots/reaction-events/) requires its own subscription. Adding that subscription will not fix a failed outgoing reaction.
