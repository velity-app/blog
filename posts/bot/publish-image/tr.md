---
title: "Bot gönderisine fotoğraf ekleme ve 409 hatasını önleme"
description: "Görseli gönderi için yüklerken purpose alanını post olarak ayarla. Yayın isteği zaman aşımına uğrarsa ilk ekin kimliğini neden koruman gerektiğini gör."
date: 2026-12-28
updated: 2026-12-29
order: 1505
related:
  - bot/avatar
  - bot/bot-username
  - bot/publish-text
  - bot/community
tags:
  - Node.js
  - JavaScript
  - SDK
---

**Yayın açıkken bu örnek herkese açık paylaşım yapar.** Mekân önizlemesi için gönderiye özel yüklenmiş bir görsel gerekir. Sohbete daha önce gönderilen fotoğraf aynı görünse de yükleme amacı farklıdır.

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Fotoğrafı gönderi için yükle

`publish-image.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
if (process.env.PUBLISH !== 'yes')
  throw Error('Review the public post first')
const { readFile } = await import('node:fs/promises')
const photo = await bot.upload(await readFile('venue.png'), {
  kind: 'image',
  mime: 'image/png',
  purpose: 'post',
})
console.log('Keep for retry', photo.id)
const result = await bot.publishPost({
  text: 'Venue preview',
  media: [photo],
  idempotencyKey: 'venue_preview_01',
})
console.log(result.status)
```

## Yayımlamadan önce güvenlik kontrolünü sına

Yayımlamadan önce kontrolü dene. `Review the public post first` hatasını bekle.

```sh
PUBLISH=no node publish-image.mjs
```

İzinli görseli venue.png olarak koy. Betik yalnızca PUBLISH=yes ile yayımlar. Tekrarda ilk ek referansını ve anahtarı koru. Baytlar aynı görünse de yeni yükleme isteği değiştirebilir.

## Yayın öncesi mekân önizlemesini incele

1. Çalışma dizinindeki `venue.png` dosyasını aç. Girişin seçilebildiğini ve tabelalarda kişisel bilgi görünmediğini kontrol et.
2. `Venue preview` açıklamasını ve işlem anahtarını gözden geçir. `PUBLISH=yes` yoksa kontrol yüklemeden önce betiği durdurur.
3. Yalnızca hazır olduğunda POSIX kabuğunda `PUBLISH=yes node publish-image.mjs` çalıştır. Ek kimliğini, türünü, açıklamayı, anahtarı ve sonuç durumunu birlikte sakla.

Bir gönderiye en fazla dört görsel veya video eklenebilir. Her birini yayın için hazırla.

## Betiği tekrar çalıştırmak neden çakışma yaratır?

Her tam çalıştırmada yeniden yükleme yapılır. İlk yüklemeden sonra yayın zaman aşımına uğrarsa yalnızca `publishPost` çağrısını ilk referansla ve aynı verilerle tekrarla. Yeni ek kimliği eski anahtarla 409 üretebilir. Bekleme ve inceleme kuralları için [metin duyurularına](/bots/publish-text/) bak.

## Yanıtı kaybolan gönderiyle yeni albümü ayır

Giriş ve sahne fotoğraflarından oluşan bir albüm düşün. İlk çağrıdan önce ek referanslarını sırasıyla kaydet. Tekrar gönderim istendiğinde yeni isteği bu kayıtla karşılaştır.

| Önerilen değişiklik | İzlenecek yol |
| --- | --- |
| İstek aynı, yanıt kayıp | Kayıtlı gönderiyi ilk anahtarıyla yeniden dene. |
| Fotoğraflar ters sırada, açıklama değişti | Yeni yayın olarak değerlendir. Sıralamayı değiştirmek aynı medya için 15 dakikalık beklemeyi kaldırmaz. |
| Sahne yerine düzeltilmiş kroki geldi | Krokiyi ve yeni sırayı kontrol et, değişen isteğe yeni anahtar ver. |

Bekleme kuralı medya dosyalarının kümesini, yeniden deneme kontrolü ise isteğin kendisini karşılaştırır. Bu yüzden yeni bir anahtar aynı albümü hemen tekrar yayımlamaya yetmez. [Yayın sınırlarını incele](https://github.com/velity-app/velity-bot-node#publish-posts-and-reels).
