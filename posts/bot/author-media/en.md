---
title: "Filter chat attachments by sender with /mine"
description: "Use authorId and hasMedia together to find the caller’s own submissions in a shared chat. Check why two files can count as a single result."
date: 2026-12-28
updated: 2026-12-29
order: 1325
related:
  - bot/literal-search
  - bot/time-window
tags:
  - Node.js
  - JavaScript
  - SDK
---

A class submits project files to a shared conversation. Each student wants to check their own submissions. Taking the sender from the command makes the lookup work without asking anyone to enter an account name.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Filter attachments with the sender ID {#implementation}

`author-media.mjs`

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
      name: 'mine',
      description: 'Find the sender’s own attachments',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'mine') return
  const matches = await ctx.channel.messages.search({
    authorId: ctx.user.id,
    hasMedia: true,
    limit: 50,
  })
  return ctx.reply('Your media messages on this page: ' + matches.length)
})

await bot.login(token)
```

## Compare photos from two accounts {#try-it}

```sh
node author-media.mjs
```

Try `/mine` from two accounts after each sends a photo. The author comes from the invoking event. Return only a count because group replies can be read by everyone in the room.

## Verify the intersection of the filters

Ada sends a text explanation and one message with two images. Bora sends a document and a photo in separate messages. In a fresh group with history access, Ada should see 1 and Bora 2. Ada’s explanation fails `hasMedia`. Bora’s uploads fail Ada’s `authorId` check.

Temporarily omit `hasMedia` in a controlled test. Text rows can now appear, including the command itself. Restore the filter before comparing results.

## When a student expects more files

Check whether files were bundled together, whether they were sent in this channel and whether the result hit 50. For a count of attachments, [sum the arrays](/bots/recent-messages/) instead of counting rows. If even the number of submissions is sensitive, avoid announcing it in the group.

## Count documents separately from screenshots

A tutor accepts a report as a file, but students also send screenshots of their work. `hasMedia` admits both. For a document-only subtotal, replace the final reply inside `/mine`.

```js
const files = matches.flatMap(m => m.attachments).filter(a => a.kind === 'file')
return ctx.reply('Files on this page: ' + files.length)
```

Start with an empty chat. Ask Ada to send two screenshots in one message and two documents together in another. The query returns two media messages and the subtotal is two files. Add a third screenshot separately. The page now contains three media messages but the file count stays at two. The attachment kind alone cannot verify a report’s contents or mark it as graded.
