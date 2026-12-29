---
title: "Read a username from /greet with getUser"
description: "Ada types /greet @atlas. See what the USER option returns, which spellings fail validation and why the typed name cannot identify the sender."
date: 2026-12-28
updated: 2026-12-29
order: 1085
related:
  - bot/switch
  - bot/option-errors
  - bot/quoted-options
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

Ada wants to welcome Atlas to a study group. In `/greet @atlas` the sender is Ada and the greeting is addressed to Atlas. Mixing those roles up is easy when both fit on the same line.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Extract a username with getUser {#implementation}

`user-option.mjs`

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
      name: 'greet',
      description: 'Parse a user argument without a lookup',
      options: [
        {
          name: 'person',
          description: 'person',
          type: 'USER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'greet') return
  const person = ctx.options.getUser('person')
  if (!ctx.options.valid || !person) return ctx.reply('Try /greet @atlas')
  return ctx.reply('Welcome, ' + person)
})

await bot.login(token)
```

## Inspect what happens to the @ sign {#try-it}

```sh
node user-option.mjs
```

Try `/greet @atlas`. The returned value omits the leading @. A syntactically valid name can still describe a nonexistent account. Use the authenticated sender ID for access decisions.

## Inspect the greeting

`/greet atlas` and `/greet @atlas` both return `Welcome, atlas`. Try `@Atlas` too. The parser removes one leading sign and preserves capitalization. It accepts 1–128 ASCII letters, digits, underscores or hyphens after that sign. These are parser rules. Account registration can impose different limits.

A second sign in `@@atlas` or the dot in `@a.b` leads to the usage hint. Returning an example is more helpful here than saying the person was not found. No account search ran.

## Keep attendance tied to the sender

Have two people greet the same handle. The replies match even though the requests came from different people. If you add sign-ups, let each participant [confirm with a button](/bots/repeat-tap/) and record the ID on that interaction. A name typed by a friend cannot confirm attendance.

## Two @ signs can have different jobs

Suppose two bots offer `greet`. Ada writes `/greet@host @atlas` in the group. Read the line in three parts.

- `host` selects the receiving bot through [group command routing](/bots/group-mentions/).
- `ctx.name` is `greet`. Only `@atlas` belongs in the offline parser’s input.
- `ctx.user.id` identifies Ada. The output says `Welcome, atlas` in the group.

Now swap just the argument to `@deniz`. The greeting changes, while the sender and bot stay the same. If your test returns `greet@host` or rejects the slash, check that you passed only the argument string to `CommandOptions`.

## Check the parser without signing in

Save this as `check.mjs` beside the example. Run `node check.mjs` with the same SDK installed. Each row gives the raw arguments, expected values and invalid fields. An assertion failure identifies the input that changed. A silent exit means all cases passed.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['@atlas', { person: 'atlas' }, []],
  ['atlas', { person: 'atlas' }, []],
  ['@@atlas', {}, ['person']],
  ['@a.b', {}, ['person']],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [{ name: 'person', description: 'person', type: 'USER', required: true }],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
