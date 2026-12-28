---
title: Keep existing commands when adding help
description: Build the help text from the same list the chat menu uses.
date: 2026-12-28
order: 11
related:
  - bot/parametreler
  - bot/butonlar
  - bot/ilk-bot
  - bot/command-list
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Register both commands together

`commands.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const commands = [
  { name: 'ping', description: 'Check service' },
  { name: 'help', description: 'Show available commands' },
]
bot.once('ready', () => bot.setCommands(commands))
bot.on('command', (ctx) => {
  if (ctx.name === 'help')
    return ctx.reply(
      commands.map((c) => '/' + c.name + ' — ' + c.description).join('\n'),
    )
  if (ctx.name === 'ping') return ctx.reply('pong')
})
await bot.login(token)
```

## Test both replies

```sh
node commands.mjs
```

Send `/help` and compare the two lines with the slash menu. Then try `/ping`. Calling setCommands again with only help removes ping. Register up to 50 unique names without a leading slash.
