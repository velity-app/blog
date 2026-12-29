---
title: "Sohbet geçmişinde önceki beş mesajı getirme"
description: "İlk sayfadaki en eski mesajın kimliğini before alanına ver. İki sorgu arasında yeni mesaj gelse bile aynı kayıtları tekrar almadığını kontrol et."
date: 2026-12-28
updated: 2026-12-29
order: 1285
related:
  - bot/recent-messages
  - bot/newer-page
  - bot/history-iterator
tags:
  - Node.js
  - JavaScript
  - SDK
---

Vardiya devir özeti için son beş mesajdan önceki beş mesaj gerekiyor. Arada başka biri yazabileceği için en yeni sayfayı iki kez istemek güvenilir olmaz. İkinci isteği zaten gördüğün bir mesaja bağla.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## En eski kimliği sonraki sayfanın sınırı yap

`older-page.mjs`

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
      name: 'older',
      description: 'Fetch the next older page',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'older') return
  const first = await ctx.channel.fetchMessages({ limit: 5 })
  const before = first.at(-1)?.id
  if (!before) return ctx.reply('No history')
  const older = await ctx.channel.fetchMessages({ limit: 5, before })
  return ctx.reply('Earlier messages: ' + older.length)
})

await bot.login(token)
```

## Sayfaların çakışmadığını doğrula

```sh
node older-page.mjs
```

Beşten fazla mesaj olan sohbette `/older` çalıştır. İkinci sayfa sınır mesajını içermez. İlk öğenin kimliğini kullanırsan sayfalar örtüşebilir.

## Sınırı on iki mesaj üzerinde izle

Görünür satırları gönderim sırasıyla 1’den 12’ye kadar numaralandır. Bu sayılar yalnızca örnek. İstekte SDK’nın verdiği gerçek kimliği kullan.

- İlk istek 12, 11, 10, 9, 8 döndürür. 8. satırın kimliğini sakla.
- 8’den öncesi 7, 6, 5, 4, 3 verir. 8 dahil edilmez.
- 3’ten önce yalnızca 2 ve 1 kalır. En üste 13 eklense de bu sınır sabit kalır.

İkinci istekte 12’yi kullanırsan 11’den 8’e kadar dört satır tekrarlanır.

## Yeni sayfa istemeyi ne zaman bırakmalı?

`No history` ilk sayfanın boş olduğunu söyler. `Earlier messages: 0` ise sınır bulunduğu hâlde daha eski görünür satır gelmediğini gösterir. Ekranda sırayı ters çevireceksen önce sınırı kaydet. Birçok sayfa için [sınırlı taramayı](/bots/history-iterator/) dene.

## Discord’daki 100 mesajlık sorguyu Velity’ye taşı

[Discord’un Get Channel Messages uç noktası](https://docs.discord.com/developers/resources/message#get-channel-messages) istekte en fazla 100 satır verir, varsayılanı 50’dir. [Velity SDK](https://github.com/velity-app/velity-bot-node#commands-and-resources) geçmiş sayfası başına en fazla 50, varsayılan olarak 20 satır alır. Yüzden az satır gelince duran bir döngü Velity’de ilk dolu sayfada durur.

Yüz satırlık döküm için önce 50 mesaj iste. Son kimliği saklayıp bu kimlikten önceki en fazla 50 mesajı al. Görünür 73 mesaj varsa 50 ve 23 satırlık iki sayfa bekle. Dökümü oluşturmadan önce benzersiz kimlik sayısını iki sayfanın toplamıyla karşılaştır. Fark varsa sayfa sınırı tekrarlanmış olabilir. Her hizmetin mesaj kimliklerini kendi kanalında kullan.
