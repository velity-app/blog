---
title: Restrict a bot pin to one organizer
description: Check the sender before using a group moderation grant.
date: 2026-12-28
order: 1405
related:
  - groups/bot-permissions
  - bot/grup-etiketleri
  - bot/pins
  - bot/recent-messages
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`moderator-pin.mjs`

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
      name: 'mark',
      description: 'Restrict a bot pin to one organizer',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'mark') return
  if (!ctx.channel.isGroup || ctx.user.id !== process.env.ORGANIZER_ID)
    return
  await bot.moderate(ctx.event, 'pin', 1)
})

await bot.login(token)
```

## Try it

```sh
node moderator-pin.mjs
```

Set ORGANIZER_ID to the approved user ID. Grant pin permission in a test group and run `/mark`. Check that an unrelated member cannot trigger it. Allowed durations are 1, 7 or 30 days. Missing permission can return 403.
