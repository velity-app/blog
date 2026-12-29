---
title: "Send a text file from memory with a Node.js bot"
description: "Build a shoot checklist in a Buffer, upload it and send checklist.txt in chat. Decide when to reuse the upload and when a new assignment needs a new file."
date: 2026-12-28
updated: 2026-12-29
order: 1455
related:
  - bot/two-files
  - bot/incoming-file
tags:
  - Node.js
  - JavaScript
  - SDK
---

A camera crew asks for the same checklist before each shoot. Generating the file from text lets the bot vary the list by assignment without keeping a temporary copy on disk. The recipient should be able to open it outside the chat.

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

## Check bytes, caption and line endings

Replace the second line with `2. Şarj kablosunu götür`. Build the text with `['1. Check camera', '2. Şarj kablosunu götür'].join('\n')`. Before uploading, check that `bytes.toString('utf8')` reproduces the exact lines. A literal backslash followed by n in the document means the separator was escaped twice.

Open the delivered document. The message text `checklist.txt` is a caption. The mobile client can label the document using `text/plain` regardless of that caption.

## Upload succeeded but sending failed

Save the returned file reference with the pending send. Reuse it with the original operation if the result was uncertain. A separate assignment needs a fresh upload. If the crew also needs a venue note, [attach both files together](/bots/two-files/).
