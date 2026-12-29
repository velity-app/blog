---
title: "Stop a bot’s typing indicator even if a reply fails"
description: "Show typing while a timetable loads. Put stopTyping in a finally block and check what happens when two requests overlap in one chat."
date: 2026-12-28
updated: 2026-12-29
order: 1255
related:
  - bot/edit-status
  - bot/uptime
tags:
  - Node.js
  - JavaScript
  - SDK
---

A timetable preview takes a second to prepare. Without feedback a passenger may ask twice. The indicator buys a little time, but the bot also needs a way to clear it when there is no answer to send.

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

## Trace the two exit paths

On success, `typing()` completes first. The simulated lookup runs for 1,000 milliseconds, then `ctx.send` posts `Preview ready`. The send is awaited inside the try block so a rejected promise reaches the catch handler. Returning an unawaited promise here would let that rejection escape the local cleanup.

To exercise failure safely, use a local mock for the channel and replace the delay with `throw Error('lookup unavailable')`. Expect one start, one stop and no send. Restore the delay before connecting.

## When work takes longer

Typing belongs to the channel. Overlapping jobs can clear one another’s indicator. Track outstanding work per channel if requests overlap. For a longer operation where the reader needs a persistent progress message, [edit one status reply](/bots/edit-status/) as stages finish.
