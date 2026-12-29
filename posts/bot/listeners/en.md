---
title: "Remove a temporary Node.js bot listener with off"
description: "Confirm a message arrived without logging its contents. Use the same function reference for on() and off(), then check the listener count."
date: 2026-12-28
updated: 2026-12-29
order: 1435
related:
  - bot/keyword
  - bot/grup-etiketleri
  - bot/connection-log
  - bot/retry-key
tags:
  - Node.js
  - JavaScript
  - SDK
---

While diagnosing a receiver, you want proof that a message arrived without recording the conversation. A temporary listener can print one line and then remove itself, leaving the normal handlers in place.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Remove a listener by function reference {#implementation}

`listeners.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const probe = () => {
  console.log('Observed')
  bot.off('message', probe)
}
bot.on('message', probe)
console.log(bot.listenerCount('message'))
await bot.login(token)
```

## Verify that only the first message is logged {#try-it}

```sh
node listeners.mjs
```

Send two messages. The temporary log should appear once. Passing a new arrow function to off would leave the original in place. Use once for an unconditional single event.

## Count registrations, then deliveries

In this standalone program, expect `1` before login. Add `console.log(bot.listenerCount('message'))` immediately after `off`. The first incoming message should print `Observed` and `0`. The second should add nothing. In a larger application compare with the count before installing the probe, since other listeners may remain.

Register `probe` twice with the same function reference. The SDK stores listeners in a set. Two fresh wrapper functions, by contrast, create two distinct registrations.

## Remove a conditional probe at the right time

To observe only a test channel, return early for other channel IDs before calling `off`. A plain `once` would consume the first unrelated message. When investigating [connection recovery](/bots/connection-log/), install the probe before sending the test message and remove it during shutdown if no message arrives.

## Remove a probe even when the test message never comes

Replace the probe above with this version and set `TEST_CHAT_ID` to a dedicated chat. The same cleanup function handles a match and a thirty-second timeout.

```js
const cleanup = () => {
  clearTimeout(timer)
  bot.off('message', probe)
}
const probe = m => {
  if (m.channel.id !== process.env.TEST_CHAT_ID) return
  cleanup()
  console.log('Observed')
}
const timer = setTimeout(cleanup, 30_000)
bot.on('message', probe)
```

First send only in another chat. Expect no `Observed` line. The startup listener count can still appear. After thirty seconds a message in the test chat should also be quiet. Restart and send there promptly to see one `Observed` line. This listener measures delivery within the time limit. It does not stop the receiver.
