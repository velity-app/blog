---
title: "Match an exact keyword in a bot’s private chat"
description: "Answer “hours” even with extra spaces or capitals. Test a longer sentence and a group message to keep the bot out of unrelated conversations."
date: 2026-12-28
updated: 2026-12-29
order: 1205
related:
  - bot/listeners
  - bot/grup-etiketleri
  - bot/one-answer
  - bot/collector-timeout
tags:
  - Node.js
  - JavaScript
  - SDK
---

A studio publishes opening times through the word `hours`. A sentence such as “I worked six hours” also contains that word. A substring check would interrupt the sender with an unrelated timetable.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Match a private message after trimming spaces {#implementation}

`keyword.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message', (m) => {
  if (!m.channel.isGroup && m.content.trim().toLowerCase() === 'hours')
    return m.reply('Mon–Fri · 10:00–17:00')
})
await bot.login(token)
```

## Compare a single keyword with a sentence {#try-it}

```sh
node keyword.mjs
```

Send “ HOURS ” and “What are your hours?” in a direct chat. Only the first matches. Ordinary group messages require broad read permission even with Messages enabled.

## Build a small acceptance test

- Direct chat, ` HOURS `. Outer spaces disappear and lowercasing produces `hours`. Expect the weekday schedule.
- Direct chat, `hours?`. The question mark survives. Expect silence.
- Group, `hours`. Even if the bot can read the message, the group guard excludes it.

To support a question mark deliberately, compare against `new Set(['hours', 'hours?'])` with `.has(key)` after normalizing the input. Keep the set outside the listener.

## A bilingual shortcut

Map `hours` and `saatler` to separate replies. Include the city or time zone if visitors are remote. A weekday range alone says nothing about holiday changes. For group use, prefer an [explicit mention](/bots/group-mentions/) so a discussion about opening hours can continue uninterrupted.

## Answer in the language of the shortcut

Replace the original listener with this bilingual version. Keep the reply language tied to the word the visitor typed. No profile lookup is needed.

```js
const hours = new Map([
  ['hours', 'Mon–Fri · 10:00–17:00 · Istanbul'],
  ['saatler', 'Pazartesi–Cuma · 10.00–17.00 · İstanbul'],
])
bot.on('message', m => {
  if (m.channel.isGroup) return
  const key = m.content.trim().toLowerCase().replace(/\?$/, '')
  const answer = hours.get(key)
  if (answer) return m.reply(answer)
})
```

Test `SAATLER?`, `hours` and `hours??`. The first two receive the same opening times in different languages. The last stays unanswered because the expression removes only one final question mark. For a public list of discoverable shortcuts, consider [registering commands](/bots/commands/).
