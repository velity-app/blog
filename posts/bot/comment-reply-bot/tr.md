---
title: "Yorumda etiketlenen bot aynı gönderide nasıl yanıt verir?"
description: "commentMention olayıyla gelen gönderide kaç medya dosyası olduğunu hesapla. Sonucu sorunun sorulduğu yerde herkese açık bir yanıtla paylaş."
date: 2026-12-28
updated: 2026-12-29
order: 1265
related:
  - bot/community-replies
  - bot/community
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir fotoğraf günlüğünü inceleyen kişi kaç dosya eklendiğini soruyor. Etiketleme olayı sorunun ait olduğu gönderiyi zaten taşıyor. Bu gönderinin medyasını saymak yazarın son yüklemesi hakkında yanlışlıkla yanıt vermeyi önler.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## commentMention olayını işle

`comment-reply-bot.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Comments] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('commentMention', (c) =>
  c.send('Media items in this post: ' + c.post.media.length),
)
await bot.login(token)
```

## Yanıttaki ek sayısını doğrula

```sh
node comment-reply-bot.mjs
```

Erişilebilir açık gönderi altında botu etiketle. Yanıttaki ek sayısını kontrol et. Gönderimde görünürlük tekrar denetlenir. Yorum etiketi dizide bir yanıta izin verir, özel sohbete erişim sağlamaz.

## Aynı yazarın iki gönderisini dene

Herkese açık bir metin gönderisiyle iki fotoğraflı başka bir gönderi kullan. Her birinin altındaki yorumda botu etiketle. İlgili dizilerde `Media items in this post: 0` ve `Media items in this post: 2` bekle. Ek yorumlar sayıyı artırmamalı. Sayı `c.post.media.length` alanından gelir.

Hem sayıyı hem kısa bir açıklamayı vereceksen `c.send` çağrısından önce ikisini birleştir. Etiketleme tek yanıt hakkı tanır.

## Etiket geldi ama yanıt gönderilemedi

İlk gönderinin hâlâ erişilebilir olup olmadığını ve başka bir dinleyicinin yanıt verip vermediğini kontrol et. Bot çalışırken görünürlük değiştiyse burada dur. Yanıtı başka bir konuşmaya taşıma. Mevcut tartışmayı ayrıca okumak için [topluluk yanıtları örneğine](/bots/community-replies/) bak.

## Yorumu kopyalamadan belirli bir soruyu yanıtla

Bir ziyaretçi tek video içeren gönderide botu etiketliyor. İlk yanıt bir sayı veriyor. Ek bulunmayan gönderiyle tek ekli gönderiyi daha açık anlatmak için dinleyiciyi şu sürümle değiştir.

```js
bot.on('commentMention', c => {
  const count = c.post.media.length
  if (!count) return c.send('This post has no media attachments.')
  return c.send(count === 1 ? 'One media attachment.' : count + ' media attachments.')
})
```

Bir metin gönderisi, tek video ve iki fotoğraflı bir gönderiyle dene. Üç farklı cümle görmelisin. Bunun için dosya indirmeye veya ziyaretçinin sözlerini tekrarlamaya gerek yok. Kullanıcı fotoğrafın içinde ne olduğunu soruyorsa ek sayısı bu soruyu yanıtlayamaz. Bu sınırı [botun profilinde](/bots/bot-username/) belirt.
