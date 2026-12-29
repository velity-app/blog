---
title: "Pass two multiword arguments to a slash command"
description: "A route from North Pier can start at North even when both fields pass validation. Quote the first stop and check the parsed values in Node.js."
date: 2026-12-28
updated: 2026-12-29
order: 1095
related:
  - bot/parametreler
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

A passenger asks for a route from North Pier to City Park. All four words arrive, both required options pass validation and the trip still starts at the wrong stop. The missing information is where the first name ends.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Parse a route with two place names {#implementation}

`quoted-options.mjs`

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
      name: 'route',
      description: 'Parse a route with quoted stops',
      options: [
        {
          name: 'start',
          description: 'start',
          type: 'STRING',
          required: true,
        },
        {
          name: 'end',
          description: 'end',
          type: 'STRING',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'route') return
  if (!ctx.options.valid)
    return ctx.reply('Try /route "North Pier" City Park')
  return ctx.reply(
    ctx.options.getString('start') + ' → ' + ctx.options.getString('end'),
  )
})

await bot.login(token)
```

## Compare quoted and unquoted destinations {#try-it}

```sh
node quoted-options.mjs
```

Send `/route "North Pier" City Park`. Remove the quotes to see the first option shrink to North. Only the last STRING collects the remaining words. Put required options before optional ones.

## Read the arrow before trusting the result

- `/route North Pier City Park` gives `North → Pier City Park`. The first field takes one token.
- `/route "North Pier" City Park` gives `North Pier → City Park`. The last string joins the remaining words.
- `/route "North Pier"` lacks an end, so the bot shows a complete example.

Use straight double quotes. Curly quotes pasted from a formatted document can become part of the name. Compare the exact text on each side of the arrow.

## Adding a departure time changes parsing

If you append a time field, `end` loses its special last position. Quote both names or put a required time first. For frequent mobile entry, a [two-field form](/bots/two-fields/) lets passengers specify the boundary without typing punctuation.

## Catch a blank departure point that passes validation

Pass `"   " City Park` to the parser below, without the command name. The first token contains spaces, so a required string exists. The resulting arrow appears to start nowhere. Add this after the validity check, replacing the current return.

```js
const start = ctx.options.getString('start')?.trim()
const end = ctx.options.getString('end')?.trim()
if (!start || !end) return ctx.reply('Enter two stop names')
return ctx.reply(start + ' → ' + end)
```

The last row of `cases` below checks a departure point made of three spaces. The empty error array documents why the extra guard belongs in the handler. Keep the spaces inside a name like `Hall  B` intact.

## Check the parser without signing in

Save this as `check.mjs` beside the example. Run `node check.mjs` with the same SDK installed. Each row gives the raw arguments, expected values and invalid fields. An assertion failure identifies the input that changed. A silent exit means all cases passed.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['"North Pier" City Park', { start: 'North Pier', end: 'City Park' }, []],
  ['North Pier City Park', { start: 'North', end: 'Pier City Park' }, []],
  ['Pier', { start: 'Pier' }, ['end']],
  ['"   " City Park', { start: '   ', end: 'City Park' }, []],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [
      { name: 'start', description: 'start', type: 'STRING', required: true },
      { name: 'end', description: 'end', type: 'STRING', required: true },
    ],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
