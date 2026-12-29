---
title: "Collect one reply without blocking your Node.js bot"
description: "Ask a question in a private chat, accept the sender’s first reply within 30 seconds and keep the command handler free to receive that reply."
date: 2026-12-28
updated: 2026-12-29
order: 1375
related:
  - bot/collector-timeout
  - bot/keyword
tags:
  - Node.js
  - JavaScript
  - SDK
---

A workshop assistant asks which session you prefer. It should acknowledge the first answer and ignore a later “thanks”. Waiting for another message inside a sequential command handler can prevent that very message from reaching the collector.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Collect one message from the person who asked {#implementation}

`one-answer.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands, Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'ask',
      description: 'Wait for one answer without blocking delivery',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ask') return
  if (ctx.channel.isGroup) return
  await ctx.send('Send one answer in 30 seconds')
  ctx.channel.createMessageCollector({
    max: 1,
    time: 30000,
    filter: (m) => m.author?.id === ctx.user.id,
    onCollect: async (m) => {
      await m.reply('Received')
    },
  })
})

await bot.login(token)
```

## Answer within thirty seconds {#try-it}

```sh
node one-answer.mjs
```

Try `/ask` in a direct chat, then send one reply within 30 seconds. Return from the command handler so sequential delivery can continue. Awaiting the next event inside it can stall until timeout.

## Follow the first thirty seconds

At second zero send `/ask` in a direct conversation. Wait for the prompt, then send `Saturday` at second five and `Sunday` at second eight. The first matching message gets `Received`. With `max: 1` the collector has finished by the second answer. A new test with no answer for 30 seconds should finish silently.

The channel selects the conversation and `m.author?.id` checks the participant. A photo from the same person also passes that filter. Require `Boolean(m.content.trim())` as well if you need text.

## Two prompts share one answer

Sending `/ask` twice can leave two active collectors. Store the current collector per channel and user, and call `stop()` before replacing it. For an explicit expiry notice, [inspect the end reason](/bots/collector-timeout/) outside the command’s awaited work.

## Reject a stray “thanks” before it consumes the only slot

If only Saturday and Sunday are valid, name both in the prompt. Declare this function inside the command before creating the collector. Replace its existing filter line with `filter: acceptsDay,`. It accepts English and Turkish day names after trimming and lowercasing.

```js
const acceptsDay = m => m.author?.id === ctx.user.id &&
  ['saturday', 'sunday', 'cumartesi', 'pazar'].includes(
    m.content.trim().toLowerCase().replace(/i\u0307/g, 'i')
  )
```

Send `thanks`, then ` PAZAR `, then `Saturday`. Expect exactly one confirmation on the second message. The first fails the filter and the third arrives after the limit. If a visitor needs feedback on every invalid answer, offer a [single-choice menu](/bots/single-select/) so the allowed days are visible up front.
