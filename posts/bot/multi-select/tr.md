---
title: "Bot menüsünde tam iki seçim nasıl zorunlu tutulur?"
description: "Üç atölyeden ikisini seçtirmek için minValues ve maxValues ayarlarını birlikte kullan. Yanıtta iki tercihi de values.choices dizisinden al."
date: 2026-12-28
updated: 2026-12-29
order: 1135
related:
  - bot/butonlar
  - bot/single-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir atölyede üç dal var ve herkes iki oturuma katılabiliyor. Bot tek yanıt okursa katılımcı iki konu seçmesine rağmen programın yalnızca yarısını kaydedebilir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Menünün iki sınırını da ikiye ayarla

`multi-select.mjs`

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
      name: 'topics',
      description: 'Collect two workshop interests',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'topics') return
  return ctx.reply('Workshop', {
    components: [
      {
        type: 'select',
        custom_id: 'pair',
        label: 'Pick two',
        minValues: 2,
        maxValues: 2,
        options: ['art', 'code', 'design'].map((id) => ({
          id,
          label: id,
        })),
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type === 'select' && c.custom_id === 'pair')
    return c.reply('Selected: ' + c.values.choices.join(' + '))
})
await bot.login(token)
```

## İki konu seçip gönder

```sh
node multi-select.mjs
```

`/topics` içinde iki konu seç. Yanıtın iki kimliği de içerdiğini doğrula. Üçüncü seçim sınır dışıdır. Sonraki menün tek seçenekli olsa da choices dizisini kullanabilirsin.

## Üç ikiliyi de dene

Önce art ile code, ardından art ile design, son olarak code ile design seç. Her yanıtta iki adı da kontrol et. `join(' + ')` diziyi okunur hâle getirir. Sonradan sayım yapacaksan dizinin kendisini sakla.

Bir veya iki oturuma izin vermek için yalnızca `minValues` değerini 1 yap. Tek seçimde dizi bir öğe taşır. Yeni konu eklesen bile iki oturum sınırı sürdükçe `maxValues` 2 kalsın. Menü en fazla on seçenek alır.

## Aynı birleşimi tek grupta say

Popülerlik raporunda anahtarı `[...c.values.choices].sort().join('+')` ile üret. Art ve code hangi sırayla gelirse gelsin özgün dizi değişmeden `art+code` elde edilir. Böylece aynı ikililer gruplanır. Bir kişinin iki kez oy vermesini önlemek için ayrıca [kişi bazında kayıt tut](/bots/repeat-tap/). Yeni seçimin eski ikilinin yerini alıp almayacağını belirle.

## İki geçerli seçim yine de çakışabilir

Sanat ve tasarım saat 10’da, kodlama 11’de başlıyor. Menü seçim sayısını denetlediğinden üç ikili de bu kontrolden geçer. Çakışmayı önlemek için etkileşim dinleyicisinin gövdesini şu kodla değiştir.

```js
if (c.type !== 'select' || c.custom_id !== 'pair') return
const picks = c.values.choices
if (picks.includes('art') && picks.includes('design')) {
  return c.reply('Both start at 10. Swap one for code at 11.')
}
return c.reply('Preview · ' + picks.join(' + '))
```

Tasarım ve sanatı iki farklı sırayla seç. İkisinde de bir oturumu değiştirmen istenmeli. Kodlama ile sanatı seçtiğinde program önizlemesi gelmeli. “Önizleme” ifadesi önemli çünkü kod saatleri kontrol etse de yer ayırmıyor.
