---
title: "Velity botunun kayıtlı komutlarını listeleme"
description: "Bot çalışırken fetchCommands ile komut adlarını al. Yeni sürümde toplam sayı aynı kalsa bile hangi komutun menüden kaybolduğunu bul."
date: 2026-12-28
updated: 2026-12-29
order: 1115
related:
  - bot/komutlar
  - bot/connection-log
tags:
  - Node.js
  - JavaScript
  - SDK
---

Yeni sürüm `/help` komutuna yanıt veriyor ama eskiden çalışan bir kısayol kayboldu. Olay dinleyicisini değiştirmeden önce botun hangi komutları kaydettiğini kontrol et. Ana süreç istekleri yanıtlarken bu listeyi alabilirsin.

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## Etkin komutları fetchCommands ile oku

`command-list.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
await bot.login(token, { receive: false })
const commands = await bot.fetchCommands()
console.log([...commands.keys()].sort())
console.log('Count', commands.size)
```

## help ve ping sırasını doğrula

```sh
node command-list.mjs
```

Yardım örneğinden sonra deneme botunda çalıştır. Sıralı olarak help ve ping bekle. Alım kapalı olduğu için doğrulama ilk istekte olur. Listeyi okumak tanımları korur.

## Sayı kadar adları da karşılaştır

İlk çalıştırmada `['help', 'ping']` ve `Count 2` gördüğünü düşün. Sürüme `venue` eklendi, ikinci sonuç `['help', 'venue']` oldu. Yalnız sayıya baksan sorun görünmezdi. Eksik ad `setCommands` çağrısına verilen listeyi incelemen gerektiğini gösterir. Çağrı bütün listeyi değiştirir.

Üç tanımı da aynı [kayıt adımına](/bots/commands/) koy. Alıcıyı yeniden başlatıp kaydın bitmesini bekle. Listeyi tekrar aldığında sırasıyla `help`, `ping` ve `venue` görmelisin.

## Kayıtlı komut neden sessiz?

Yeni bir komut gönder. Çalışan alıcının komutlara abone olduğunu ve adı bire bir eşleştirdiğini doğrula. Liste almak yalnızca okuma erişimini doğrular. Okuma hatasını başarılı ama boş bir sonuçtan ayır. Geçici bir okuma sorunu yüzünden tanımları yeniden yazma.

## Eksik komutu sürüm kontrolünde yakala

`venue` komutunu içermesi gereken sürüm için `command-list.mjs` sonuna aşağıdaki kodu ekle. Beklenen adları sınadığın sürümde tut. Beklenen ve gerçek listeyi aynı sunucudan okursan her seferinde eşleşirler.

```js
const expected = new Set(['help', 'ping', 'venue'])
const missing = [...expected].filter(name => !commands.has(name))
const unexpected = [...commands.keys()].filter(name => !expected.has(name))
console.log({ missing, unexpected })
if (missing.length || unexpected.length) process.exitCode = 1
```

Sunucuda `help`, `ping` ve `room` varsa eksik ad olarak `venue`, beklenmeyen ad olarak `room` görünür ve süreç 1 koduyla biter. Bir değişiklik yapmadan önce adın bilerek değiştirilip değiştirilmediğini kontrol et. Bu karşılaştırma yalnızca anahtarları okuduğu için açıklamalar ve seçenek türlerini ayrıca denetlemelisin.
