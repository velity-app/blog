---
title: "Son 10 mesajın kaçında medya var?"
description: "Dört fotoğraf içeren tek mesajı dört kez saymamak için fetchMessages sonucunu incele. Dosya sayısıyla medya içeren mesaj sayısını ayrı hesapla."
date: 2026-12-28
updated: 2026-12-29
order: 1275
related:
  - bot/older-page
  - bot/newer-page
  - bot/history-iterator
  - bot/pins
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir fotoğraf kulübü son konuşmada medyalı mesajların payını görmek istiyor. Dört fotoğraflı tek mesaj bir paylaşım sayılır. Aynı verilerde ekleri tek tek sayarsan başka bir soruyu yanıtlamış olursun.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Ek içeren mesajları say

`recent-messages.mjs`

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
      name: 'recent',
      description: 'Read a bounded history page',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'recent') return
  const items = await ctx.channel.fetchMessages({ limit: 10 })
  return ctx.reply(
    items.filter((m) => m.attachments.length).length +
      ' with media out of ' +
      items.length,
  )
})

await bot.login(token)
```

## Fotoğraf geldikten sonra sayıyı karşılaştır

```sh
node recent-messages.mjs
```

Test sohbetinde fotoğraf ve ardından `/recent` gönder. Sonuçlar yeniden eskiye gelir ve komutu içerebilir. Varsayılan sayfa 20, üst sınır 50’dir. Grupta tam okuma izni gerekir.

## Küçük bir sayfayı elle hesapla

Dört görünür satır düşün. Birinde iki fotoğraf, birinde belge, komut dahil ikisinde yalnızca metin var. Ek sayıları `[2, 1, 0, 0]`. Süzgeç iki satırı tutar ve `2 with media out of 4` çıkar. Üç dosyayı saymak için `items.reduce((n, m) => n + m.attachments.length, 0)` ile topla.

Paydada `items.length` kullan. On yalnızca istenen üst sınır. Oranı yüzdeye dönüştürmeden önce sayfanın boş olup olmadığını denetle.

## Tekrarlanan komut oranı değiştirebilir

Her yeni komut ve yanıt eski bir fotoğrafı aralığın dışına itebilir. Tutarlı karşılaştırma için iki istekte de aynı [before sınırını](/bots/older-page/) kullan. Tek bir fotoğrafçıyı inceliyorsan sorguda [yazara göre süz](/bots/author-media/).

## Örneklemi küçültmeden komutu dışarıda bırak

Kulüp komuttan **önceki** on mesajı istiyorsa sınır olarak komutun kendisini kullan. Mesajları getiren satırı şöyle değiştir.

```js
const items = await ctx.channel.fetchMessages({
  before: ctx.message.id,
  limit: 10,
})
```

Önceki on mesajın üçünde birer fotoğraf var ve en eski mesaj da fotoğraflı. Komut dahil son on mesajı alırsan iki fotoğraflı mesaj bulursun. Komutu yerelde çıkarırsan sonuç dokuzda iki olur. Önceki on mesajı istediğinde doğru oran olan onda üçü elde edersin. Boş sonuç daha eski satır dönmediğini gösterir. Reddedilen isteği ayrıca bildir.
