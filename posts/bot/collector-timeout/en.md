---
title: "Did the message collector finish or time out?"
description: "Ask for two stops in 15 seconds. Check the collector’s end reason before treating a single message as a complete route."
date: 2026-12-28
updated: 2026-12-29
order: 1385
related:
  - bot/one-answer
  - bot/keyword
tags:
  - Node.js
  - JavaScript
  - SDK
---

A walking group requests two separate messages, a starting point and a destination. One response before the deadline is useful, but calculating a route from it would leave one endpoint unknown. Read both the reason and the number of answers.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Track the collector’s end reason {#implementation}

`collector-timeout.mjs`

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
      name: 'sample',
      description: 'Inspect why a collector ended',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'sample') return
  if (ctx.channel.isGroup) return
  const run = ctx.channel.createMessageCollector({
    max: 2,
    time: 15000,
    filter: (m) => m.author?.id === ctx.user.id,
  })
  void run.done.then((items) => console.log(run.reason, items.length))
  await ctx.send('Send two messages within 15 seconds')
})

await bot.login(token)
```

## Compare silence with a reply in time {#try-it}

```sh
node collector-timeout.mjs
```

Send `/sample` in a direct chat. First wait 15 seconds without answering. Next time send two messages. Compare time and limit in the console. Restarting the process loses in-memory collectors.

## Compare three runs in the console

- Send nothing for 15 seconds. Expect `time 0`.
- Send `Pier` and wait. Expect `time 1`. The first message remains in the resolved list.
- Send `Pier` and `Park` promptly as separate messages. Expect `limit 2` without waiting out the clock.

One message containing two lines still counts as one message. The collector starts before `ctx.send`, so time spent delivering the prompt reduces the remaining response window.

## Resume with the missing field

For `time 1`, tell the person which stop is missing and [collect one more answer](/bots/one-answer/). Verify that both stops differ. If people often paste the full route in one step, a [two-field form](/bots/two-fields/) makes the boundary explicit and removes the timing dependency.

## Give the walker the whole fifteen seconds

Suppose the prompt takes four seconds to send. The first stop arrives at second six. The destination arrives twelve seconds after the send completes, at second sixteen. The log may say `time 1` even though the walker was quick.

Move `await ctx.send(...)` above `const run` and remove the original send below it. Keep the default sequential receiver and return after attaching `run.done.then(...)`. Now the timer starts after the send promise resolves. This still measures from the API response, not from the moment someone reads their phone. For a fair comparison, wait for each collector to finish before starting another trial.
