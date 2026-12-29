---
title: "Read a full title from a slash command in Node.js"
description: "Does /title return only the first word? Let the last STRING option capture the rest of the line and test spaces, quotes and empty titles offline."
date: 2026-12-28
updated: 2026-12-29
order: 1025
related:
  - bot/komutlar
  - bot/butonlar
  - bot/ilk-bot
  - bot/quoted-options
tags:
  - Node.js
  - JavaScript
  - SDK
---

Imagine a workshop coordinator typing `/title Intro to street photography`. Splitting on a space and taking the first word would put just “Intro” on the agenda. A final `STRING` option consumes the remaining words, so the coordinator can type the title naturally.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Define a text option

`arguments.mjs`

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
      name: 'title',
      description: 'Accept a multiword title',
      options: [
        {
          name: 'text',
          description: 'text',
          type: 'STRING',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'title') return
  const title = ctx.options.getString('text')?.trim()
  if (!ctx.options.valid || !title)
    return ctx.reply('Try /title Evening walk')
  return ctx.reply('Agenda · ' + title.slice(0, 120))
})

await bot.login(token)
```

## Try an empty value

```sh
node arguments.mjs
```

Try `/title evening photo walk`. The last string consumes the remaining words. Test the guard with an empty argument if your client allows submission. A required value may also be blocked by the composer.

## What survives parsing?

- `/title City   walk` produces `Agenda · City walk`. The tokenizer joins separate words with one space.
- `/title "Hall  A" today` keeps both spaces inside the quotes. Quotes group the words and disappear from the result.
- `/title "   "` may contain a string of spaces. Trimming it gives an empty title, so the handler returns the usage hint.

The order of checks matters. A missing required field sets a parser error. Whitespace can reach the string getter, and the optional chain lets you handle either case without calling `trim` on a missing value.

## Keep the full title intact

The 120-unit preview is a choice in this script. JavaScript `slice` counts UTF-16 units and may cut an emoji. For a published agenda, ask for a shorter title or divide the text with `Intl.Segmenter` using grapheme granularity. If you add a room name, put the room first and [quote multiword rooms](/bots/quoted-options/). Keep the free-form title last.

## Test a title that ends in an emoji

Suppose the last available space on a poster should hold a flag. Save this separate experiment as `poster.mjs` and run `node poster.mjs`.

```js
import assert from 'node:assert/strict'
const title = 'A'.repeat(118) + '🇹🇷'
const parts = new Intl.Segmenter('tr', { granularity: 'grapheme' })
const preview = Array.from(parts.segment(title), p => p.segment).slice(0, 120).join('')
assert.notEqual(title.slice(0, 120), title)
assert.equal(preview, title)
```

Both assertions pass. The first cut leaves a single regional indicator. The second keeps the flag together. For the agenda, use the second expression for the preview and retain the original title for editing. A count of visible characters alone cannot tell you whether the line fits a particular font.

## Check the parser without signing in

Save this as `check.mjs` beside the example. Run `node check.mjs` with the same SDK installed. Each row gives the raw arguments, expected values and invalid fields. An assertion failure identifies the input that changed. A silent exit means all cases passed.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['evening   photo walk', { text: 'evening photo walk' }, []],
  ['""', {}, ['text']],
  ['"Hall  A" today', { text: 'Hall  A today' }, []],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [{ name: 'text', description: 'text', type: 'STRING', required: true }],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
