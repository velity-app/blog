---
title: "Attach two files to one Velity bot message"
description: "Upload a room assignment and a schedule before sending either one. Check both references and handle a failed second upload without sending half the details."
date: 2026-12-28
updated: 2026-12-29
order: 1465
related:
  - bot/text-file
  - bot/incoming-file
tags:
  - Node.js
  - JavaScript
  - SDK
---

A guest needs a room assignment and an opening time. Sending two messages creates an awkward failure mode where the room reaches the guest and the time does not. Prepare both documents before calling send.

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

## Inspect what the array contains

The first upload produces the reference for `Studio B`. The second adds `Doors at 18:00`. At the send call, `media.length` should be 2 and `new Set(media.map(m => m.id)).size` should also be 2. A repeated reference increases the first count only. Open both attachments and compare their contents.

Avoid `forEach(async ...)` for this loop. It can reach the send call before the uploads have completed. The sequential loop also keeps the request order easy to inspect.

## Simulate a missing second upload

In a local test, make the second upload reject. The send function should never run. Distinguish this from a lost response after sending both files. For that case keep both references and the [original operation key](/bots/retry-key/) together.
