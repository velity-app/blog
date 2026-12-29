---
title: "Show which arguments failed in a Velity command"
description: "Use CommandOptions.errors to tell a customer which label dimension to fix. Give a different hint when both numbers parse but one is out of range."
date: 2026-12-28
updated: 2026-12-29
order: 1105
related:
  - bot/seat-count
  - bot/decimal
  - bot/switch
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

A print shop takes label sizes in millimetres. When a customer enters `6 blue`, asking them to recheck the height saves them from retyping a correct width. A negative height needs a different explanation.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Read validation errors by option name {#implementation}

`option-errors.mjs`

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
      name: 'box',
      description: 'Name the invalid command fields',
      options: [
        {
          name: 'width',
          description: 'width',
          type: 'INTEGER',
          required: true,
        },
        {
          name: 'height',
          description: 'height',
          type: 'INTEGER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'box') return
  const o = ctx.options
  if (!o.valid) return ctx.reply('Check: ' + o.errors.join(', '))
  const w = o.getInteger('width') ?? 0,
    h = o.getInteger('height') ?? 0
  if (Math.min(w, h) < 1 || Math.max(w, h) > 1000)
    return ctx.reply('Use 1–1000')
  return ctx.reply('Area: ' + w * h)
})

await bot.login(token)
```

## Try a valid width and invalid height {#try-it}

```sh
node option-errors.mjs
```

Try `/box 6 blue` where free input is possible. The error list names height. Then try 6 and 4 for an area of 24. Distinguish a missing integer from an out-of-range one.

## Follow a request through both checks

`/box one` produces `Check: width, height`. The first token fails conversion and the second is missing. With `/box 6 blue` the parser retains width 6. Stop before multiplication even though one getter worked.

`/box 0 4` passes integer parsing. Zero is a number, but it would produce an unusable label. The second guard returns `Use 1–1000`. Try `1 1000` and `1001 1` to check both sides of the upper limit.

## Turn errors into instructions

Map `height` to “Enter the second size in whole millimetres, for example /box 6 4”. Mention the resulting unit, mm², in the reply. If the shop starts accepting fractions, change the option type and [test decimal formats](/bots/decimal/) before adjusting the calculation.

## Show both dimensions when the area matches

A 6 × 4 label and a 3 × 8 label both cover 24 mm². One fits a 7 mm wide by 5 mm high badge and the other sticks out. Replace the success reply with this check for a printer that cannot rotate the design.

```js
if (w > 7 || h > 5) return ctx.reply('Maximum 7 mm wide × 5 mm high')
return ctx.reply(w + ' × ' + h + ' mm · ' + w * h + ' mm²')
```

Send `/box 6 4`, `/box 3 8` and `/box 4 6`. Only the first fits. That last case exposes an accidental width-height swap that a test of the product alone would miss.

## Check the parser without signing in

Save this as `check.mjs` beside the example. Run `node check.mjs` with the same SDK installed. Each row gives the raw arguments, expected values and invalid fields. An assertion failure identifies the input that changed. A silent exit means all cases passed.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['6 blue', { width: 6 }, ['height']],
  ['one', {}, ['width', 'height']],
  ['0 4', { width: 0, height: 4 }, []],
  ['6 4', { width: 6, height: 4 }, []],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [
      { name: 'width', description: 'width', type: 'INTEGER', required: true },
      {
        name: 'height',
        description: 'height',
        type: 'INTEGER',
        required: true,
      },
    ],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
