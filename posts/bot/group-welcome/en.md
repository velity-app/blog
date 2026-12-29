---
title: "Introduce a Velity bot when it joins a group"
description: "Use groupAdded to greet the group when the bot arrives. Invite another member to check that the bot stays quiet as people join."
date: 2026-12-28
updated: 2026-12-29
order: 1185
related:
  - bot/welcome
  - bot/group-exit
  - bot/grup-etiketleri
  - groups/add-bot
tags:
  - Node.js
  - JavaScript
  - SDK
---

Imagine adding an assistant to three workshop groups. Each group needs a short introduction when the bot arrives. New attendees joining those groups later should not interrupt the conversation with another announcement.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Greet the group when the bot joins {#implementation}

`group-welcome.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Groups] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('groupAdded', (c) =>
  c.send(
    'Workshop assistant joined. Ask the organizer about the schedule.',
  ),
)
await bot.login(token)
```

## Compare adding the bot with adding a member {#try-it}

```sh
node group-welcome.mjs
```

Ask an admin to add the bot to a test group. Adding another human should not trigger this greeting. Register just one join alias for the side effect.

## Choose the event that carries the right information

`groupAdded` supplies the context used by `c.send`. The same addition also emits `group_added` and `group_join` with a channel object. Registering a separate greeting under each name can produce three announcements for one invitation. Choose the context handler for this reply. Use the channel form for [membership tracking](/bots/group-exit/).

Start with an empty test group. Add the bot, then a teammate, then add the bot to a second group. Look for one introduction per group. A process-wide `once` would miss the second group.

## The bot joined but nobody saw a message

Check whether the join handler ran before changing [group permissions](/groups/bot-permissions/). If it ran, inspect the send failure. Reading ordinary group conversation is unnecessary for this greeting. Keep the introduction accurate by mentioning only actions the installed bot actually supports.

## Trace a removal and a second invitation

A coordinator accidentally removes the bot during setup and adds it back. Two introductions in the same group may now be correct. To see why, count the transitions during a short trial.

- One addition followed by three welcomes suggests that several aliases send the same announcement.
- Addition, removal and another addition should produce two welcomes with the current listener.
- Removing the bot and inviting a person instead should produce no second welcome.

If the organizer wants one introduction per workshop, keep a record for the workshop and group together. Reusing that room next month should still allow a fresh introduction. [A delivery retry](/bots/retry-key/) is a separate case from a new invitation.
