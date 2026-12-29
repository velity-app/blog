---
title: "Velity botunda mesaj düğmelerine nasıl yanıt verilir?"
description: "Atölyenin saatini ve salonunu aynı kartta iki düğmeyle göster. Yanıtı custom_id ile seçerek düğme metnini çevirdiğinde de doğru bilgiyi gönder."
date: 2026-12-28
updated: 2026-12-29
order: 1035
related:
  - bot/parametreler
  - bot/komutlar
  - bot/single-select
  - bot/multi-select
tags:
  - Node.js
  - JavaScript
  - SDK
---

Atölyedeki herkes saat ve salon soruyor. `/agenda` komutuyla iki soruyu da tek kartta sunabilirsin. Kartı göndermekle dokunuşu yanıtlamak ayrı olaylar. İkinci olay, komutu işleyen fonksiyon bittikten çok sonra bile gelebilir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## İki olayı dinle

`buttons.mjs`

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
      name: 'agenda',
      description: 'Build an agenda with two buttons',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'agenda') return
  return ctx.reply('Workshop', {
    components: [
      { type: 'button', custom_id: 'time', label: 'When?' },
      { type: 'button', custom_id: 'place', label: 'Where?' },
    ],
  })
})
bot.on('interaction', (ctx) => {
  if (ctx.type !== 'button') return
  if (ctx.custom_id === 'time') return ctx.reply('18:30')
  if (ctx.custom_id === 'place') return ctx.reply('Studio B')
})
await bot.login(token)
```

## Düğmeyi kontrol et

```sh
node buttons.mjs
```

`/agenda` gönderip iki düğmeyi dene. Yalnızca ilk etiketi değiştirip yeni kart gönder. Başlangıç saati yine görünmeli. Her dokunuş yeni olaydır, geri alınamaz işlemi doğrudan düğmeye bağlama.

## Eski düğmeleri koruyarak kartı çevir

Önce İngilizce A kartını gönder. `When?` yerine `Saat kaçta?`, `Where?` yerine `Nerede?` yaz. `time` ve `place` değerlerini koru. Yeniden başlatıp B kartını iste. İlk iletiler etkin kaldığı sürece iki saat düğmesi de `18:30` dönmeli.

Cuma ve cumartesi iki farklı atölyen olduğunu düşün. İki kart da `time` kullandığında aynı koşula girer. Programı kanal ve kartın ileti kimliğiyle eşleştir veya `fri_time` ve `sat_time` gibi ayrı eylem kimlikleri kullan. Saat değiştiğinde eski kartın hangi bilgiyi vermesi gerektiğine karar ver.

## Kart görünüyor ama dokununca yanıt gelmiyor

`Intents.Interactions` aboneliğini kontrol et ve değişiklikten sonra yeniden başlat. Kimliği koddaki koşulla bire bir karşılaştır. Yeni bir kart gönder. Bir kartı düzenlemek veya geri çekmek eylemlerini devre dışı bırakır. Aynı kartta her kimlik benzersiz olmalı. 1–48 İngilizce harf, rakam, kısa çizgi veya alt çizgi kullan. Kayıt topluyorsan katılımcı eklemeden önce [ikinci dokunuşu ele al](/bots/repeat-tap/).

## Cuma kartına cumartesi dokunulursa ne olmalı?

Bir katılımcı cumartesi oturumu başladıktan sonra cuma kartına dönüyor. Cumartesi saatini gösterirsen yanlış salona gidebilir. Her kartın saat düğmesine ayrı kimlik ver ve eski `time` koşulunu şu satırlarla değiştir.

```js
if (ctx.custom_id === 'fri_time') return ctx.reply('Friday has ended')
if (ctx.custom_id === 'sat_time') return ctx.reply('Saturday · 11:00')
if (ctx.custom_id === 'time') return ctx.reply('Send /agenda for the current day')
```

Cuma kartında `fri_time`, cumartesi kartında `sat_time` kullan. Ters sırayla dene. Cumartesi, cuma, ardından tekrar cumartesi düğmelerine basınca iki aynı cumartesi yanıtının arasında cuma oturumunun bittiğini görmelisin. Son koşul, ilk sürümden kalmış ve gün bilgisi taşımayan etkin kartları karşılar.
