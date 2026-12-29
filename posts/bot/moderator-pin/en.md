---
title: "Limit a bot’s pin command to one organizer"
description: "Check the caller’s ID before pinning a group message for one day. Verify the bot’s moderation permission separately if the request fails."
date: 2026-12-28
updated: 2026-12-29
order: 1405
related:
  - groups/bot-permissions
  - bot/grup-etiketleri
  - bot/pins
  - bot/recent-messages
tags:
  - Node.js
  - JavaScript
  - SDK
---

An event organizer wants a one-day marker in a test group. The bot may have permission to pin, but that alone does not decide which participant should be allowed to invoke it. Put the caller check before the moderation request.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Check the organizer ID before pinning {#implementation}

`moderator-pin.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'mark',
      description: 'Restrict a bot pin to one organizer',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'mark') return
  if (!ctx.channel.isGroup || ctx.user.id !== process.env.ORGANIZER_ID)
    return
  await bot.moderate(ctx.event, 'pin', 1)
})

await bot.login(token)
```

## Verify the organizer and group permissions {#try-it}

```sh
node moderator-pin.mjs
```

Set ORGANIZER_ID to the approved user ID. Grant pin permission in a test group and run `/mark`. Check that an unrelated member cannot trigger it. Allowed durations are 1, 7 or 30 days. Missing permission can return 403.

## Test three callers and contexts

1. Send `/mark` in a direct chat as the organizer. The group check returns immediately.
2. Have another group member send `/mark`. The user ID differs, so the handler stays silent.
3. Send it from the configured account in a group with the pin grant. Inspect the pinned item. It should be the command itself.

Even as a reply to a schedule, `ctx.event` refers to the command. To pin the schedule directly, [select the original message](/messaging/pin-message/) in the app.

## Separate refusal from a missing grant

An unset `ORGANIZER_ID` causes the local comparison to fail. A 403 comes after a request reaches the service. Review [bot permissions](/groups/bot-permissions/) before retrying. The example allows the organizer in any eligible group. Check `ctx.channel.id` too for a single-room deployment.

## Limit the organizer to a rehearsal group

The same organizer manages rehearsal and production. An accidental `/mark` in production could replace the live pin. Configure `REHEARSAL_ID` with the test channel ID and replace the caller guard with these lines before `moderate`.

```js
const { ORGANIZER_ID, REHEARSAL_ID } = process.env
if (!ORGANIZER_ID || !REHEARSAL_ID) return
if (!ctx.channel.isGroup || ctx.channel.id !== REHEARSAL_ID) return
if (ctx.user.id !== ORGANIZER_ID) return
```

Leave the test ID unset for the first run. Even the organizer should get no pin. Set it and retry only in rehearsal. Verify the [current pin](/bots/pins/) there. Use a local mock to check that an unrelated channel never reaches `moderate`. There is no need to disturb a live announcement.
