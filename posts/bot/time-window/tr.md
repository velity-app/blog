---
title: "Gece yarısındaki mesaj hangi günün raporuna girer?"
description: "Günlük mesaj sayısını hesaplarken since ve until sınırlarını UTC’ye göre ayarla. İlk sayfa dolduğunda botun neden 50+ yazdığını incele."
date: 2026-12-28
updated: 2026-12-29
order: 1335
related:
  - bot/literal-search
  - bot/author-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

Günlük raporda pazartesi ve salı sayıları toplanıyor. Tam gece yarısında gönderilen mesaj bir kez sayılmalı. İki aramanın aynı sınırı paylaşması hem çift sayımı hem arada boşluk kalmasını önler.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Mesajları UTC gününe göre süz

`time-window.mjs`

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
      name: 'today',
      description: 'Count messages since midnight UTC',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'today') return
  const since = new Date().setUTCHours(0, 0, 0, 0)
  const items = await ctx.channel.messages.search({
    since,
    until: since + 86400000,
    limit: 50,
  })
  return ctx.reply(
    'Today (UTC): ' + items.length + (items.length === 50 ? '+' : ''),
  )
})

await bot.login(token)
```

## UTC ile yerel tarihini karşılaştır

```sh
node time-window.mjs
```

`/today` çalıştır ve UTC tarihini yerel tarihle karşılaştır. Ertesi gece yarısındaki mesaj sonraki aralığa aittir. Elli sonuçta sayı alt sınırdır.

## Üç zaman damgasını sınıra yerleştir

UTC’ye göre pazartesi `00:00:00.000` pazartesiye dahildir. Pazartesi `23:59:59.999` da dahildir. Salı `00:00:00.000` dışarıda kalır ve sonraki `since` olur. `until` değerini pazartesinin son milisaniyesine ayarlamak o milisaniyeyi yanlışlıkla dışarıda bırakır.

SDK milisaniye alır. `setUTCHours(0, 0, 0, 0)` zaman damgası döndürür. 86.400.000 ekleyince sonraki UTC gece yarısı bulunur. Saniye verirsen tarih yanlış çıkar.

## Yerel raporun farkını açıkla

UTC+3’te salı 01.30, UTC’ye göre hâlâ pazartesi 22.30’dur. Yanıtta saat dilimini yaz. Yerel takvim kullanacaksan iki gece yarısını da hedef saat diliminde hesapla. `50+` yerine toplam vermek için [aynı aralıkta sayfaları tara](/bots/history-iterator/). Tarama sınırına ulaşırsan bunu belirt.

## Bilgisayarın saatini değiştirmeden UTC+3 gününü doğrula

Sabit UTC+3 farkıyla 29 Aralık raporu için `day.mjs` dosyasında iki sınırı da açıkça yaz. Herhangi bir saat diliminde `node day.mjs` çalıştır.

```js
import assert from 'node:assert/strict'
const since = Date.parse('2026-12-29T00:00:00+03:00')
const until = Date.parse('2026-12-30T00:00:00+03:00')
const inside = ms => since <= ms && ms < until
assert.equal(inside(Date.parse('2026-12-28T21:00:00Z')), true)
assert.equal(inside(until - 1), true)
assert.equal(inside(until), false)
```

28 Aralık saat 21.00 UTC’deki satır, yerel takvimde 29 Aralık’ın ilk satırıdır. Ertesi gün aynı UTC saati 30 Aralık’a aittir. Rapor bölgesinde mevsime göre saat değişiyorsa iki tarih için farkı ayrı ayrı hesapla. Tam 24 saat eklediğinde yerel gece yarısını kaçırabilirsin.
