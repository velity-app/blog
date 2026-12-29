---
title: "Check a running bot’s commands with fetchCommands"
description: "Take a list of registered commands before and after a release. Compare names as well as counts to spot a missing shortcut without starting a second receiver."
date: 2026-12-28
updated: 2026-12-29
order: 1115
related:
  - bot/komutlar
  - bot/connection-log
tags:
  - Node.js
  - JavaScript
  - SDK
---

A new version answers `/help` but a long-standing shortcut has disappeared. Before changing the event listener, check what the bot actually registered. You can take this inventory while the main process handles requests.

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Read live commands with fetchCommands {#implementation}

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

## Check the order of help and ping {#try-it}

```sh
node command-list.mjs
```

Run against your test bot after the help example. Expect help and ping in sorted order. Receive mode is off, so authentication occurs on the first request. Reading this list leaves existing definitions intact.

## Compare names as well as totals

Suppose the first run prints `['help', 'ping']` and `Count 2`. A release adds `venue` but the second run returns `['help', 'venue']`. A count check would pass. The missing name points you toward the list supplied to `setCommands`. That call replaces the complete collection.

Put all three definitions in the same [registration step](/bots/commands/). Restart the receiver and wait for registration to finish before running the inventory again. Expect `help`, `ping` and `venue` in that order.

## A registered command stays silent

Send a new command and check that the running receiver subscribes to commands and matches the exact name. A successful inventory confirms read access only. If fetching throws, keep that failure separate from a successful empty list. Avoid overwriting definitions in response to a temporary read failure.

## Make a missing command fail a release check

Append this to `command-list.mjs` for the release that should include `venue`. Keep the expected list in the release you are testing. Reading it from the same server as the actual list would always give you a match.

```js
const expected = new Set(['help', 'ping', 'venue'])
const missing = [...expected].filter(name => !commands.has(name))
const unexpected = [...commands.keys()].filter(name => !expected.has(name))
console.log({ missing, unexpected })
if (missing.length || unexpected.length) process.exitCode = 1
```

A server with `help`, `ping` and `room` reports missing `venue` and unexpected `room`, then exits with status 1. Check if that rename was intended before making any changes. Descriptions and option types need a separate check because this comparison reads keys only.
