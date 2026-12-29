---
title: "Velity botuyla herkese açık duyuru yayımlama"
description: "Yorumları kapalı bir duyuruyu publishPost ile paylaş. Yayın durumunu kontrol et ve 429 yanıtı alırsan yeniden denemeden önce ne kadar bekleyeceğini hesapla."
date: 2026-12-28
updated: 2026-12-29
order: 1495
related:
  - bot/retry-key
  - bot/edit-status
  - bot/community
  - bot/publish-image
tags:
  - Node.js
  - JavaScript
  - SDK
---

**Bu komut herkese açık bir gönderi yayımlayabilir.** Önce son metni oku ve bot hesabını doğrula. Örnek tek yönlü atölye duyurusu için yorumları kapatır. Katılımcılar soru soracaksa ayrı bir iletişim yolu belirt.

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Uygulama

`publish-text.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
if (process.env.PUBLISH !== 'yes') throw Error('Review the public change first')
await bot.login(token, { receive: false })
const post = await bot.publishPost({
  text: 'Workshop bulletin · test publication',
  idempotencyKey: 'workshop_bulletin_v1',
  commentsEnabled: false,
})
console.log(
  post.status === 'held_for_review' ? 'Awaiting review' : post.status,
)
```

## Deneme

İncelemeden sonra değişikliği uygulamak için POSIX kabuğunda aşağıdaki komutu çalıştır. `PUBLISH=yes` olmadan betik API çağrısından önce durur.

```sh
PUBLISH=yes node publish-text.mjs
```

Bot profiline bakmadan önce terminaldeki durumu oku. Yayımlanan duyuruda yorumların kapalı olduğunu doğrula.

## İki duyuruyu planla

Pazartesi duyurusunun tam metnini, yorum ayarını ve `workshop_bulletin_v1` anahtarını birlikte sakla. Yanıt gelmeden bağlantı koparsa aynı isteği yinele. Salının yeni programı için ayrı anahtar ve güncel metin hazırla. Pazartesinin metnini değiştirince gelen 409, ilk anahtarın farklı verilerle kullanıldığını gösterir.

`Awaiting review` başvurunun alındığını ama görünürlüğün beklemede olduğunu belirtir. Yeni yayın yapmadan önce ilk sonucu incele.

## Sıradaki yayını zamanla

İncelemedekiler dahil gönderimlerin arasını `post.publicationIntervalSeconds` ile ayarla. Aynı biçime getirildiğinde tekrarlanan metin için ayrıca 15 dakika beklenir. 429 alırsan milisaniye cinsinden `retryAfterMs` değerine uy. [Görsel eklerken](/bots/publish-image/) yükleme referansını da kaydettiğin isteğe dahil et.
