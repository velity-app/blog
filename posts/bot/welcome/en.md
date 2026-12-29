---
title: "Send a welcome message when a bot chat starts"
description: "Use chatStarted to introduce a Velity bot once the conversation begins. Check for a missing event separately from a greeting that failed to send."
date: 2026-12-28
updated: 2026-12-29
order: 1175
related:
  - bot/group-welcome
  - bot/group-exit
  - bot/bot-contact
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

A workshop assistant should explain where to request access when someone first opens a conversation. Repeating that introduction after every question makes a short exchange hard to follow. Listen for the start of the conversation itself.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Handle the first chat event {#implementation}

`welcome.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Chats] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('chatStarted', (c) =>
  c.send('Welcome to the workshop. Ask the organizer for access.'),
)
await bot.login(token)
```

## Check whether ordinary messages repeat the greeting {#try-it}

```sh
node welcome.mjs
```

Start a new test conversation, then send two normal messages. The greeting belongs to chatStarted. If the chat was already active, a routine message may produce no new start event.

## Try a new visitor and a returning visitor

Use a test account with an existing conversation as A. Send a normal message from A after the bot signs in. Then have account B [start a conversation with the bot](/bots/bot-contact/) for the first time. Look for the workshop line in B’s chat. Send “Thanks” from B. No second greeting should follow from that message.

Avoid using `once` for this listener. It would remove the handler after the first start observed by the running process, leaving the next visitor without an introduction.

## When the first message never appears

Confirm that the receiver was connected before the test and subscribed to `Intents.Chats`. Separate “the handler ran” from “the send succeeded” with a temporary counter at entry. Return the send promise so delivery failures reach the SDK. A group invitation follows the [groupAdded path](/bots/group-welcome/).

## Tell a missing event from a failed welcome

Replace the original listener with this one during the trial. Keep the counters local to the process. They measure attempts and completed sends without recording anyone’s messages.

```js
let started = 0, sent = 0
bot.on('chatStarted', async c => {
  started++
  try {
    await c.send('Welcome. Ask the organizer for access.')
    sent++
  } finally {
    console.log({ started, sent })
  }
})
```

Two new conversations should leave both totals at two if each starts once and both sends succeed. If you see `started: 2` and `sent: 1`, one send has yet to finish or has failed. Check pending sends and errors before changing the subscription. If the counters stay equal but the same person gets two greetings, check for [multiple listeners](/bots/listeners/). These counts cannot identify unique visitors.
