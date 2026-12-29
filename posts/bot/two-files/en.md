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

## Upload both files before sending the kit {#implementation}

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

## Check the two documents in one message {#try-it}

```sh
node two-files.mjs
```

Run `/kit` and count the two documents. Each attachment can bind to one message. Supply up to ten distinct references with no holes. A fresh independent send needs fresh uploads.

## Inspect what the array contains

The first upload produces the reference for `Studio B`. The second adds `Doors at 18:00`. At the send call, `media.length` should be 2 and `new Set(media.map(m => m.id)).size` should also be 2. A repeated reference increases the first count only. Open both attachments and compare their contents.

Avoid `forEach(async ...)` for this loop. It can reach the send call before the uploads have completed. The sequential loop also keeps the request order easy to inspect.

## Simulate a missing second upload

In a local test, make the second upload reject. The send function should never run. Distinguish this from a lost response after sending both files. For that case keep both references and the [original operation key](/bots/retry-key/) together.

## Prove that a partial kit never reaches send

Save this as `kit.test.mjs` and run `node --test kit.test.mjs`. The fake uploader fails on the second file. The counter detects an accidental send even if the upload still throws.

```js
import assert from 'node:assert/strict'
import test from 'node:test'

async function deliver(upload, send) {
  const files = []
  for (const line of ['Studio B', 'Doors at 18:00']) {
    files.push(await upload(line))
  }
  return send(files)
}

test('a missing time blocks the entire kit', async () => {
  let sends = 0
  const upload = async line => {
    if (line === 'Doors at 18:00') throw Error('offline')
    return { id: 'room' }
  }
  await assert.rejects(deliver(upload, () => sends++), /offline/)
  assert.equal(sends, 0)
})
```

To reuse the tested function inside the command, pass a function that uploads each line as above and `media => ctx.send('Venue and time', { media })`. Await `deliver`. The first upload may have completed even though the guest sees nothing.
