---
title: "Check two form fields together in a Velity bot"
description: "Catch a route that starts and ends at the same stop. Trim spaces, compare Park with park and handle Turkish casing when the names contain İ or I."
date: 2026-12-28
updated: 2026-12-29
order: 1155
related:
  - bot/form
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

A rider selects the same stop twice, once as `Park` and once as `park`. Each answer looks valid in isolation. The problem only shows up when you compare them after both fields arrive.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Compare two normalized form values {#implementation}

`two-fields.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Commands, Intents.Interactions],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'compare',
      description: 'Compare two form fields',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'compare') return
  return ctx.reply('Route', {
    components: [
      {
        type: 'form',
        custom_id: 'stops',
        label: 'Two stops',
        fields: [
          { id: 'from', label: 'Start' },
          { id: 'to', label: 'End' },
        ],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'form' || c.custom_id !== 'stops') return
  const a = c.values.from.trim().toLowerCase(),
    b = c.values.to.trim().toLowerCase()
  return c.reply(
    !a || !b || a === b ? 'Choose different stops' : 'Route accepted',
  )
})
await bot.login(token)
```

## Vary capitalization and surrounding spaces {#try-it}

```sh
node two-fields.mjs
```

Enter Park and park with extra spaces. The comparison ignores case and edge spaces. Then choose two different stops. Avoid requesting secrets because the bot receives all submitted answers.

## Separate display text from comparison keys

Keep the original spelling for the itinerary. Build a separate key from each answer for equality checks. `North Pier` and `north pier` match here. An extra space between the words survives `trim()`, so `North  Pier` slips through. If repeated spaces have no meaning, apply `.replace(/\s+/gu, ' ')` before comparing.

The form uses `from` and `to` to retrieve answers. Translate Start and End freely. Changing field IDs also requires updating both property reads.

## Test İzmir on a Turkish route

Compare `İzmir` with `izmir`. Default lowercasing can leave a combining dot. For a Turkish-only list, try `toLocaleLowerCase('tr')` on both values. For a fixed network, [use stop IDs](/bots/single-select/) so two stations with the same display name can still be distinguished.

## Check dotted and dotless I before accepting a route

Save the comparison below as `stops.mjs` and run `node stops.mjs`. The first two checks cover two ways of writing the same name. The third catches a tempting shortcut that converts every dotless ı into i.

```js
import assert from 'node:assert/strict'
const key = s => s.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('tr')
assert.equal(key(' İZMİR  Liman '), key('izmir liman'))
assert.equal(key('IŞIK'), key('ışık'))
assert.notEqual(key('I'), key('İ'))
```

Apply `key` to both fields for comparison only. Keep the original names in the confirmation so the passenger can spot a typo. Two different keys still do not prove that either stop exists on the route.
