---
title: "Geri çekilen mesajı botun destek kuyruğundan kaldır"
description: "Metnine artık erişemediğin soruyu message_delete olayıyla kuyruktan çıkar. Düzenlenen bir sorunun ise sıradaki yerini korumasını sağla."
date: 2026-12-28
updated: 2026-12-29
order: 1225
related:
  - bot/message-edit
  - bot/cache-hit
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir destek kuyruğu son soruları işaretliyor. Gönderen mesajı geri çektiğinde ilk metne artık ulaşılamasa bile ilgili işaret kalkmalı. Kaydı bulmak için kanal ve mesaj kimlikleri yeterli.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Destek taleplerini mesaj kimliğiyle izle

`message-delete.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Messages, Intents.MessageDeletes],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const recent = new Set()
bot.on('message', (m) => {
  recent.add(JSON.stringify([m.channel.id, m.id]))
  if (recent.size > 200) recent.delete(recent.values().next().value)
})
bot.on('message_delete', (m) => {
  recent.delete(JSON.stringify([m.channel.id, m.id]))
  console.log(recent.size)
})
await bot.login(token)
```

## Deneme talebini geri çekip kuyruğu incele

```sh
node message-delete.mjs
```

Deneme mesajı gönderip geri çek. Kümeden işareti düşer. Önbellekte olmayan eski mesajı silmek değişiklik yapmaz. Örnek yalnızca yakın tarihli 200 işareti tutar.

## Aynı soruyu iki kez gönder

Sessiz bir deneme sohbetine iki kez “Nerede?” gönder. Metin aynı, kimlikler farklıdır. İlk mesajı geri çek. Sadece bu iki kayıt varsa günlükte önce `1` görmelisin. İkinciyi geri çekince `0` bekle. Anahtar olarak metin kullansaydın iki soru birleşirdi.

SDK dinleyiciyi çağırmadan önce silinen mesajı kendi önbelleğinden çıkarır. Örnekteki `recent` kümesi senin uygulamana aittir. Buradan kayıt kaldırmak ayrı bir adımdır.

## Sayı değişmiyorsa

201. farklı mesaj tüm sohbetler arasındaki en eski işareti çıkarır. O eski mesajı daha sonra silmek sayıyı tekrar düşürmez. Nedenini görmek için `recent.delete(key)` sonucundaki mantıksal değeri incele. Destek aracında aynı anahtara bağlı hatırlatmayı da iptal et. Düzeltilen sorunun sırasını korumak için [düzenlemeleri](/bots/message-edit/) ayrı işle.

## SDK ilk metni unutunca silme işlemini sına

İki önbelleğin sınırı farklı. Yüzlerce mesaj göndermek yerine farkı çevrimdışı dene. `delete.mjs` dosyasında SDK’nın yoğun bir kanaldaki en eski mesajı unuttuğunu ama uygulamanın işareti hâlâ tuttuğunu varsay.

```js
import assert from 'node:assert/strict'
const key = (room, id) => JSON.stringify([room, id])
const open = new Set([key('A', '42'), key('B', '42')])
assert.equal(open.delete(key('A', '42')), true)
assert.equal(open.delete(key('A', '42')), false)
assert.equal(open.size, 1)
assert.ok(open.has(key('B', '42')))
```

`node delete.mjs` çalıştır. İlk silme, metin bulunmasa da başarılı olur. İkincisi hiçbir şeyi değiştirmez. Son sayı A’nın işaretini temizlerken B’nin korunduğunu gösterir. Gerçek grupta silme olayını beklemeden önce [okuma iznini](/groups/bot-permissions/) denetle.
