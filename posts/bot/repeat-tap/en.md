---
title: Make a repeated RSVP harmless
description: Track one response per user and card for a running process.
date: 2026-12-28
order: 1165
related:
  - bot/retry-key
  - bot/butonlar
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`repeat-tap.mjs`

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
      name: 'rsvp',
      description: 'Make a repeated RSVP harmless',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'rsvp') return
  return ctx.reply('Meetup', {
    components: [{ type: 'button', custom_id: 'join', label: 'Join' }],
  })
})
const joined = new Set()
bot.on('interaction', (c) => {
  if (c.type !== 'button' || c.custom_id !== 'join') return
  const key = JSON.stringify([c.channel.id, c.message.id, c.user.id])
  const known = joined.has(key)
  joined.add(key)
  if (joined.size > 500) joined.delete(joined.values().next().value)
  return c.reply(known ? 'Already on the list' : 'Added for this demo')
})
await bot.login(token)
```

## Try it

```sh
node repeat-tap.mjs
```

Tap Join twice on one card, then try a fresh card. The first pair shares a key. This bounded memory demo forgets earlier entries after restart or eviction. Use a durable unique constraint for real reservations.
