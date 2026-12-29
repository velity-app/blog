---
title: "Why is bot.uptime shorter than the Node.js process age?"
description: "Build an /uptime command and compare the client’s ready time with process startup. A reconnect can explain a reading of just a few seconds."
date: 2026-12-28
updated: 2026-12-29
order: 1415
related:
  - bot/typing-indicator
  - bot/edit-status
tags:
  - Node.js
  - JavaScript
  - SDK
---

A host says the bot process has run since breakfast, but `/uptime` reports only 18 seconds. Both observations can be accurate. The client measures elapsed time from its current ready timestamp, which can change after a connection loss.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Read the bot’s uptime in a command {#implementation}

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

## Compare two samples a few seconds apart {#try-it}

```sh
node uptime.mjs
```

Run `/uptime` twice a few seconds apart. Compare the difference with elapsed seconds. The value comes from this running client in milliseconds. Restart the process to obtain a fresh baseline.

## Check the arithmetic

For a reading of 5,900 milliseconds, division by 1,000 gives 5.9 and `Math.floor` displays `5 s`. A second sample at 12,100 milliseconds shows `12 s`. The displayed difference is seven seconds while the actual gap is 6.2 seconds. Preserve the original milliseconds if you need to compare short intervals.

At 999 milliseconds a ready bot can legitimately show `0 s`. The separate `isReady()` check prevents confusing that result with an absent timestamp.

## Investigate a drop

Compare the two commands with [disconnect and reconnect events](/bots/connection-log/). Record `bot.readyAt` alongside the process start time in a local diagnostic log. A new ready time with the same process start points to a new connection window. A successful reply alone cannot measure the availability of the whole service.

## Compare the two clocks in one sample

Add this diagnostic inside the command handler after checking the name. Keep process details in your terminal.

```js
console.log({
  processSeconds: Math.floor(process.uptime()),
  readySeconds: bot.isReady() ? Math.floor(bot.uptime / 1000) : null,
})
```

Imagine seeing `processSeconds: 7200` and `readySeconds: 18`. The process has run for two hours while this ready period spans eighteen seconds. A minute later, look for roughly 7260 and 78. If both readings fall to single digits, check for a process restart. If only the second falls, investigate the connection. Neither sample tells you how many events were handled in between.
