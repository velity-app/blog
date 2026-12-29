---
title: "Bot gönderilerinde sonraki sayfaya nasıl geçilir?"
description: "İlk beş gönderiyi tekrar almamak için ikinci sorguda nextCursor kullan. Gönderilerle yorumların paylaştığı sayfa sınırını hesaba kat."
date: 2026-12-28
updated: 2026-12-29
order: 1525
related:
  - bot/community-media
  - bot/community-replies
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir özet için ilk önizlemeden sonraki beş yayın gerekiyor. Aynı isteği tekrarlarsan ilk beş gönderi yeniden gelebilir. Devam imleci o sorgunun nereden süreceğini gösterir.

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`community-cursor.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const posts = bot.community.posts
const first = await posts.fetch({ limit: 5 })
if (first.nextCursor) {
  const second = await posts.fetch({ limit: 5, cursor: first.nextCursor })
  console.log('Second page', second.items.length)
} else console.log('End')
```

## Deneme

```sh
node community-cursor.mjs
```

Açık gönderilere erişebilen test botuyla çalıştır. Boş imleç gezinmeyi bitirir. Gönderi imlecini yorumlarda veya başka hesapta kullanma. İki yönetici dakikada 60 sayfa bütçesini paylaşır.

## Yedi gönderilik sonucu izle

Deneme boyunca yedi gönderinin görünür kaldığını düşün. `limit: 5` ile ilk sayfada A’dan E’ye kadar kayıtlar ve bir imleç gelir. İmleci değiştirmeden ilet. İkinci sayfada F ve G bulunur, `Second page 2` yazılır. İlk sayfada imleç yoksa betik yeniden sorgulamadan `End` yazar.

İlerleme noktasını ancak o sayfadaki kayıtları işledikten sonra kaydet. `authorId` değişirse yeni sorgu aç. İmleç ilk kaynağa, hesaba ve filtrelere aittir.

## Devam isteklerini hesapla

İki gönderi sayfası ve yedi gönderinin her biri için bir [yorum sayfası](/bots/community-replies/) toplam dokuz istek eder. Bir dakikada yedi tur 63 istek gerektirir ve ortak 60 sayfa sınırını aşar. Yalnızca özete seçtiğin gönderilerin yanıtlarını al. Eski sonucu eklemeden önce görünürlüğü kontrol et.
