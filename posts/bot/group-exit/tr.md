---
title: "Gruptan çıkarılan bot hangi kayıtları temizlemeli?"
description: "Gruba eklenme ve gruptan çıkarılma olaylarını grup kimliğiyle izle. Bir grubun kayıtlarını silerken diğerinin zamanlanmış işlerini koru."
date: 2026-12-28
updated: 2026-12-29
order: 1195
related:
  - bot/welcome
  - bot/group-welcome
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir gösterge paneli etkinlik sırasında botu davet eden grupları sayıyor. Düzenleyici botu bir odadan çıkarıyor. Yalnızca davetleri sayarsan botun ayrıldığı oda hâlâ panelde görünür.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Bot ayrıldığında yerel kayıtları temizle

`group-exit.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Groups] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const seen = new Set()
bot.on('group_added', (c) => {
  seen.add(c.id)
  console.log(seen.size)
})
bot.on('group_removed', (c) => {
  seen.delete(c.id)
  console.log(seen.size)
})
await bot.login(token)
```

## Grup sayısının sıfıra indiğini doğrula

```sh
node group-exit.mjs
```

Botu test grubuna ekleyip çıkar. Sayı sıfıra dönmeli. Küme yalnızca başlangıçtan beri görülen katılımları izler, yetkilendirme amacıyla kullanma.

## İki odadaki sayıyı önceden hesapla

Yeni süreçte A ve B’ye katıl. Konsolda önce 1 sonra 2 görünür. B’nin kimliğini tekrar eklersen boyut 2 kalır. A’yı çıkarınca 1 olur. A’yı ikinci kez silmek sayıyı değiştirmez çünkü `Set.delete` bulunmayan anahtarları atlar.

B hâlâ etkin durumdayken süreci yeniden başlat. Küme boş başlar. B çıkarıldığında, başka gruplar botu daha önce kurmuş olsa bile günlükte 0 görebilirsin. Sayacın adı “Başlangıçtan beri gözlenen gruplar” olsun.

## Doğru odanın kayıtlarını temizle

SDK, `group_removed` öncesinde grubun mesaj yöneticisini temizleyip kanalı önbellekten çıkarır. Kendi sayaçlarını ve planlanmış duyurularını sen temizlemelisin. Bunları `c.id` ile ayır ki A’yı çıkarmak B’nin işlerini durdurmasın. Bunu [katılım duyurusundan](/bots/group-welcome/) bağımsız dene.

## Veda mesajı göndermeden bekleyen zamanlayıcıyı iptal et

Panelin her grup için bir yenileme planladığını düşün. `setTimeout` sonucunu `timers` içinde grup kimliğiyle sakla. Dinleyicileri kaydetmeden önce bu haritayı tanımla ve çıkarılma olayında `cancelRefresh(c.id)` çağır.

```js
const timers = new Map()
function cancelRefresh(id) {
  const timer = timers.get(id)
  if (timer === undefined) return
  clearTimeout(timer)
  timers.delete(id)
}
```

A ve B için kısa bir gecikmeyle yenileme planla. Süre dolmadan A için iptali iki kez çalıştır. Yalnız B yenilenmeli. Zamanlayıcıyı temizlemek henüz başlamayan işlevi durdurur. İşlem çoktan başladıysa sonucunu kullanmadan önce üyeliği yeniden kontrol et.
