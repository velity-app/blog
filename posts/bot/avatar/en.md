---
title: Set a bot avatar from a PNG
description: Check the avatar size locally before replacing a test bot’s image.
date: 2026-12-28
order: 1485
related:
  - bot/publish-image
  - bot/bot-username
tags:
  - Node.js
  - JavaScript
  - SDK
---

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Implementation

`avatar.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const { readFile } = await import('node:fs/promises')
const png = await readFile('avatar.png')
if (!png.length || png.length > 5 * 1024 * 1024)
  throw Error('Check PNG size')
await bot.setAvatar(png, 'image/png')
```

## Try it

```sh
node avatar.mjs
```

Place a real PNG called avatar.png in the working directory. This changes the bot’s public profile. Use an image you own and check the resulting crop. The 5 MiB check alone cannot validate the format.
