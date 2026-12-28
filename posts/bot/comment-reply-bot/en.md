---
title: Reply to a public comment mention
description: Use the parent post supplied with a mention to answer in its own thread.
date: 2026-12-28
order: 1265
related:
  - bot/community-replies
  - bot/community
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). Stop the previous receiver. Subscriptions apply at login.

## Implementation

`comment-reply-bot.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Comments] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('commentMention', (c) =>
  c.send('Media items in this post: ' + c.post.media.length),
)
await bot.login(token)
```

## Try it

```sh
node comment-reply-bot.mjs
```

Mention the bot under an accessible public post. Check the attachment count in the reply. Visibility is checked again at send time. A comment mention permits one thread response and grants no private chat access.
