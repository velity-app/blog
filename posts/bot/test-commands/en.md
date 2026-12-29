---
title: "Test a Velity bot command offline with Node.js"
description: "Run eight tests with node:test and the Velity SDK. Catch duplicate replies, missing arguments and a handler that accidentally answers another command."
date: 2026-12-29
order: 5
related: [bot/seat-count, bot/parametreler, bot/komutlar, bot/quoted-options]
tags: [Node.js, JavaScript, SDK, testing]
---

A café bot gets a new command, `/preview 3 North Club`. The host expects a single reply saying that North Club needs two tables. The bot must also stay quiet on `/help`. Manually checking the happy path after each change can miss a second reply or a handler that now intercepts every command.

Keep the SDK’s argument parser in the test. Replace just the incoming event and the function that sends a reply. After [installing the package](/bots/first-bot/#install-the-package), you can run this suite without a bot token or network connection. It will never register commands or create a booking.

## Separate the handler from login

Save this as `preview.mjs`. Each table seats two. The café accepts one to six guests, and the last STRING option holds the [entire party name](/bots/arguments/).

```js
export const options = [
  { name: 'count', type: 'INTEGER', required: true, description: 'Guests' },
  { name: 'name', type: 'STRING', required: true, description: 'Party name' },
]

export async function preview(ctx) {
  if (ctx.name !== 'preview') return
  const count = ctx.options.getInteger('count')
  const name = ctx.options.getString('name')?.trim()
  if (!ctx.options.valid || !name || count === undefined) {
    return ctx.reply('Try /preview 2 North Club')
  }
  if (count < 1 || count > 6) return ctx.reply('Choose 1–6 guests')
  return ctx.reply(name + ' · tables ' + Math.ceil(count / 2))
}
```

The parser accepts zero as an integer. The café rejects zero as a party size. Keeping those checks separate lets the host distinguish a typo such as `2.5` from a party of seven that needs a different arrangement.

## Record every reply

Save `preview.test.mjs` next to the first file. Give CommandOptions just the text that follows the command name. The handler receives the name separately.

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'
import { options, preview } from './preview.mjs'

const hint = 'Try /preview 2 North Club'
const range = 'Choose 1–6 guests'
const cases = [
  ['preview', '1 Ada', ['Ada · tables 1']],
  ['preview', '3 North Club', ['North Club · tables 2']],
  ['preview', '6 Red', ['Red · tables 3']],
  ['preview', '0 Blue', [range]],
  ['preview', '7 Gold', [range]],
  ['preview', '2.5 Blue', [hint]],
  ['preview', '2 "   "', [hint]],
  ['help', '3 North Club', []],
]

for (const [name, raw, expected] of cases) {
  test('/' + name + ' ' + raw, async () => {
    const replies = []
    await preview({
      name,
      options: new CommandOptions(options, raw),
      reply: async text => { replies.push(text) },
    })
    assert.deepEqual(replies, expected)
  })
}
```

Comparing the entire array checks the wording, number and order of replies. A test that checks only the last reply would pass if the bot sent a usage hint followed by the right answer. An empty array is equally useful. It proves that this handler left `/help` alone.

## Run the tests and prove they can fail

```sh
node --test preview.test.mjs
```

Expect eight passes and zero failures. Now temporarily change `Math.ceil` to `Math.floor` in the handler. Run the same command again. The one-person and three-person cases should fail. The six-person case still passes because three full tables leave no remainder. Restore `Math.ceil` and run the suite again.

For another exercise, add a row for `'preview', '2'` with `[hint]` as the expected result. A missing name and a name containing only spaces should give the same help. Watch the test count increase to nine.

## What still needs a live bot?

The suite exercises parsing and the decisions in your handler. It cannot tell you whether a command is registered, an event reaches the receiver or a chat accepts the outgoing message. In a dedicated test bot, add the definition to your [existing command list](/bots/commands/) and attach the handler before login.

```js
import { options, preview } from './preview.mjs'
commands.push({ name: 'preview', description: 'Estimate tables', options })
bot.on('command', preview)
```

This fragment assumes the earlier `commands` array and `bot` client already exist. Include the definition once, before the existing call to setCommands replaces the menu. Send `/preview 3 North Club` and then `/help`. Expect one estimate and the normal help reply. If both estimates and help are missing, [inspect the registered names](/bots/command-list/) before changing the calculation.

## Prove the handler waits for a failed reply

A fake that always succeeds can hide a missing `return`. Append this independent case to `preview.test.mjs`. The simulated chat refuses the send, and the test expects that exact failure to reach the caller.

```js
test('propagates the send failure', async () => {
  const failure = new Error('chat unavailable')
  await assert.rejects(preview({
    name: 'preview',
    options: new CommandOptions(options, '2 Ada'),
    reply: async () => { throw failure },
  }), error => error === failure)
})
```

Run `node --test preview.test.mjs` again. With the original eight rows you now have nine passing tests. If the handler catches the error and returns normally, the assertion fails. This matters because the [receiver acknowledges a completed handler](/bots/retry-key/). A swallowed error could leave a guest without an answer.
