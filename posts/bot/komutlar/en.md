---
title: Add a second command
slug: commands
description: Keep /ping available while adding /help and handling both with a single listener.
date: 2026-12-28
order: 7
tags: [JavaScript, Node.js, SDK]
---

Let someone type `/help` to see available commands. Stop the previous bot with Ctrl+C before starting the new script.

## Register both commands together

`setCommands` replaces the previous list. Sending only the new command removes `/ping` from the menu. Save this as `commands.mjs` in the same directory as the first example.

```js
import { Client, intents } from "velity"

const bot = new Client({ intents: [intents.Commands] })
const answers = {
  ping: "pong",
  help: "/ping · /help"
}

bot.on("command", ctx => {
  if (Object.hasOwn(answers, ctx.name)) return ctx.reply(answers[ctx.name])
})
bot.once("ready", () => bot.setCommands([
  { name: "ping", description: "Check availability" },
  { name: "help", description: "List commands" }
]))
process.once("SIGINT", () => bot.stop())
await bot.login(process.env.VELITY_BOT_TOKEN)
```

## Test both replies

Run `node commands.mjs` and type `/` in chat. Both commands should appear. Send `/help` to see the list and `/ping` to get `pong`.

Leave the leading slash out of the command name. To change a menu description, edit its `description` value and restart the bot.
