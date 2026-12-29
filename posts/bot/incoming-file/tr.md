---
title: "Bot gelen mesajdaki belgeyi nasıl bulur?"
description: "Fotoğraftan sonra eklenen belgeyi dosya türüne göre seç. Mesajı işleyen fonksiyon bitmeden getMedia çağırmanın neden önemli olduğunu gör."
date: 2026-12-28
updated: 2026-12-29
order: 1475
related:
  - bot/text-file
  - bot/two-files
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir teslim botunun kapak fotoğrafından sonra gelen belgeyi bulması gerekiyor. İlk ek ve ilk dosya farklı konumlarda olabilir. Erişim istemeden önce türe göre seçim yap.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Mesaj işlenirken dosyaya eriş

`incoming-file.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message', async (m) => {
  const file = m.attachments.find((a) => a.kind === 'file')
  if (!file) return
  const media = await bot.getMedia(m.event, file)
  console.log(media.kind)
})
await bot.login(token)
```

## Gelen belgenin türünü kontrol et

```sh
node incoming-file.mjs
```

İzinli sohbete bir belge gönder. Yalnızca medya türü yazılmalı. Dönen URL’yi kaydetme. Kopyalanmış olay veya gecikmiş çağrı aktif teslim bilgisini yeniden kullanamaz.

## Üç ek düzeni dene

Yalnızca fotoğraf gönder. İşleyici medya istemeden döner. Fotoğrafın arkasına bir belge ekle. `find` fotoğrafı atlar ve günlükte `file` görünür. Son olarak [iki belgeyi birlikte gönder](/bots/two-files/). `find` ilk eşleşmede durduğu için tek satır bekle.

İkisini de incelemek için `for...of` döngüsünde dosya dışındaki türleri atla. Her sorguyu dinleyici içinde bekle. Sonuçları bağlantılarını yazdırmadan yerelde say.

## Arka plan işi neden erişimi kaybeder?

SDK teslim sırasında özgün `m.event` nesnesini teslim bilgisiyle eşleştirir. `{ ...m.event }` gibi bir kopya bu bağı taşımaz. Zamanlayıcı da dinleyici bittikten sonra çalışabilir. Dosyayı etkin işleyicide çözümle. Herkese açık gönderi için ayrı [gönderi medyası sorgusunu](/bots/community-media/) kullan.

## Erişim istemeden önce belgeleri say

Bir burs başvurusunda tek belge istendiğini düşün. Hangi belgenin geçerli olduğuna botun karar vermemesi için dinleyiciyi aşağıdakiyle değiştir.

```js
bot.on('message', async m => {
  const docs = m.attachments.filter(a => a.kind === 'file')
  if (docs.length !== 1) {
    console.log('Document count', docs.length)
    return
  }
  const media = await bot.getMedia(m.event, docs[0])
  console.log('Received', media.kind)
})
```

Bir fotoğraf ve iki form geldiğinde ekranda `2` görürsün, medya isteği yapılmaz. Fotoğrafın yanında tek form varsa sorguya geçilir. Tür kontrolünden yalnızca ekin bir belge olduğunu öğrenirsin. Başvuru için PDF gerekiyorsa kaydı tamamlamadan önce dosyanın kendisini doğrula.
