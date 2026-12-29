---
title: "Build your first Velity bot with Node.js"
description: "Run a bot locally, register /ping and send the command in a private chat. Three sample replies show exactly what the timer measures."
date: 2026-12-28
updated: 2026-12-29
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

A useful first test separates three questions. Can Node load the SDK? Can the bot register a command? Can it send a reply in this conversation? Keep a direct chat and a terminal open side by side. You can run the receiver locally because it requests updates over an outbound connection. You don’t need a public webhook for this example.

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

## Read three consecutive measurements

1. At 14:00, the first `/ping` returns `pong`. Assume the send promise takes 82 ms to settle. The handler stores 82 only after the reply has left.
2. Wait ten seconds and send the command again. Expect `pong · 82 ms`. Your ten-second pause falls outside the timed section. If this send takes 96 ms, the third reply shows 96.
3. Restart the script. The next reply is plain again because `last` lives in this process.

This clock covers the call to `ctx.reply`, including time spent waiting for the API. It misses the trip from the phone to the handler and the time for the phone to display the response. All chats using this process share the sample. To compare chats, track measurements by chat ID with an expiry.

## Find the first step that failed

Run `node -v` and `npm ls velity` in the script directory. Check the launch environment with `node -p "Boolean(process.env.VELITY_BOT_TOKEN)"`. A result of `true` confirms presence only. For a rejected key, check which bot issued it before [rotating it](/bots/rotate-key/).

If the process stays open, [inspect the registered commands](/bots/command-list/). If `ping` exists, start a conversation with that exact bot and watch for a handler failure. Keep the return or `await` on the reply so a failed send reaches the receiver.

## Can the bot start before you have a key?

Run these commands in the folder containing `first-bot.mjs` before starting the receiver.

```sh
node --check first-bot.mjs
node --input-type=module -e "import {Client, Intents} from 'velity'; console.log(typeof Client, Intents.Commands)"
```

The first command checks syntax without running imports. A quiet exit followed by `ERR_MODULE_NOT_FOUND` on the second command means Node parsed your file but could not resolve the SDK here. Run `npm ls velity` in this directory, even if you installed it successfully in another project.

With the [Velity Node SDK](https://github.com/velity-app/velity-bot-node#login-and-subscriptions), expect `function 2`. The 2 identifies the commands subscription. Neither check sends anything. To exercise a real command handler before connecting, [simulate a conversation locally](/bots/test-commands/).
