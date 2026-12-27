---
title: Add a button to a message
slug: buttons
description: Send a meetup card and reveal the location when someone taps the button.
date: 2026-12-28
order: 9
tags: [JavaScript, Node.js, SDK]
---

The /trip command creates a card. A second message shows the meeting point once someone taps the button.

## Listen for both events

Stop the previous process and save this as `trip.mjs`. Subscribe to `Commands` for the command and `Interactions` for the tap.

```js
import { Client, intents } from "velity"

const bot = new Client({ intents: [intents.Commands, intents.Interactions] })
bot.once("ready", () => bot.setCommands([
  { name: "trip", description: "Plan a trip" }
]))
bot.on("command", ctx => {
  if (ctx.name !== "trip") return
  return ctx.reply("Kadıköy", {
    components: [{ type: "button", custom_id: "meet", label: "📍" }]
  })
})
bot.on("interaction", ctx => {
  if (ctx.type === "button" && ctx.custom_id === "meet") {
    return ctx.reply("📍 Kadıköy İskelesi")
  }
})
process.once("SIGINT", () => bot.stop())
await bot.login(process.env.VELITY_BOT_TOKEN)
```

## Check the button

Run `node trip.mjs`, send `/trip` and tap the pin. The reply should include **Kadıköy İskelesi**. You can change the label while keeping the identifier `meet`.

Each tap creates a new interaction. If you add a booking action, test that tapping twice doesn't create two bookings.
