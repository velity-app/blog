---
title: Your first Velity bot with Node.js
slug: first-bot
description: Create a test bot and run a script that answers the /ping command.
date: 2026-12-28
order: 4
tags: [developer, JavaScript, SDK, command]
---

Run a bot on your computer that sends `pong` to the same chat when you type `/ping`. You need Node.js 22.14 or later and a Velity account with Bot API access.

## Create a test bot

In Velity, open **Settings → Bot** and create a bot. Store its token securely and expose it to the process as `VELITY_BOT_TOKEN`. Keep it out of your code and Git repository.

> Use a dedicated test bot. Calling `setCommands` replaces the bot's command list.

## Install the package

Open a terminal and create a directory for the project.

```sh
mkdir velity-ping
cd velity-ping
npm init -y
npm install velity
```

## Register the command

Save this as `ping.mjs` in the same directory. The script registers a listener first and sends the command list to Velity when the bot is ready.

```js
import { Client, intents } from "velity"

const token = process.env.VELITY_BOT_TOKEN
if (!token) throw new Error("Missing VELITY_BOT_TOKEN")

const bot = new Client({ intents: [intents.Commands] })
bot.on("command", ctx => {
  if (ctx.name === "ping") return ctx.send("pong")
})
bot.once("ready", () => bot.setCommands([
  { name: "ping", description: "Check availability" }
]))
process.once("SIGINT", () => bot.stop())
await bot.login(token)
```

## Check the reply

Run `node ping.mjs`. Start a conversation from the bot's profile and type `/` to see the command list. Select **ping** and send it. Look for `pong` in the chat.

If there's no reply, check that the process is still running and no other receiver is using the same token. Press Ctrl+C to stop it.

See the [SDK examples](https://github.com/velity-app/velity-bot-node/tree/main/examples) for more ideas.
