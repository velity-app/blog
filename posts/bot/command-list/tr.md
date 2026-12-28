---
title: Dinleyici açmadan komutları incele
description: Yayındaki menüyü amaçladığın komut adlarıyla karşılaştır.
date: 2026-12-28
order: 1115
related:
  - bot/komutlar
  - bot/connection-log
tags:
  - Node.js
  - JavaScript
  - SDK
---

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`command-list.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const commands = await bot.fetchCommands()
console.log([...commands.keys()].sort())
console.log('Count', commands.size)
```

## Deneme

```sh
node command-list.mjs
```

Yardım örneğinden sonra deneme botunda çalıştır. Sıralı olarak help ve ping bekle. Alım kapalı olduğu için doğrulama ilk istekte olur. Listeyi okumak tanımları korur.
