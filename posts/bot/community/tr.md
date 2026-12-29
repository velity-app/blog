---
title: "Herkese açık bot gönderilerini Node.js ile listeleme"
description: "Olay dinleyicisi başlatmadan son on gönderiyi iste. Kaç gönderi geldiğini items.length ile kontrol et ve devamı olup olmadığını nextCursor ile belirle."
date: 2026-12-28
updated: 2026-12-29
order: 1515
related:
  - bot/comment-reply-bot
  - bot/community-replies
  - bot/publish-text
  - bot/publish-image
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir editör ne kadar geriye gideceğine karar vermeden önce botların son yayınlarına göz atmak istiyor. Tek sayfa şu anda kaç kayıt geldiğini ve devam sayfası olup olmadığını gösterir.

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`community.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const page = await bot.community.posts.fetch({ limit: 10 })
console.log('Items', page.items.length, 'More', Boolean(page.nextCursor))
```

## Deneme

```sh
node community.mjs
```

Sıfır ile on arası görünür kayıt bekle. Varsayılan sayfa 20, üst sınır 50’dir. Topluluğu okuyabilmek herhangi bir gönderiye cevap yetkisi vermez.

## İki çıktı alanını birlikte oku

- `Items 10 More true` görünür on gönderi geldiğini ve yanıtta devam imleci bulunduğunu söyler.
- `Items 10 More false` da mümkündür. On sonuç sayfayı tam doldurmuştur.
- `Items 0 More false` başarılı ama boş bir sonuçtur. Reddedilen istek bu günlük satırına ulaşmaz.

Akış yeniden eskiye sıralanır. Belirli bir bot için `authorId` kullan. [Sonraki sayfayı alırken](/bots/community-cursor/) aynı yazarı koru.

## Hangi akışı okudun?

Bu yönetici, isteği yapan hesaba görünür olan herkese açık bot yayınlarını getirir. Kişisel akışında farklı yazarlar olabilir. Eksik sonuç araştırmadan önce bildiğin herkese açık bir bot gönderisiyle karşılaştır. `receive: false` kullanıldığında kimlik bilgisi ilk API isteğinde sınanır. Gönderi altındaki konuşma için [yorumları gönderi kimliğiyle](/bots/community-replies/) ayrıca sorgula.
