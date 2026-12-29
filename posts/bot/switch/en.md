---
title: "How to handle an optional BOOLEAN in a bot command"
description: "Compare /details with /details false and /details TRUE. Check validity before applying a default so an invalid value gets a useful reply."
date: 2026-12-28
updated: 2026-12-29
order: 1075
related:
  - bot/option-errors
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

At a busy event, some people only want the start time. Others need directions. A third group already saved a display preference. One optional flag lets a request override that preference for a single reply.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Read an optional BOOLEAN value {#implementation}

`switch.mjs`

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
      name: 'details',
      description: 'Handle false and omitted flags separately',
      options: [
        {
          name: 'verbose',
          description: 'verbose',
          type: 'BOOLEAN',
          required: false,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'details') return
  if (!ctx.options.valid) return ctx.reply('Use true or false')
  const flag = ctx.options.getBoolean('verbose')
  return ctx.reply(
    flag === undefined
      ? 'Default schedule'
      : flag
        ? '18:30 · Studio B · Level 2'
        : '18:30',
  )
})

await bot.login(token)
```

## Compare omission with false and true {#try-it}

```sh
node switch.mjs
```

Compare `/details`, `/details false` and `/details true`. A missing value selects the default. Only lowercase true and false parse as booleans. Avoid replacing an explicit false with a truthy fallback.

## Trace the four possible outcomes

- `/details true` includes Studio B and Level 2.
- `/details false` shows only `18:30`.
- `/details` reaches `Default schedule`. This is where you could load the saved setting.
- `/details TRUE` produces `Use true or false` if passed as raw text. Check validity first. An invalid value can also leave the getter empty.

## Why a short reply keeps expanding

Suppose `savedVerbose` is true. With `flag || savedVerbose`, JavaScript falls back even when the caller chose false. Use `flag ?? savedVerbose` after validation. Repeat the false case with a true preference to catch the bug. Keep the explicit undefined branch if you need to tell the reader when the default was used. For multiple validation failures, [report each field](/bots/option-errors/).

## Does a one-time override change the next reply?

Give two regulars opposite preferences. Ada normally wants directions and Bora usually wants only the time. Add this to the end of `check.mjs`.

```js
const choose = (flag, saved) => flag ?? saved
const ada = true
const bora = false
assert.deepEqual([choose(false, ada), choose(undefined, ada)], [false, true])
assert.deepEqual([choose(true, bora), choose(undefined, bora)], [true, false])
```

Each pair simulates an explicit request followed by a bare `/details`. If Ada gets two short replies, look for an assignment to the saved preference in the request handler. For a permanent change, give the user a separate command that confirms the new setting.

## Check the parser without signing in

Save this as `check.mjs` beside the example. Run `node check.mjs` with the same SDK installed. Each row gives the raw arguments, expected values and invalid fields. An assertion failure identifies the input that changed. A silent exit means all cases passed.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['', {}, []],
  ['true', { verbose: true }, []],
  ['false', { verbose: false }, []],
  ['TRUE', {}, ['verbose']],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [
      {
        name: 'verbose',
        description: 'verbose',
        type: 'BOOLEAN',
        required: false,
      },
    ],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
