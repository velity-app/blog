---
title: Accept a multiword title
description: Read a final STRING option and reject blank text before formatting it.
date: 2026-12-28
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
