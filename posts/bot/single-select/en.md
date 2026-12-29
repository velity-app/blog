---
title: "Send directions from a single-choice bot menu"
description: "Let visitors choose Park or Pier in /venue. Read values.choice to send the right meeting point even if you rename a menu label."
date: 2026-12-28
updated: 2026-12-29
order: 1125
related:
  - bot/butonlar
  - bot/multi-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

Two groups meet at the waterfront on Saturday. Photographers need the east gate of the park. Kayakers need the second dock. Rather than ask everyone to spell a place name, offer the two destinations and send the relevant directions.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Map a single choice to directions {#implementation}

`single-select.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Commands, Intents.Interactions],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'venue',
      description: 'Route a single-choice menu',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'venue') return
  return ctx.reply('Meeting point', {
    components: [
      {
        type: 'select',
        custom_id: 'venue',
        label: 'Where?',
        options: [
          { id: 'park', label: 'Park' },
          { id: 'pier', label: 'Pier' },
        ],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'select' || c.custom_id !== 'venue') return
  if (c.values.choice === 'park') return c.reply('East gate')
  if (c.values.choice === 'pier') return c.reply('Dock 2')
})
await bot.login(token)
```

## Check the entrance for Park {#try-it}

```sh
node single-select.mjs
```

Send `/venue`, pick Park and submit. You should see the east gate. Single choice defaults to one selection. Keep the action ID distinct from the option IDs.

## Follow a Pier selection from the card to the reply

The menu arrives as a `select` interaction. Its `custom_id` is `venue` whichever row you tap. Only `values.choice` distinguishes `pier` from `park`. For Pier the second branch replies `Dock 2`. Changing the label to “Boat landing” leaves that branch intact.

Add a third option `{ id: 'cafe', label: 'Café' }` and a corresponding condition returning `Terrace entrance`. Send a new card. A card already in the chat still contains its original choices.

## One row works and another stays silent

A working row already demonstrates that interactions reach the bot. Compare the failing option’s ID, including case, with the branch in the receiver. Add a fallback asking the person to reopen `/venue` if an old ID has been retired. For two destinations use [multiple choices](/bots/multi-select/).

## Keep the menu and directions in sync

A volunteer adds Café to the options but forgets the reply. Keep both in one list above the listeners. Use `places.map(({ id, label }) => ({ id, label }))` as the component’s `options`. Send only the two fields the menu needs.

```js
const places = [
  { id: 'park', label: 'Park', directions: 'East gate' },
  { id: 'pier', label: 'Pier', directions: 'Dock 2' },
  { id: 'cafe', label: 'Café', directions: 'Terrace entrance' },
]
```

After checking the interaction type and ID, look up `const stop = places.find(p => p.id === c.values.choice)` and return `c.reply(stop?.directions ?? 'Open /venue again')`. Remove Café from the list and try the earlier card again. Its old ID now leads back to a fresh menu.
