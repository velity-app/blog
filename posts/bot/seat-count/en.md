---
title: "Set a valid range for an INTEGER command option"
description: "Why does the SDK accept −3 guests? Check the party size in /seats before calculating tables and test what happens with 3.0 or a very large number."
date: 2026-12-28
updated: 2026-12-29
order: 1055
related:
  - bot/decimal
  - bot/option-errors
tags:
  - Node.js
  - JavaScript
  - SDK
---

Each café table seats two. A host wants to know how many tables to set aside, but the café takes parties of at most six. The SDK checks whether the input represents a safe integer. The café decides which integers it can accommodate.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Implementation

`seat-count.mjs`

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
      name: 'seats',
      description: 'Validate a seat count',
      options: [
        {
          name: 'count',
          description: 'count',
          type: 'INTEGER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'seats') return
  const n = ctx.options.getInteger('count')
  if (!ctx.options.valid || n === undefined || n < 1 || n > 6)
    return ctx.reply('/seats 1–6')
  return ctx.reply('Tables needed: ' + Math.ceil(n / 2))
})

await bot.login(token)
```

## Try it

```sh
node seat-count.mjs
```

Test 0, 1, 6, 7 and 2.5. Only whole numbers from one through six should reach the estimate. No reservation is stored. Validate the business range even after parsing succeeds.

## Where the extra table comes from

- `/seats 2` gives `Tables needed: 1`. Both seats are filled.
- `/seats 3` gives `Tables needed: 2`. Rounding down would leave one person standing.
- `/seats 6` gives three tables. `/seats 7` returns the usage hint, even though seven parses correctly.

For four-seat tables, change the divisor to four. Try four guests and then five. Expect one and two tables respectively. Keep the party limit independent unless the café also changes its policy.

## Why 3.0 fails and 007 parses

`INTEGER` checks the entire token before conversion. Leading zeros survive that check, while a decimal point fails it. A shortcut like `parseInt('3chairs', 10)` would silently accept 3. If the user needs to distinguish format from capacity, [return field errors](/bots/option-errors/) before checking the range. For real bookings, confirm available inventory separately.

## Check the parser without signing in

Save this as `check.mjs` beside the example. Run `node check.mjs` with the same SDK installed. Each row gives the raw arguments, expected values and invalid fields. An assertion failure identifies the input that changed. A silent exit means all cases passed.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['0', { count: 0 }, []],
  ['-3', { count: -3 }, []],
  ['3.0', {}, ['count']],
  ['007', { count: 7 }, []],
  ['9007199254740992', {}, ['count']],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [{ name: 'count', description: 'count', type: 'INTEGER', required: true }],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
