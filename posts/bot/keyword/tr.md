---
title: "Bot yalnızca belirli bir kelimeye nasıl yanıt verir?"
description: "Özel sohbette tek başına yazılan hours sözcüğünü büyük harf ve boşluk farklarına rağmen tanı. Aynı sözcük cümle içinde geçiyorsa yanıt verme."
date: 2026-12-28
updated: 2026-12-29
order: 1205
related:
  - bot/listeners
  - bot/grup-etiketleri
  - bot/one-answer
  - bot/collector-timeout
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir stüdyo çalışma saatlerini `hours` kelimesiyle paylaşıyor. “I worked six hours” cümlesinde de aynı kelime var. Metnin içinde kelime aramak kişiye ilgisiz bir çalışma takvimi gönderebilir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Özel mesajın kenar boşluklarını temizleyip eşleştir

`keyword.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message', (m) => {
  if (!m.channel.isGroup && m.content.trim().toLowerCase() === 'hours')
    return m.reply('Mon–Fri · 10:00–17:00')
})
await bot.login(token)
```

## Tek sözcükle tam cümleyi karşılaştır

```sh
node keyword.mjs
```

Özelde “ HOURS ” ve “What are your hours?” gönder. Yalnızca ilki eşleşir. Messages açık olsa da normal grup mesajları geniş okuma izni gerektirir.

## Kısa bir kabul testi hazırla

- Özel sohbet, ` HOURS `. Uç boşluklar kalkar ve harfler küçülünce `hours` kalır. Hafta içi saatlerini görmelisin.
- Özel sohbet, `hours?`. Soru işareti kalır. Yanıt bekleme.
- Grup, `hours`. Bot mesajı okuyabilse bile grup kontrolü eşleşmeyi engeller.

Soru işaretini de kabul etmek istiyorsan dinleyicinin dışında `new Set(['hours', 'hours?'])` oluştur. Girdiyi düzenledikten sonra `.has(key)` ile kümeyi kontrol et.

## İki dilde kısayol

`hours` ve `saatler` anahtarlarına ayrı yanıtlar bağla. Ziyaretçiler uzaktaysa şehri veya saat dilimini ekle. Hafta içi saatleri tek başına tatil günlerindeki değişiklikleri açıklamaz. Grup içinde çalışma saatleri hakkında sohbeti bölmemek için [doğrudan etiketlemeyi](/bots/group-mentions/) tercih et.

## Kısayolun dilinde yanıt ver

İlk dinleyiciyi bu iki dilli sürümle değiştir. Yanıtın dilini ziyaretçinin yazdığı kelimeden seçebilirsin. Profil sorgulaman gerekmez.

```js
const hours = new Map([
  ['hours', 'Mon–Fri · 10:00–17:00 · Istanbul'],
  ['saatler', 'Pazartesi–Cuma · 10.00–17.00 · İstanbul'],
])
bot.on('message', m => {
  if (m.channel.isGroup) return
  const key = m.content.trim().toLowerCase().replace(/\?$/, '')
  const answer = hours.get(key)
  if (answer) return m.reply(answer)
})
```

`SAATLER?`, `hours` ve `hours??` gönder. İlk ikisi aynı çalışma saatlerini farklı dillerde alır. Sonuncusu yanıtsız kalır çünkü ifade yalnızca sondaki tek soru işaretini siler. İnsanların kısayolları bir listeden bulmasını istiyorsan [komut menüsüne ekleyebilirsin](/bots/commands/).
