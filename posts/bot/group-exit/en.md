---
title: "What should a bot clear when it leaves a group?"
description: "Track invitations and removals by group ID. Remove the bot from one of two groups and check which records and scheduled jobs should remain."
date: 2026-12-28
updated: 2026-12-29
order: 1195
related:
  - bot/welcome
  - bot/group-welcome
tags:
  - Node.js
  - JavaScript
  - SDK
---

A dashboard counts the groups that invited a bot during a workshop. An organizer removes it from one room. Simply counting invitations will keep showing a room the bot has already left.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Clear local state when the bot leaves {#implementation}

`group-exit.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Groups] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const seen = new Set()
bot.on('group_added', (c) => {
  seen.add(c.id)
  console.log(seen.size)
})
bot.on('group_removed', (c) => {
  seen.delete(c.id)
  console.log(seen.size)
})
await bot.login(token)
```

## Follow the group count back to zero {#try-it}

```sh
node group-exit.mjs
```

Add and remove the bot in a test group. The count should return to zero. This set tracks joins observed since startup, so never use it to authorize access.

## Predict the count in two rooms

After a fresh start, join A and B. The console shows 1 then 2. Inserting B’s ID again keeps the size at 2. Removing A leaves 1. A second deletion of A leaves the same count because `Set.delete` ignores absent keys.

Restart while B is still active. The set starts empty. When B is removed, the log can show 0 even if other groups installed the bot before this process started. Label the metric “observed since startup”.

## Clean up the right room

The SDK clears the group’s message manager and evicts the channel before emitting `group_removed`. Your own timers and scheduled announcements still need cleanup. Index them by `c.id` so removing A cannot stop B’s jobs. Test this independently of the [join announcement](/bots/group-welcome/).

## Cancel a pending timer without sending a farewell

Suppose the dashboard schedules one refresh per group. Keep each handle returned by `setTimeout` in `timers` under that group’s ID. Define the map before registering listeners and call `cancelRefresh(c.id)` inside the removal listener.

```js
const timers = new Map()
function cancelRefresh(id) {
  const timer = timers.get(id)
  if (timer === undefined) return
  clearTimeout(timer)
  timers.delete(id)
}
```

Schedule a refresh for both A and B with a short delay. Remove A twice before the delay ends. Only B should refresh. Clearing a timer prevents a pending callback from starting. If it already started, check membership again before acting on the result.
