---
title: Inspect commands without a receiver
description: Compare the deployed menu with your intended command names.
date: 2026-12-28
order: 1115
related:
  - bot/komutlar
  - bot/connection-log
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Implementation

`command-list.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const commands = await bot.fetchCommands()
console.log([...commands.keys()].sort())
console.log('Count', commands.size)
```

## Try it

```sh
node command-list.mjs
```

Run against your test bot after the help example. Expect help and ping in sorted order. Receive mode is off, so authentication occurs on the first request. Reading this list leaves existing definitions intact.
