---
title: "Why does /miles accept 2.5 but reject 2,5?"
description: "Test how a Velity bot reads decimal distances with getNumber. Reject negative values and round the result only after converting kilometres to miles."
date: 2026-12-28
updated: 2026-12-29
order: 1065
related:
  - bot/seat-count
  - bot/option-errors
tags:
  - Node.js
  - JavaScript
  - SDK
---

A walking club publishes its routes in kilometres and wants a miles preview. Someone enters `2,5` and sees a usage hint. The distinction matters because treating the comma as a thousands separator would turn a short walk into 25 kilometres.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Convert kilometres with a NUMBER option {#implementation}

`decimal.mjs`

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
      name: 'miles',
      description: 'Convert decimal distances',
      options: [
        { name: 'km', description: 'km', type: 'NUMBER', required: true },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'miles') return
  const km = ctx.options.getNumber('km')
  if (!ctx.options.valid || km === undefined || km < 0)
    return ctx.reply('Example: /miles 2.5')
  return ctx.reply((km / 1.609344).toFixed(2) + ' mi')
})

await bot.login(token)
```

## Compare a decimal point with a comma {#try-it}

```sh
node decimal.mjs
```

Send `/miles 2.5` for 1.55 mi. Try `2,5` and a negative number. The parser expects a dot and the handler enforces a nonnegative distance.

## Verify the conversion before rounding

Use `/miles 1.609344` as a reference. Exactly one mile displays as `1.00 mi`. With `/miles .5` the intermediate result is about 0.310686, displayed as `0.31 mi`. Zero is a valid distance. A guard like `if (!km)` would wrongly reject it.

When adding several legs, sum the original kilometres and round once. Two 0.01 km legs would each display as 0.01 mi. Their combined length of 0.02 km rounds to 0.01 mi, half the sum of the displayed figures.

## Support a comma deliberately

With `NUMBER` the getter has no usable number for `2,5`. If both separators must work, accept a [text option](/bots/arguments/), define a format with one decimal separator and no grouping, and validate before replacing a comma. Reject ambiguous mixed input such as `1,200.5`. Keep the numeric value for calculations because `toFixed` returns text.

## Parse a phone keyboard’s comma safely

For short walks, the club accepts a whole number followed by at most two decimal places. Add this alternative to `check.mjs` below the loop. Use it on the trimmed `STRING` input if you change the command.

```js
function distance(raw) {
  if (!/^[0-9]{1,3}([.,][0-9]{1,2})?$/.test(raw)) return undefined
  return Number(raw.replace(',', '.'))
}
assert.equal(distance('2,5'), 2.5)
assert.equal(distance('0.00'), 0)
assert.equal(distance('1,500'), undefined)
assert.equal(distance('1,200.5'), undefined)
```

This deliberately rejects both `1,500` and `1.500`. Either could mean one and a half or fifteen hundred depending on the writer. Display the accepted distance in kilometres before converting, so the walker can spot a misplaced separator.

## Check the parser without signing in

Save this as `check.mjs` beside the example. Run `node check.mjs` with the same SDK installed. Each row gives the raw arguments, expected values and invalid fields. An assertion failure identifies the input that changed. A silent exit means all cases passed.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['.5', { km: 0.5 }, []],
  ['2,5', {}, ['km']],
  ['-2', { km: -2 }, []],
  ['1e2', {}, ['km']],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [{ name: 'km', description: 'km', type: 'NUMBER', required: true }],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
