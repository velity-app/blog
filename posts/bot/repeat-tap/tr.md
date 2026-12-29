---
title: "Katıl düğmesine iki kez basılınca çift kaydı önleme"
description: "Aynı kişinin aynı karta ikinci dokunuşunu sohbet, mesaj ve kullanıcı kimlikleriyle tanı. Bot yeniden başladığında kayıtların neden kaybolduğunu gör."
date: 2026-12-28
updated: 2026-12-29
order: 1165
related:
  - bot/retry-key
  - bot/butonlar
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bağlantısı yavaş bir katılımcı Join düğmesine dokunuyor. Onay gelmeden bir kez daha basıyor. İletim tekrarları doğru yönetilse bile iki ayrı etkileşim oluşabilir. Hangisi kontenjanı azaltmalı?

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Her kartın katılım kayıtlarını izle

`repeat-tap.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Commands, Intents.Interactions],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'rsvp',
      description: 'Make a repeated RSVP harmless',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'rsvp') return
  return ctx.reply('Meetup', {
    components: [{ type: 'button', custom_id: 'join', label: 'Join' }],
  })
})
const joined = new Set()
bot.on('interaction', (c) => {
  if (c.type !== 'button' || c.custom_id !== 'join') return
  const key = JSON.stringify([c.channel.id, c.message.id, c.user.id])
  const known = joined.has(key)
  joined.add(key)
  if (joined.size > 500) joined.delete(joined.values().next().value)
  return c.reply(known ? 'Already on the list' : 'Added for this demo')
})
await bot.login(token)
```

## İki kez katılmayı dene ve başka karta geç

```sh
node repeat-tap.mjs
```

Aynı kartta iki kez Join seçip yeni kartı dene. İlk iki dokunuş aynı anahtarı kullanır. Sınırlı bellek örneği yeniden başlatılınca veya kayıt çıkarılınca unutur. Gerçek rezervasyonlarda kalıcı benzersizlik kısıtı kullan.

## Üç kayıt denemesini izle

1. Ada A kartına dokunur. Kanal, ileti ve kullanıcı kimliklerinden yeni bir anahtar oluşur. `Added for this demo` yanıtını görür.
2. Ada tekrar A’ya dokunur. Aynı anahtar `Already on the list` döndürür. Bora’nın kullanıcı kimliği farklı olduğu için o hâlâ katılabilir.
3. Aynı buluşma için tekrar `/rsvp` gönder. İleti kimliği değiştiğinden Ada B kartından da katılabilir.

Kontrol ve ekleme ilk ağ beklemesinden önce gerçekleşir. Aralarına yavaş bir sorgu koyarsan iki işlem aynı yeri boş görebilir.

## Rezervasyon hangi kapsamda tekil olmalı?

501. farklı anahtar en eskisini çıkarır. Gerçek buluşmada her kartı sabit bir etkinlik kimliğine bağla. Depolamada etkinlik ve kullanıcı çiftini benzersiz tut. Rezervasyonu ve kontenjan değişikliğini birlikte kaydet, sonra onay gönder. [Yanıtı yeniden göndermen gerekirse](/bots/retry-key/) kontenjana dokunmadan önce kaydı oku.

## Son yere iki kişi aynı anda başvurursa ne olur?

Etkinlik ve kullanıcı çiftini benzersiz tutmak Ada’nın iki kez yazılmasını önler. Oysa son koltuk için Ada ve Bora ayrı ayrı kayıt açabilir. Kapasiteyi bir boş yer ve iki farklı kullanıcıyla ayrıca sına.

1. Tek veritabanı işlemi içinde önce mevcut rezervasyonu ara. Yalnızca kalan sayı pozitifse bir yer düş. Kayıt eklenemezse yer sayısındaki değişikliği de geri al.
2. İki isteği birlikte çalıştır. Tek onay, bir doluluk yanıtı ve sıfır boş koltuk bekle.
3. Salon dolduktan sonra yer alan kişinin isteğini tekrarla. Önceki onayını görmeli. Mevcut kayda bakmadan kapasiteyi denetlersen ona yanlışlıkla salonun dolu olduğunu söylersin.

Yanıtı kayıtlı sonuca göre oluştur. Sohbet mesajı gönderilemedi diye onaylanmış koltuğu kendiliğinden boşa çıkarma.
