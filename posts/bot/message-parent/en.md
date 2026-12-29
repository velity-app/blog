---
title: "Find the original message behind a bot command"
description: "Use replyToMessageId and fetchReference to check what /parent replies to. Distinguish a command sent on its own from an inaccessible original message."
date: 2026-12-28
updated: 2026-12-29
order: 1345
related:
  - bot/newer-page
  - mesajlasma/reply
  - bot/cache-hit
  - bot/recent-messages
tags:
  - Node.js
  - JavaScript
  - SDK
---

Someone replies “Is this still current?” beneath a schedule. The last message in the conversation might be a photo or an unrelated question. Follow the explicit reply reference to identify the schedule.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`message-parent.mjs`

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
      name: 'parent',
      description: 'Resolve a visible reply parent',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'parent') return
  if (!ctx.message.replyToMessageId) return ctx.reply('No quote')
  await ctx.message.fetchReference()
  return ctx.reply('Parent available')
})

await bot.login(token)
```

## Try it

```sh
node message-parent.mjs
```

Send `/parent` alone and as a reply. A missing reference and a denied request differ. Let the latter follow your error policy. Avoid copying an old message into a new audience.

## Trace a reply chain one step at a time

Post A with a schedule. Reply B to A with a correction. Now send `/parent` as a reply to B. The command points to B, even though the discussion began with A. Fetching the reference once resolves only the immediate parent.

Try `/parent` as an ordinary message. The guard returns `No quote` without a network request. With a target ID, `fetchReference()` uses the current channel to retrieve that exact ID.

## Treat an unavailable target as a failed lookup

If the fetch yields no matching row, the SDK throws `Message unavailable`. A permission failure can also reject the request. Neither proves the author deleted anything. Avoid reporting either as “no quote”. If you only need activity since the correction, [use its ID as a cursor](/bots/newer-page/) without displaying the text.
