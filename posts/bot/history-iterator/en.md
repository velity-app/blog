---
title: Stop a lazy scan at the first match
description: Find a recent file without loading every possible page.
date: 2026-12-28
order: 1305
related:
  - bot/recent-messages
  - bot/older-page
  - bot/newer-page
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`history-iterator.mjs`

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
      name: 'scan',
      description: 'Stop a lazy scan at the first match',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'scan') return
  let scanned = 0
  for await (const m of ctx.channel.messages.iterate({ limit: 120 })) {
    scanned++
    if (m.attachments.some((a) => a.kind === 'file'))
      return ctx.reply('File found after ' + scanned + ' checks')
  }
  return ctx.reply('No file in ' + scanned + ' messages')
})

await bot.login(token)
```

## Try it

```sh
node history-iterator.mjs
```

Run `/scan` after sharing a document. The first hit exits the loop and prevents more requests. Here 120 is the total scan limit across pages. A miss says nothing about older history.
