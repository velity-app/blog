---
title: Sohbeti taramadan sabitlenenleri bul
description: "Velity sohbet geçmişini baştan taramadan sabit mesajları oku. Sabitleme ve kaldırma işlemlerini, eksik erişimi ve sabitlenen mesajı değiştirmeyi dene."
date: 2026-12-28
updated: 2026-12-29
order: 1355
related:
  - bot/moderator-pin
  - bot/recent-messages
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

Grup güncel toplantı bağlantısını sabit tutuyor. Sonradan gelen yüzlerce mesaj bağlantıyı yakın geçmişin çok gerisine itebilir. Sabit mesaj sorgusu ne kadar geriye gidileceğini tahmin etmeden ilgili kayıtları getirir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`pins.mjs`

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
      name: 'pins',
      description: 'List pinned items without scanning the chat',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pins') return
  const pins = await ctx.channel.messages.fetchPinned()
  return ctx.reply(
    pins.length
      ? 'Pinned on first page: ' + pins.length
      : 'No visible pins',
  )
})

await bot.login(token)
```

## Deneme

```sh
node pins.mjs
```

Bir deneme mesajını sabitle ve `/pins` gönder. Kaldırıp karşılaştır. Grupta geçmiş erişimi gerekir.

## Son sayfadan daha eski bir sabitlemeyi dene

Deneme grubunda en yeni yirmi mesajdan eski bir programı sabitle. `/pins` çalıştır. `Pinned on first page: 1` bekle. Birkaç olağan mesaj gönderip tekrar çalıştır. Sayı değişmemeli. Sabitlemeyi kaldırınca asıl mesaj geçmişte dursa bile `No visible pins` bekle.

[Yakın geçmiş sayfasını](/bots/recent-messages/) yerelde süzseydin program baştan gözden kaçardı.

## Sabitleri okumak ve değiştirmek

`fetchPinned()` bir dizi döndürür ama sohbette aynı anda tek mesaj sabitlenir. Program sabitken [bir düzeltmeyi sabitle](/messaging/pin-message/). Sayı bir kalır. Değişikliği doğrulamak için mesaj kimliğini karşılaştır. Reddedilen istekle boş listeyi ayır. Botun [komutu başlatan mesajı sabitlemesi](/bots/moderator-pin/) için yönetim iznini ayrıca kontrol et.
