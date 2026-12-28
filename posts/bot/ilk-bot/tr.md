---
title: Yanıt veren ilk botunu kur
description: Node.js SDK’sını kur ve deneme sohbetinde yanıt süresini ölç.
date: 2026-12-28
order: 4
related:
  - groups/add-bot
  - groups/bot-permissions
  - bot/komutlar
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

## Test botunu hazırla

Bot API erişimi açık bir hesapta **Ayarlar → Bot** üzerinden test botu oluştur. Tek seferlik anahtarı güvenli bir yere kaydet. Çalıştıracağın sürece `VELITY_BOT_TOKEN` ortam değişkeni olarak ver. Koda veya sohbete yapıştırma.

## Paketi kur

Node.js 22.14 veya üstünde boş bir dizinde çalıştır.

```sh
npm init -y
npm install velity
```

## Komutu tanımla

`first-bot.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    { name: 'ping', description: 'Build a working ping bot', options: [] },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ping') return
  const start = Date.now()
  await ctx.reply(last === undefined ? 'pong' : 'pong · ' + last + ' ms')
  last = Date.now() - start
})
/** @type {number | undefined} */
let last
await bot.login(token)
```

## Yanıtı kontrol et

```sh
node first-bot.mjs
```

Özel sohbette botu başlat. İki kez `/ping` gönder. Her komut, **önceki** gönderimin süresiyle bir pong üretmeli. İlk yanıtta ölçüm yoktur. Komut görünmüyorsa ağ geçidi erişimini ve tek dinleyici çalıştığını doğrula. Ctrl+C ile durdur.
