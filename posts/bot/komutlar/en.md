---
title: "Add /help to a Velity bot without losing /ping"
description: "Register both commands from one list and use it to write the help reply. Add /room to see why a command can appear in the menu and still stay silent."
date: 2026-12-28
updated: 2026-12-29
order: 11
related:
  - bot/parametreler
  - bot/butonlar
  - bot/ilk-bot
  - bot/command-list
tags:
  - Node.js
  - JavaScript
  - SDK
---

A common deployment problem starts with two working files. The first registers `ping`. The second registers `help`. Running them in succession leaves only the last list on the server. Build a single array at startup and give each module responsibility for handling its own name.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Register both commands together

`commands.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const commands = [
  { name: 'ping', description: 'Check service' },
  { name: 'help', description: 'Show available commands' },
]
bot.once('ready', () => bot.setCommands(commands))
bot.on('command', (ctx) => {
  if (ctx.name === 'help')
    return ctx.reply(
      commands.map((c) => '/' + c.name + ' — ' + c.description).join('\n'),
    )
  if (ctx.name === 'ping') return ctx.reply('pong')
})
await bot.login(token)
```

## Test both replies

```sh
node commands.mjs
```

Send `/help` and compare the two lines with the slash menu. Then try `/ping`. Calling setCommands again with only help removes ping. Register up to 50 unique names without a leading slash.

## Add a third command in two places

1. Inside `commands` add `{ name: 'room', description: 'Find the studio' }`. Leave the existing entries intact. Restart the receiver once.
2. Type `/help`. The extra line should read `/room — Find the studio`. The mapping supplies the slash and joins entries with a newline.
3. Try `/room`. Nothing in the current handler matches it. Add `if (ctx.name === 'room') return ctx.reply('Studio B')` next to the ping branch and restart. Test all three names.

When translating the menu, change the description. Keeping the name stable lets existing instructions in pinned messages continue to work.

## Menu and response disagree

Compare [the server list](/bots/command-list/) to the local array before changing the handler. An absent entry suggests a failed or later replacement. A registered command that stays silent points to routing or delivery. In a group, explicitly [target your bot](/bots/group-mentions/).

Use a lowercase ASCII letter first, then lowercase ASCII letters, digits or underscores. Limit names to 32 characters and descriptions to one nonempty line of at most 100 code points. Check duplicate names when combining modules. Never send an empty array as a fallback for a configuration error. It clears the menu.

## Catch duplicate commands before replacing the menu

Two modules both export a command called `help`. If you silently keep the last one, a user may see “List rooms” in the menu while the first handler prints general help. Insert this check after building `commands`, before registering the ready listener.

```js
const seen = new Set()
for (const { name } of commands) {
  if (seen.has(name)) throw Error('Duplicate command: ' + name)
  seen.add(name)
}
if (seen.size === 0) throw Error('No commands loaded')
```

Temporarily copy the `help` entry into the array. The script should stop before login, leaving the current menu untouched. Remove the duplicate and retest. This check covers the names you assembled locally. A second deployment could still replace them later.
