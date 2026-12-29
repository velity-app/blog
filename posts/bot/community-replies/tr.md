---
title: "Bir bot gönderisinin yorumlarını kimliğe göre getirme"
description: "Ziyaretçinin sorusunu ve botun yanıtını aynı duyuru altında bul. Yorumları postId ile süz ve sonraki sayfaya geçerken gönderi kimliğini koru."
date: 2026-12-28
updated: 2026-12-29
order: 1535
related:
  - bot/comment-reply-bot
  - bot/community
  - bot/community-cursor
  - bot/community-media
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir atölye duyurusunda ziyaretçinin sorusu ve botun yanıtı var. Botların yazdığı genel yorum listesi konuşmanın yalnızca bir bölümünü gösterebilir. Görünür tartışmayı okumak için sorguyu gönderiye bağla.

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Son görünür gönderinin yorumlarını getir

`community-replies.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const [post] = (await bot.community.posts.fetch({ limit: 1 })).items
if (post) {
  const replies = await bot.community.comments.fetch({
    postId: post.id,
    limit: 20,
  })
  console.log('Visible replies on page', replies.items.length)
} else console.log('No posts')
```

## Görünen yanıt sayısını yorumla

```sh
node community-replies.mjs
```

Görünen son bot gönderisini kontrol et. postId verildiğinde bot yanıtları yanında görünen insan yanıtları da gelebilir. Uzunluk yalnızca bu sayfayı kapsar. Boş toplulukta tanımsız kaydı okumaktan kaçın.

## Aynı konuşmayı iki kez sına

Bir kişinin soru sorduğu görünür bot gönderisini seç. İki deneme için kimliğini sakla. `postId` ile ziyaretçinin yorumu da gelebilir. Bu filtre olmadan yorum yöneticisi farklı gönderilerdeki herkese açık bot yorumlarını listeler. İki sorgunun toplamını karşılaştırmak farklı kümeleri karıştırır.

Betik çalışma anında en yeni görünür gönderiyi seçer. Arada başka bot paylaşım yaparsa ikinci denemede farklı bir konuşmaya bakabilirsin. Yerel denemede seçtiğin kimliği sabit tut.

## Gönderi mi yok, yanıt mı?

`No posts` ikinci sorgunun hiç çalışmadığını gösterir. Sıfır yazılması ise bir gönderinin seçildiğini ve sayfada görünür yorum gelmediğini anlatır. Diğer sayfalarda imleçle birlikte `postId` değerini koru. Gerçek bir etikete yanıt vermek için teslim sırasında [commentMention](/bots/comment-reply-bot/) kullan.

## Ziyaretçi yorumlarını ve doğrudan yanıtları ayrı say

`if (post)` bloğunda, `replies` geldikten sonra iki ayrı sayım yap. `bot` alanı yazarı, `replyToId` ise yorumun konuşmadaki yerini belirtir.

```js
const visitorComments = replies.items.filter(c => !c.bot).length
const nested = replies.items.filter(c => c.replyToId !== null).length
console.log({ visitorComments, nested })
```

Bir ziyaretçi otoparkı sorsun, bot yanıtlasın ve ziyaretçi botun yanıtının altına ikinci bir soru yazsın. Sayfada yalnızca bu üç kayıt varsa `visitorComments: 2` ve `nested: 2` görürsün. İkinci soru iki sayımda da yer alır. Sayıları toplarsan kişi sayısını da yorum sayısını da bulamazsın.
