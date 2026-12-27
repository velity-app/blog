---
title: Respond to mentions in groups
slug: group-mentions
description: Suggest a command when someone mentions the bot and check its reply in the same group.
date: 2026-12-28
order: 10
tags: [JavaScript, Node.js, SDK]
---

A group owner or administrator can add your test bot. When someone mentions the bot, suggest a command they can run.

## Listen for mentions

Stop the running example. Save this as `mentions.mjs`. Register the listeners before logging in.

```js
import { Client, intents } from "velity"

const bot = new Client({ intents: [intents.Commands, intents.Mentions] })
bot.once("ready", () => bot.setCommands([
  { name: "ping", description: "Check availability" }
]))
bot.on("mention", message => message.reply("/ping"))
bot.on("command", ctx => {
  if (ctx.name === "ping") return ctx.reply("pong")
})
process.once("SIGINT", () => bot.stop())
await bot.login(process.env.VELITY_BOT_TOKEN)
```

## Try it in a group

Run `node mentions.mjs` and mention the bot by its username in the group. Send the suggested `/ping` command and check for `pong`. If several bots offer the same command, select yours.

Subscribing to mentions does not grant access to all group messages. A group interaction alone also doesn't grant permission to send a direct message.
