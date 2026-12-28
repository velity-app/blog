---
title: Deliver a generated checklist
description: Upload UTF-8 text as a file and attach it to a reply.
date: 2026-12-28
order: 1455
related:
  - bot/two-files
  - bot/incoming-file
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`text-file.mjs`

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
      name: 'checklist',
      description: 'Deliver a generated checklist',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'checklist') return
  const bytes = Buffer.from(
    '1. Check camera\n2. Charge batteries\n',
    'utf8',
  )
  const file = await bot.upload(bytes, {
    kind: 'file',
    mime: 'text/plain',
  })
  await ctx.send('checklist.txt', { media: [file] })
})

await bot.login(token)
```

## Try it

```sh
node text-file.mjs
```

Send `/checklist` and open the file. Confirm two lines. The MIME type identifies the document separately from its caption. Keep the upload reference for retries of the same message.
