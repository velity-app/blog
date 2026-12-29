---
title: "Velity botunun profil fotoğrafını Node.js ile değiştirme"
description: "PNG logonu setAvatar ile botun profiline yükle. Sohbet listesinde kenarlar kesiliyorsa simgenin çevresindeki boşluğu ayarlayıp tekrar dene."
date: 2026-12-28
updated: 2026-12-29
order: 1485
related:
  - bot/publish-image
  - bot/bot-username
tags:
  - Node.js
  - JavaScript
  - SDK
---

Mekân logosu tasarım dosyasında net görünürken sohbet listesinde yazısı okunmayabilir. Herkese açık botta kullanmadan önce ortada tek simge bulunan bir sürüm dene. Geri dönmek istiyorsan eski görseli ayrıca sakla.

[Test botunu](/bots/first-bot/) hazırla. Bu örnek olay dinlemeyi başlatmadan API isteği yapar.

## PNG dosyasını kontrol edip setAvatar çağır

`avatar.mjs`

```js
import { Client } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [] })
if (process.env.UPDATE_AVATAR !== 'yes') throw Error('Review the public change first')
await bot.login(token, { receive: false })
const { readFile } = await import('node:fs/promises')
const png = await readFile('avatar.png')
if (!png.length || png.length > 5 * 1024 * 1024)
  throw Error('Check PNG size')
await bot.setAvatar(png, 'image/png')
```

## Logoyu deneme botunda değiştir

İncelemeden sonra değişikliği uygulamak için POSIX kabuğunda aşağıdaki komutu çalıştır. `UPDATE_AVATAR=yes` olmadan betik API çağrısından önce durur.

```sh
UPDATE_AVATAR=yes node avatar.mjs
```

Çalışma dizinine avatar.png adlı gerçek PNG koy. Bu işlem botun açık profilini değiştirir. Sana ait görsel kullanıp kadrajı kontrol et. Tek başına 5 MiB kontrolü biçimi doğrulamaz.

## Profili değiştirmeden dosyayı denetle

Aynı terminalde `node -p "process.cwd()"` çalıştır. Betik başka bir dizinde olsa bile göreli yollar buradan başlar. Bayt sayısı için `node -p "require('node:fs').statSync('avatar.png').size"` kullan. İki komut da Velity’ye bağlanmaz.

5 MiB tam 5.242.880 bayttır. Boş dosya veya sınırı bir bayt aşan dosya yerel kontrolden geçmez. Görseli açıp PNG olarak dışa aktarıldığını doğrula. JPEG dosyasını yeniden adlandırmak içeriğini değiştirmez.

## Herkese açık sonucu kontrol et

Betiği çalıştırmadan önce [botun kullanıcı adını](/bots/bot-username/) doğrula. Güncellemeden sonra hem profili hem küçük sohbet satırını incele. Kenarlar kesiliyorsa kaynak görselde simgenin çevresine boşluk ekleyip tekrar dışa aktar.

## Yanlış uzantılı görseli yüklemeden yakala

`setAvatar` satırından hemen önce bu kontrolü ekle. PNG dosyası sekiz baytlık bir imzayla başlar. Böylece sık yapılan bir dışa aktarma hatasını ağ isteği göndermeden yakalarsın.

```js
const signature = Buffer.from('89504e470d0a1a0a', 'hex')
if (!png.subarray(0, 8).equals(signature)) {
  throw Error('Export the logo as PNG')
}
```

Ayrı bir dosyada yalnızca okuma işlemini ve bu kontrolü çalıştır. `avatar.png` adını verdiğin bir JPEG kopyası `Export the logo as PNG` hatasıyla durmalı. Yarım kalmış bir PNG bu kontrolü geçebilir. Dışa aktardığın dosyayı açıp şeffaf köşeleri hem açık hem koyu zeminde incele.
