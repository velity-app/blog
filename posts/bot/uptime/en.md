---
title: Report receiver uptime in seconds
description: Convert the SDK clock and verify when the client is ready.
date: 2026-12-28
order: 1415
related:
  - bot/typing-indicator
  - bot/edit-status
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`uptime.mjs`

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
      name: 'uptime',
      description: 'Report receiver uptime in seconds',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'uptime') return
  if (bot.isReady()) return ctx.reply(Math.floor(bot.uptime / 1000) + ' s')
})

await bot.login(token)
```

## Try it

```sh
node uptime.mjs
```

Run `/uptime` twice a few seconds apart. Compare the difference with elapsed seconds. The value comes from this running client in milliseconds. Restart the process to obtain a fresh baseline.
