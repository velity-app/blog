---
title: Find the sender’s own attachments
description: Combine an author filter with a media requirement.
date: 2026-12-28
order: 1325
related:
  - bot/literal-search
  - bot/time-window
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`author-media.mjs`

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
      name: 'mine',
      description: 'Find the sender’s own attachments',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'mine') return
  const matches = await ctx.channel.messages.search({
    authorId: ctx.user.id,
    hasMedia: true,
    limit: 50,
  })
  return ctx.reply('Your media messages on this page: ' + matches.length)
})

await bot.login(token)
```

## Try it

```sh
node author-media.mjs
```

Try `/mine` from two accounts after each sends a photo. The author comes from the invoking event. Return only a count because group replies can be read by everyone in the room.
