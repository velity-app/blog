---
title: "Change a Velity bot’s profile picture with setAvatar"
description: "Load a PNG in Node.js and update the bot’s public avatar. Check the crop on the profile and in a small chat row before settling on a logo."
date: 2026-12-28
updated: 2026-12-29
order: 1485
related:
  - bot/publish-image
  - bot/bot-username
tags:
  - Node.js
  - JavaScript
  - SDK
---

A small venue logo looks clear in a design file but loses its name in a chat list. Before applying it to a public bot, try a version with a single centered symbol. Keep the old image separately if you plan to restore it.

Set up a [test bot](/bots/first-bot/). This script calls the API without starting a receiver.

## Check the PNG and call setAvatar {#implementation}

`avatar.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
if (process.env.UPDATE_AVATAR !== 'yes') throw Error('Review the public change first')
await bot.login(token, { receive: false })
const { readFile } = await import('node:fs/promises')
const png = await readFile('avatar.png')
if (!png.length || png.length > 5 * 1024 * 1024)
  throw Error('Check PNG size')
await bot.setAvatar(png, 'image/png')
```

## Apply the logo to the test bot {#try-it}

After review, run the following in a POSIX shell to apply the change. Without `UPDATE_AVATAR=yes` the script stops before calling the API.

```sh
UPDATE_AVATAR=yes node avatar.mjs
```

Place a real PNG called avatar.png in the working directory. This changes the bot’s public profile. Use an image you own and check the resulting crop. The 5 MiB check alone cannot validate the format.

## Check the file without updating the profile

Run `node -p "process.cwd()"` in the same terminal. Relative paths start there even if the script lives elsewhere. Then use `node -p "require('node:fs').statSync('avatar.png').size"` to see the byte count. Neither command contacts Velity.

5 MiB equals 5,242,880 bytes. An empty file or one byte over the limit fails the local guard. Open the image in a viewer and confirm it was exported as PNG. Renaming a JPEG leaves its contents unchanged.

## Verify the public result

Confirm the [bot username](/bots/bot-username/) before running the script. Inspect both the profile and a small chat row after the update. If the outer edge is clipped, add space around the symbol in the source image and export again.

## Catch a mislabeled image before upload

Add this immediately before `setAvatar`. It catches a common export mistake without a network call. A valid PNG starts with an eight-byte signature.

```js
const signature = Buffer.from('89504e470d0a1a0a', 'hex')
if (!png.subarray(0, 8).equals(signature)) {
  throw Error('Export the logo as PNG')
}
```

Try the guard on a copy of a JPEG named `avatar.png` in a separate local script with only the file read and the check. It should stop with `Export the logo as PNG`. A truncated PNG can still pass, so open the exported file and inspect the transparent corners against both light and dark backgrounds.
