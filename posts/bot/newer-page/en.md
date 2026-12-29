---
title: "Count messages since a quoted message with after"
description: "Reply to a handover note with /newer to count subsequent activity. See why a page of 20 results cannot tell you the full conversation total."
date: 2026-12-28
updated: 2026-12-29
order: 1295
related:
  - bot/recent-messages
  - bot/older-page
  - bot/history-iterator
  - bot/message-parent
tags:
  - Node.js
  - JavaScript
  - SDK
---

A teammate returns to a busy conversation and quotes yesterday’s handover. They want to know how much activity followed it. That includes unrelated messages in the channel, even when nobody replied directly to the handover.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list. Use a direct test chat or a group where the bot has [full read access](/groups/bot-permissions/).

## Fetch messages after the quoted ID {#implementation}

`newer-page.mjs`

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
      name: 'newer',
      description: 'Count messages after a reply target',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'newer') return
  const command = await ctx.message.fetch()
  const after = command.replyToMessageId
  if (!after) return ctx.reply('Reply to a message first')
  const page = await ctx.channel.messages.search({ after, limit: 20 })
  return ctx.reply('Newer in this page: ' + page.length)
})

await bot.login(token)
```

## Check where the newer page begins {#try-it}

```sh
node newer-page.mjs
```

Reply to an older message with `/newer`. The page begins with the earliest newer message. It may include the command. A full page indicates that more results are possible.

## Use the quote as a checkpoint

Assume A is the quoted message and B, C, D, E arrived later. With a temporary limit of 2, the first page gives B and C. Use C’s ID as the next `after` value to read D and E. A is excluded throughout. If the command itself follows E, another page may contain it.

Run `/newer` without quoting anything. The first [history request](https://github.com/velity-app/velity-bot-node#collectors-and-history) loads the command, since a fresh event may lack the reply metadata. With no quote the bot returns `Reply to a message first` and skips the page query. A failed history read should surface as an error.

## Define what counts as a reply

To count direct responses only, compare each row’s `replyToMessageId` with the original A, even as your pagination cursor advances. Keep the original target and the moving cursor in separate variables. To check the quoted message itself, [resolve its reference](/bots/message-parent/).

## Keep the counting command out of its own result

The command is itself a reply to A. Filtering only on `replyToMessageId` can therefore add one to the count. Insert this after the search and replace the existing reply.

```js
const direct = page.filter(m =>
  m.id !== ctx.message.id && m.replyToMessageId === after
)
return ctx.reply('Direct replies on this page: ' + direct.length)
```

Let B answer A, C answer B and D start a new topic. Quote A with `/newer`. If all four rows fit on the page, the result should be one. The request and C are both replies, but neither belongs in the answer. For a multi-page count, advance using the last unfiltered row even if a page has zero direct replies.
