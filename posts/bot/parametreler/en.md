---
title: Validate command arguments
slug: arguments
description: Read a phrase with /echo and handle missing input.
date: 2026-12-28
order: 8
tags: [JavaScript, Node.js, SDK]
---

For `/echo hello world`, both words should appear in the reply. A final `STRING` option takes the remaining words together.

## Define a text option

Stop the previous process. Save this standalone example as `echo.mjs` in the same directory. The test bot's menu will now contain only `/echo`.

```js
import { Client, intents } from "velity"

const bot = new Client({ intents: [intents.Commands] })
bot.once("ready", () => bot.setCommands([{
  name: "echo", description: "Repeat a phrase",
  options: [{ name: "text", type: "STRING", required: true, description: "Phrase" }]
}]))
bot.on("command", ctx => {
  if (ctx.name !== "echo") return
  const text = ctx.options.getString("text")
  if (!ctx.options.valid || !text?.trim()) return ctx.reply("/echo hello")
  return ctx.reply(text)
})
process.once("SIGINT", () => bot.stop())
await bot.login(process.env.VELITY_BOT_TOKEN)
```

## Try an empty value

Run `node echo.mjs`. Send `/echo hello world` and look for `hello world` in the reply. If a request arrives without text, the bot shows a usage example.

Keep the option definition and the argument to `getString` in sync. A mismatched name returns `undefined`.
