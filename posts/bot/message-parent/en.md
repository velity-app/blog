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

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list. Use a direct test chat or a group where the bot has [full read access](/groups/bot-permissions/).

## Fetch the message quoted by a command {#implementation}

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
  const command = await ctx.message.fetch()
  if (!command.replyToMessageId) return ctx.reply('No quote')
  await command.fetchReference()
  return ctx.reply('Parent available')
})

await bot.login(token)
```

## Run /parent with and without a quote {#try-it}

```sh
node message-parent.mjs
```

Send `/parent` alone and as a reply. A missing reference and a denied request differ. Let the latter follow your error policy. Avoid copying an old message into a new audience.

## Trace a reply chain one step at a time

Post A with a schedule. Reply B to A with a correction. Now send `/parent` as a reply to B. The command points to B, even though the discussion began with A. Fetching the reference once resolves only the immediate parent.

Try `/parent` as an ordinary message. The command event can lack reply metadata. The first [history request](https://github.com/velity-app/velity-bot-node#collectors-and-history) loads the command itself. If it has no reference, the guard returns `No quote` without requesting a parent. If the bot cannot read history, resolve that access problem first. With a target ID, `fetchReference()` uses the current channel to retrieve that exact ID.

## Treat an unavailable target as a failed lookup

If the fetch yields no matching row, the SDK throws `Message unavailable`. A permission failure can also reject the request. Neither proves the author deleted anything. Avoid reporting either as “no quote”. If you only need activity since the correction, [use its ID as a cursor](/bots/newer-page/) without displaying the text.

## Check whether a correction also quotes a message

If you only need to tell a direct question from a follow-up, follow just one link from the loaded command. Replace the final fetch and reply in the handler, keeping the initial guard.

```js
const parent = await command.fetchReference()
return ctx.reply(parent?.replyToMessageId
  ? 'The quoted message is itself a reply'
  : 'No earlier reply reference on the quoted message')
```

Try the command once on A and once on B. For an unquoted A expect the second response. For B expect the first. This checks for a reference on B without fetching A. It makes no claim about whether A is still visible or which version of the schedule the organizer endorses. For an official current notice, [check the pin](/bots/pins/).
