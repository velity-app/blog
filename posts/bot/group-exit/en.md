---
title: Clear group state on removal
description: "Track Velity bot additions and removals with a Set of channel IDs. Understand why a restart changes the count and where to clean up group state."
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

## Implementation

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

## Try it

```sh
node group-exit.mjs
```

Add and remove the bot in a test group. The count should return to zero. This set tracks joins observed since startup, so never use it to authorize access.

## Predict the count in two rooms

After a fresh start, join A and B. The console shows 1 then 2. Inserting B’s ID again keeps the size at 2. Removing A leaves 1. A second deletion of A leaves the same count because `Set.delete` ignores absent keys.

Restart while B is still active. The set starts empty. When B is removed, the log can show 0 even if other groups installed the bot before this process started. Label the metric “observed since startup”.

## Clean up the right room

The SDK clears the group’s message manager and evicts the channel before emitting `group_removed`. Your own timers and scheduled announcements still need cleanup. Index them by `c.id` so removing A cannot stop B’s jobs. Test this independently of the [join announcement](/bots/group-welcome/).
