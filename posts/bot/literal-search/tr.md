---
title: "Botla sohbet içinde bir ifadeyi aynen arama"
description: "North Pier ile North.*Pier aramalarının neden farklı sonuç verdiğini gör. İki ayrı sorguda da bulunan mesajları kimliklerine göre tek kez say."
date: 2026-12-28
updated: 2026-12-29
order: 1315
related:
  - bot/time-window
  - bot/author-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

Vapur ekibi devir notlarında North Pier geçen yerleri arıyor. Düzenli ifadelere alışkın biri araya başka kelimeler girebilsin diye `North.*Pier` deneyebilir. Geçmiş araması bu işaretleri metin olarak okur.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Mesaj geçmişinde North Pier ifadesini ara

`literal-search.mjs`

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
      name: 'pier',
      description: 'Search messages for a literal phrase',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pier') return
  const matches = await ctx.channel.messages.search({
    query: 'North Pier',
    limit: 20,
  })
  return ctx.reply('Matches on this page: ' + matches.length)
})

await bot.login(token)
```

## Eşleşmenin hangi sayfada olduğunu kontrol et

```sh
node literal-search.mjs
```

“Meet at North Pier” gönderip `/pier` çalıştır. Sonuç yalnızca mevcut sayfayı sayar. `North.*Pier` sorgusu noktalama işaretlerini de arar. Grup aramalarını onaylanmış amaçlarla sınırla.

## Üç deneme mesajı oluştur

1. `Meet at North Pier` gönder. Aranan ifade uzun bir cümlenin içinde yer alır.
2. `North Ferry Pier` gönder. Aradaki kelime ifadeyi böler.
3. `North.*Pier` gönder. İki noktalama işareti de mesajın parçasıdır.

Başka kayıt olmayan sohbette örnek ilk satırı saymalı. Sorguyu `North.*Pier` yapıp tekrar dene. Şimdi üçüncü satır eşleşir. Sayı bir kalırken eşleşen kimlik değişebilir.

## Aynı notu iki kez sayma

İki yer adı da geçerliyse ayrı ayrı ara ve saymadan önce mesaj kimliklerini tek kümede birleştir. Bir not iki adı da içerebilir. İki sorguda aynı [zaman aralığını](/bots/time-window/) kullan. Kesin toplam gerekiyorsa dolu sayfadan sonra devam et.

## İki yer adını mesaj metnini saklamadan birleştir

İskelenin eski adı North Pier, yeni adı Blue Dock. Boş bir deneme sohbetine her ad için bir mesaj ve “North Pier is now Blue Dock” yazan bir duyuru gönder. İlk aramayı ve yanıtı şu kodla değiştir.

```js
const ids = new Set()
const until = Date.now()
for (const query of ['North Pier', 'Blue Dock']) {
  const page = await ctx.channel.messages.search({ query, until, limit: 20 })
  for (const row of page) ids.add(row.id)
}
return ctx.reply('Distinct messages in sample: ' + ids.size)
```

İki sorgu da ikişer mesaj bulur ama birleşimde üç mesaj vardır. Sorgulardan biri sınıra ulaşırsa sonuç yalnızca bir örneklemdir. İki istek arasına giren yeni bir duyuru tek tarafta sayılmasın diye üst zaman sınırını ikisinden önce belirle.
