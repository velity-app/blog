---
title: "Handle button clicks on a Velity bot message"
description: "Give /agenda separate buttons for time and location. Route each tap by custom_id so changing the label leaves the right reply attached."
date: 2026-12-28
updated: 2026-12-29
order: 1035
related:
  - bot/parametreler
  - bot/komutlar
  - bot/single-select
  - bot/multi-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

Workshop participants keep asking when to arrive and where to go. A single `/agenda` command can answer both questions on demand. Sending the card and answering a tap are separate events. The second can arrive much later, after the command handler has finished.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Listen for both events

`buttons.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Commands, Intents.Interactions],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'agenda',
      description: 'Build an agenda with two buttons',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'agenda') return
  return ctx.reply('Workshop', {
    components: [
      { type: 'button', custom_id: 'time', label: 'When?' },
      { type: 'button', custom_id: 'place', label: 'Where?' },
    ],
  })
})
bot.on('interaction', (ctx) => {
  if (ctx.type !== 'button') return
  if (ctx.custom_id === 'time') return ctx.reply('18:30')
  if (ctx.custom_id === 'place') return ctx.reply('Studio B')
})
await bot.login(token)
```

## Check the button

```sh
node buttons.mjs
```

Send `/agenda`, then try each button. Change only the first label and send a new card. The start time should still appear. Each tap is a new update, so avoid attaching an irreversible operation directly to the button.

## Translate a card without breaking old buttons

Send card A with English labels. Change `When?` to `Saat kaçta?` and `Where?` to `Nerede?`. Keep the IDs `time` and `place`. After restarting, request card B. Both time buttons should return `18:30` while the original messages remain active.

Now imagine two workshops, one on Friday and one on Saturday. Both cards use `time`, so both call the same branch. Store the schedule against the original channel and message IDs or assign distinct action IDs such as `fri_time` and `sat_time`. Define what an older card should show when the schedule changes.

## The card appears but a tap does nothing

Check `Intents.Interactions` and restart after changing subscriptions. Compare the exact ID with the handler and send a fresh card. Editing or retracting a card disables its actions. Keep each ID unique within the card and use 1–48 ASCII letters, digits, hyphens or underscores. For sign-ups, [handle a second tap](/bots/repeat-tap/) before adding an attendee.

## What should a Friday button say on Saturday?

A participant scrolls back to Friday’s card after Saturday’s session starts. Showing Saturday’s time could send them to the wrong room. Give each card its own time button and replace the old `time` branch with these cases.

```js
if (ctx.custom_id === 'fri_time') return ctx.reply('Friday has ended')
if (ctx.custom_id === 'sat_time') return ctx.reply('Saturday · 11:00')
if (ctx.custom_id === 'time') return ctx.reply('Send /agenda for the current day')
```

Use `fri_time` on Friday’s card and `sat_time` on Saturday’s. Test in reverse order. Tapping Saturday, Friday and then Saturday should produce two identical Saturday replies with a closure notice between them. The final branch handles active cards from the first version, which carry no date.
