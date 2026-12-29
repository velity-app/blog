---
title: "Bot menüsünden seçilen konuma göre yol tarifi gönder"
description: "Parkı seçene doğu kapısını, iskeleyi seçene buluşma noktasını göster. Menüde görünen ad değişse de values.choice ile seçimi doğru yorumla."
date: 2026-12-28
updated: 2026-12-29
order: 1125
related:
  - bot/butonlar
  - bot/multi-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

Cumartesi sahilde iki ekip buluşacak. Fotoğrafçılar parkın doğu kapısını, kanocular ikinci iskeleyi arıyor. Herkese yer adı yazdırmak yerine iki hedefi gösterip seçilen yerin tarifini gönder.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Tek seçimi yol tarifiyle eşleştir

`single-select.mjs`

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
      name: 'venue',
      description: 'Route a single-choice menu',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'venue') return
  return ctx.reply('Meeting point', {
    components: [
      {
        type: 'select',
        custom_id: 'venue',
        label: 'Where?',
        options: [
          { id: 'park', label: 'Park' },
          { id: 'pier', label: 'Pier' },
        ],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'select' || c.custom_id !== 'venue') return
  if (c.values.choice === 'park') return c.reply('East gate')
  if (c.values.choice === 'pier') return c.reply('Dock 2')
})
await bot.login(token)
```

## Park için giriş bilgisini kontrol et

```sh
node single-select.mjs
```

`/venue` gönderip Park seç ve onayla. Doğu kapısı görünmeli. Varsayılan seçim sayısı birdir. Eylem kimliğini seçenek kimliklerinden ayrı tut.

## Pier seçimini karttan yanıta kadar izle

Menüden `select` türünde etkileşim gelir. Hangi satıra dokunursan dokun `custom_id` alanı `venue` olur. `pier` ile `park` ayrımını `values.choice` sağlar. Pier için ikinci koşul `Dock 2` döndürür. Etiketi “İskele” yaparsan bu koşul çalışmaya devam eder.

Üçüncü seçenek olarak `{ id: 'cafe', label: 'Kafe' }` ekle. Karşılık gelen koşulda `Terrace entrance` döndür. Yeni kart gönder. Sohbetteki eski kart kendi seçeneklerini korur.

## Yalnız bir satır yanıt veriyorsa

Çalışan satır etkileşimlerin bota ulaştığını gösterir. Yanıt vermeyen seçeneğin kimliğini koddaki değerle büyük küçük harf dahil karşılaştır. Eski bir kimliği kaldırdıysan hiçbir koşul eşleşmediğinde kullanıcıdan `/venue` komutunu yeniden açmasını iste. İki hedef için [çoklu seçime geç](/bots/multi-select/).

## Menüyle yol tarifini birlikte güncelle

Bir gönüllü seçeneklere kafeyi ekleyip yanıtı unutmuş olsun. Seçeneklerle tarifleri dinleyicilerin üstünde tek listede tut. Bileşenin `options` alanına `places.map(({ id, label }) => ({ id, label }))` ver. Böylece menüye yalnızca gereken iki alanı gönderirsin.

```js
const places = [
  { id: 'park', label: 'Park', directions: 'East gate' },
  { id: 'pier', label: 'Pier', directions: 'Dock 2' },
  { id: 'cafe', label: 'Café', directions: 'Terrace entrance' },
]
```

Etkileşim türünü ve kimliğini denetledikten sonra `const stop = places.find(p => p.id === c.values.choice)` ile durağı bul ve `return c.reply(stop?.directions ?? 'Open /venue again')` yaz. Kafeyi listeden kaldırıp eski kartı tekrar dene. Eski seçenek artık kullanıcıyı güncel menüye yönlendirir.
