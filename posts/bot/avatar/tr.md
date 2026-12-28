---
title: PNG dosyasından bot fotoğrafı ayarla
description: Test botunun görselini değiştirmeden boyutu yerelde kontrol et.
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

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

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

## Deneme

```sh
node avatar.mjs
```

Çalışma dizinine avatar.png adlı gerçek PNG koy. Bu işlem botun açık profilini değiştirir. Sana ait görsel kullanıp kadrajı kontrol et. Tek başına 5 MiB kontrolü biçimi doğrulamaz.
