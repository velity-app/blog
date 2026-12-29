---
title: "Botla sohbette sabitlenen mesajları bulma"
description: "Haftalar önce sabitlenen toplantı bağlantısını ararken tüm sohbeti taramadan fetchPinned kullan. Boş sonuç ile reddedilen isteği ayırt et."
date: 2026-12-28
updated: 2026-12-29
order: 1355
related:
  - bot/moderator-pin
  - bot/recent-messages
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

Grup güncel toplantı bağlantısını sabit tutuyor. Sonradan gelen yüzlerce mesaj bağlantıyı yakın geçmişin çok gerisine itebilir. Sabit mesaj sorgusu ne kadar geriye gidileceğini tahmin etmeden ilgili kayıtları getirir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Sohbetin sabitlenmiş mesajlarını getir

`pins.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'pins',
      description: 'List pinned items without scanning the chat',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'pins') return
  const pins = await ctx.channel.messages.fetchPinned()
  return ctx.reply(
    pins.length
      ? 'Pinned on first page: ' + pins.length
      : 'No visible pins',
  )
})

await bot.login(token)
```

## Sabitlemeyi kaldırmadan önce ve sonra sonuçları karşılaştır

```sh
node pins.mjs
```

Bir deneme mesajını sabitle ve `/pins` gönder. Kaldırıp karşılaştır. Grupta geçmiş erişimi gerekir.

## Son sayfadan daha eski bir sabitlemeyi dene

Deneme grubunda en yeni yirmi mesajdan eski bir programı sabitle. `/pins` çalıştır. `Pinned on first page: 1` bekle. Birkaç olağan mesaj gönderip tekrar çalıştır. Sayı değişmemeli. Sabitlemeyi kaldırınca asıl mesaj geçmişte dursa bile `No visible pins` bekle.

[Yakın geçmiş sayfasını](/bots/recent-messages/) yerelde süzseydin program baştan gözden kaçardı.

## Sabitleri okumak ve değiştirmek

`fetchPinned()` bir dizi döndürür ama sohbette aynı anda tek mesaj sabitlenir. Program sabitken [bir düzeltmeyi sabitle](/messaging/pin-message/). Sayı bir kalır. Değişikliği doğrulamak için mesaj kimliğini karşılaştır. Reddedilen istekle boş listeyi ayır. Botun [komutu başlatan mesajı sabitlemesi](/bots/moderator-pin/) için yönetim iznini ayrıca kontrol et.

## Yeni sabitleme ile düzenlemeyi ayırt et

Saat 09.00’da toplantı duyurusunun kimliği A, sürümü 1 olsun. 09.15’te yine tek sabit mesaj görüyorsun. Her başarılı okumada kimliği ve sürümü ayrı değerler olarak sakla.

- A ve sürüm 2, aynı mesajın daha yeni bir sürümü olduğunu gösterir. Eski saati paylaşmadan önce ayrıntıları kontrol et.
- B ve sürüm 1, başka bir mesajın sabitlendiğini gösterir. Sadece sürüme bakarsan değişimi kaçırırsın.
- Boş liste, bu sorguda görünür sabit mesaj dönmediğini gösterir. Çağrı hata verirse son başarılı kontrolün güncelliğini yitirdiğini belirt.

Her kanalın kaydını ayrı tut. [Önbellekteki mesaj nesnesinin](/bots/cache-hit/) tamamını saklarsan önceki kaydın da kendiliğinden değişebilir.
