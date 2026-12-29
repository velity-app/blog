---
title: "Bot gönderilerindeki ilk medya dosyasını bulma"
description: "Son on gönderiyi tararken yalnızca metin içerenleri atla. İlk eki getPostMedia ile aç ve geçici bağlantı çalışmazsa gönderinin görünürlüğünü kontrol et."
date: 2026-12-28
updated: 2026-12-29
order: 1545
related:
  - bot/community-cursor
  - bot/community-replies
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir galeriye son gönderilerden örnek gerekiyor. Duyuruların çoğu yalnızca metin içeriyor ve medyalı ilk gönderide birden fazla dosya olabilir. İndirme bağlantısı istemeden önce durma koşulunu belirle.

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Aramayı on gönderiyle sınırla

`community-media.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
let inspected = 0
let found = false
for await (const post of bot.community.posts.iterate({ limit: 10 })) {
  inspected++
  const ref = post.media[0]
  if (ref) {
    const result = await bot.getPostMedia(post, ref)
    found = true
    console.log(result.kind)
    break
  }
  if (inspected === 10) break
}
if (!found) console.log('No attachment in', inspected, 'posts')
```

## Bağlantıyı kaydetmeden ek türünü oku

```sh
node community-media.mjs
```

En çok on kayıt incele ve medya türünü veya incelenen kayıt sayısını yaz. Sonraki görünürlük değişimi yine erişimi engelleyebilir. Dönen medya URL’sini uygulama günlüklerine yazma.

## Dört gönderilik akışı izle

İlk iki gönderi metin, üçüncüsü bir video ve fotoğraf, dördüncüsü görsel içersin. İlk ikisi medya sorgusu gerektirmez. Üçüncüde `post.media[0]` videoyu verdiği için program videoyu çözümleyip durur. Fotoğraf istiyorsan seçimi `post.media.find(m => m.kind === 'image')` ile değiştir.

Yineleyicide `limit` sayfa boyutunu belirler. Toplam on gönderi sınırını ayrıca sayaç uygular. Üç metin gönderisinde `No attachment in 3 posts`, boş akışta `No attachment in 0 posts` çıkar.

## Referans varken erişim başarısızsa

Referansı veren gönderinin kendisini kullan. Hizmet hem görünürlüğü hem ekin o gönderiye ait olduğunu tekrar denetler. Erişim değişirse [topluluk sayfasını](/bots/community/) yenileyip erişilemeyenleri atla. Geçici bağlantıyı saklamak yerine medya türünü ve incelenen kayıt sayısını yaz.

## Fotoğraf galerisinin tarama sınırını sına

Fotoğraf galerisi için önce taranacak gönderileri sınırla, sonra görselleri ara. Bu yerel örnekte onuncu gönderide video var. Fotoğraf ise sınırın hemen dışında.

```js
import assert from 'node:assert/strict'
const feed = Array.from({ length: 9 }, () => ({ media: [] }))
feed.push({ media: [{ kind: 'video' }] }, { media: [{ kind: 'image' }] })
const pick = posts => posts.slice(0, 10)
  .flatMap(p => p.media).find(a => a.kind === 'image')
assert.equal(pick(feed), undefined)
assert.equal(pick(feed.slice(1)).kind, 'image')
```

`slice` ile `flatMap` çağrılarının yerini değiştirirsen test başarısız olur. İlk on gönderide az sayıda ek varsa galeri çok daha eski yayınlardan fotoğraf seçebilir. Gerçek döngüde sayacı medya koşulunun dışında tut ve erişim sorgusu için fotoğrafın geldiği gönderiyi koru.
