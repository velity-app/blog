---
title: Build a working ping bot
description: Install the Node.js SDK and measure reply time in a test chat.
date: 2026-12-28
order: 4
related:
  - groups/add-bot
  - groups/bot-permissions
  - bot/komutlar
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

## Create a test bot

With Bot API access enabled, create a test identity under **Settings → Bot**. Save the one-time key securely. Set it as `VELITY_BOT_TOKEN` for the process. Keep it out of code and chat.

## Install the package

Use an empty directory and Node.js 22.14 or later.

```sh
npm init -y
npm install velity
```

## Register the command

`first-bot.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    { name: 'ping', description: 'Build a working ping bot', options: [] },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ping') return
  const start = Date.now()
  await ctx.reply(last === undefined ? 'pong' : 'pong · ' + last + ' ms')
  last = Date.now() - start
})
/** @type {number | undefined} */
let last
await bot.login(token)
```

## Check the reply

```sh
node first-bot.mjs
```

Start the bot in a direct conversation. Send `/ping` twice. Each invocation should produce one pong with the elapsed time of the **previous** send. The first reply has no sample. A missing command? Verify gateway access and that only one receiver is running. Stop with Ctrl+C.
