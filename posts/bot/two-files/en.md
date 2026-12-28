---
title: Send two different files together
description: Build a dense attachment list with independent references.
date: 2026-12-28
order: 1465
related:
  - bot/text-file
  - bot/incoming-file
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`two-files.mjs`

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
      name: 'kit',
      description: 'Send two different files together',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'kit') return
  const media = []
  for (const line of ['Studio B', 'Doors at 18:00']) {
    media.push(
      await bot.upload(Buffer.from(line), {
        kind: 'file',
        mime: 'text/plain',
      }),
    )
  }
  await ctx.send('Venue and time', { media })
})

await bot.login(token)
```

## Try it

```sh
node two-files.mjs
```

Run `/kit` and count the two documents. Each attachment can bind to one message. Supply up to ten distinct references with no holes. A fresh independent send needs fresh uploads.
