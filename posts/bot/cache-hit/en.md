---
title: "Why did a cached message change after a second fetch?"
description: "Compare two JavaScript references to the same Velity message. Save the revision number separately to detect edits when the SDK reuses an object."
date: 2026-12-28
updated: 2026-12-29
order: 1365
related:
  - bot/message-delete
  - bot/message-edit
  - bot/recent-messages
  - bot/message-parent
tags:
  - Node.js
  - JavaScript
  - SDK
---

A bot stores a message object, reads history again and discovers that its “old” copy now shows the corrected wording. Two JavaScript variables can refer to one cached object. That changes how you compare revisions.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`cache-hit.mjs`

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
      name: 'cache',
      description: 'Check whether history reused an object',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'cache') return
  const [item] = await ctx.channel.fetchMessages({ limit: 1 })
  if (!item) return ctx.reply('Empty')
  return ctx.reply(
    'Same instance: ' + (item === ctx.channel.messages.get(item.id)),
  )
})

await bot.login(token)
```

## Try it

```sh
node cache-hit.mjs
```

Run `/cache` with history access. Expect true immediately after fetching. Managers retain up to 100 messages per channel. A cached object proves neither continued access nor that the server has no newer revision.

## Capture a value before refreshing

Assume `item.revision` starts at 2. Save `const previous = item.revision` and let the author edit that message. Fetch the same ID with `await ctx.channel.messages.fetch(item.id)`. If the server returns revision 3 while the object is still cached, `item.revision` can now be 3 too. The number in `previous` stays 2.

Holding `const previous = item` would only preserve another reference. For changes delivered as events, [compare edit snapshots](/bots/message-edit/) instead.

## A local object with no content

`get(id)` can create a partial reference without contacting the server. Check `partial` before interpreting empty content. Use `fetch(id)` when current visibility matters and respect a rejected request even if a previous object remains reachable.
