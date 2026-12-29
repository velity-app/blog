---
title: "Respond to @mentions and commands in a Velity group"
description: "Let people ask for directions with /room@username. Use separate listeners for mentions and commands without reading every message in the group."
date: 2026-12-28
updated: 2026-12-29
order: 1045
related:
  - groups/bot-permissions
  - groups/add-bot
  - bot/moderator-pin
  - bot/bot-contact
tags:
  - Node.js
  - JavaScript
  - SDK
---

In a busy conference chat, the word “room” might appear in dozens of ordinary messages. Let people address the bot explicitly. One listener gives a hint to someone who mentions it. The other returns directions to the person who runs `/room`.

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. This script replaces the bot’s command list.

## Listen for mentions

`group-mentions.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Mentions, Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'room',
      description: 'Answer a group mention in context',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'room') return
  return ctx.reply('Studio B · second floor')
})
bot.on('mention', (m) => {
  if (m.channel.kind === 'group')
    return m.reply('Find the workshop with /room')
})
await bot.login(token)
```

## Try it in a group

```sh
node group-mentions.mjs
```

Ask an admin to add your bot. Mention it by username and try the suggested command. If several bots share the name, target yours with `/room@username`. A group mention alone grants no direct messaging access.

## Try three messages in the same group

Assume the bot’s actual username is `atlas`. Replace it with yours.

1. Send “Which room?” without a mention. Neither branch should volunteer an answer.
2. Mention `@atlas` in a normal question. The group check passes and the reply points to `/room`. The message text itself never enters a keyword search.
3. Send `/room@atlas`. The command handler receives `room` as the name and returns `Studio B · second floor`. Comparing `ctx.name` with `room@atlas` would miss the command.

Repeat the last test with a second bot offering the same command. An explicit target makes the result reproducible.

## When only one path works

If mentions work, [inspect registration](/bots/command-list/) before requesting more permissions. If commands work, check the username and `Intents.Mentions` at login. For no replies at all, verify [group membership](/groups/add-bot/) and the active receiver. Full read access is unnecessary for this design. Keep the directions in the group. A person who wants a private reply must start their own bot conversation.

## Move the same bot into a second venue

The photography group meets in Studio B. The radio club meets downstairs. With the current code both groups get Studio B because the handler never checks which group asked. For a two-group trial, replace the command listener with this version. Keep the mention listener.

```js
const venues = new Map([['photo-id', 'Studio B'], ['radio-id', 'Ground floor']])

bot.on('command', ctx => {
  if (ctx.name !== 'room') return
  return ctx.reply(venues.get(ctx.channel.id) ?? 'No room assigned here')
})
```

Use the actual channel IDs as keys. Test a third group with no entry. A missing venue should produce a clear fallback, even if the new group copied an existing group’s display name. The [group command picker](/groups/choose-command/) resolves which bot receives the request. Your code still has to resolve the venue.
