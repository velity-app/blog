---
title: "How to tell if a Velity bot has reconnected"
description: "Trace disconnect, reconnect and error events. After “Attempt 1”, send a test message to check whether the bot is receiving updates again."
date: 2026-12-28
updated: 2026-12-29
order: 1425
related:
  - bot/command-list
  - bot/komutlar
  - bot/retry-key
  - bot/listeners
tags:
  - Node.js
  - JavaScript
  - SDK
---

A receiver prints `Attempt 1` and then goes quiet. That line records the decision to retry. It leaves open whether the bot has resumed receiving messages. Use a separate observation to confirm recovery.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Log the receiver’s connection events {#implementation}

`connection-log.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () => console.log('Ready', bot.readyAt))
bot.on('disconnect', () => console.log('Disconnected'))
bot.on('reconnect', (n) => console.log('Attempt', n))
bot.on('error', (e) => console.error(e.name))
try {
  await bot.login(token)
} catch {
  process.exitCode = 1
}
```

## Observe a brief network interruption {#try-it}

```sh
node connection-log.mjs
```

Use a development connection. Compare ready with reconnect attempts during a temporary outage. Let the SDK retry transient failures. A rejected login needs investigation before restarting.

## Read a short outage trace

After `Ready`, a transient failure on an established connection can yield `Disconnected` followed by `Attempt 1` and `Attempt 2`. The SDK varies the delay between attempts. Repeated lines do not imply separate process launches. An initial failure can occur before the first ready state, so there may be no disconnect line.

This example registers `ready` with `once`. Waiting for another copy of the initial timestamp is a poor recovery test. Check `bot.isReady()` and use a temporary [message listener](/bots/listeners/) to confirm a fresh test delivery.

## When the process exits

The outer catch sets exit code 1 on rejection. Capture that status and the error name, then check configuration before starting another receiver. Avoid logging the full request, token or message body. Two receivers can obscure the original symptom.

## Measure time to the first fresh message

Set `TEST_CHAT_ID` to the ID of a dedicated test conversation. Place this probe before login alongside the existing listeners. After restoring connectivity, send the exact text `connection check` in that chat. Avoid sending the phrase before reconnecting, since a queued message could confuse the result.

```js
let offlineAt
bot.on('disconnect', () => { offlineAt ??= performance.now() })
bot.on('message', m => {
  if (m.channel.id !== process.env.TEST_CHAT_ID) return
  if (offlineAt === undefined || m.content !== 'connection check') return
  console.log('Elapsed ms', Math.round(performance.now() - offlineAt))
  offlineAt = undefined
})
```

A result of `8400` means 8.4 seconds elapsed between the observed disconnect and delivery of the test phrase. That includes your own delay before typing. It is an upper estimate for this trial, unsuitable as a measurement of network latency. Remove the probe after testing.
