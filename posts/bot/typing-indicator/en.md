---
title: Clear typing when work finishes
description: Show activity during an asynchronous preview and stop on failure.
date: 2026-12-28
order: 1255
related:
  - bot/edit-status
  - bot/uptime
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`typing-indicator.mjs`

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
      name: 'preview',
      description: 'Clear typing when work finishes',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'preview') return
  await ctx.channel.typing()
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await ctx.send('Preview ready')
  } catch (error) {
    await ctx.channel.stopTyping()
    throw error
  }
})

await bot.login(token)
```

## Try it

```sh
node typing-indicator.mjs
```

Run `/preview`. The delay stands in for a slow lookup. Sending clears typing on success. If the lookup fails, stop typing and propagate the error so delivery is not silently acknowledged.
