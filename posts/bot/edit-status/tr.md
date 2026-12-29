---
title: "Rapor ilerledikçe aynı bot mesajını güncelleme"
description: "Sıraya alınan rapor hazır olana kadar tek mesajı editMessage ile güncelle. Her düzenlemeden dönen revision değerini sonraki istekte kullan."
date: 2026-12-28
updated: 2026-12-29
order: 1395
related:
  - bot/typing-indicator
  - bot/uptime
  - bot/retry-key
  - bot/publish-text
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir rapor hazır olmadan önce sıraya giriyor ve işleniyor. Üç ayrı duyuru okuyucunun eski duruma bakmasına yol açabilir. İş ilerledikçe tek bir mesajın metnini güncelle.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Her aşamada aynı yanıtı düzenle

`edit-status.mjs`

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
      name: 'progress',
      description: 'Update a status message in place',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'progress') return
  const msg = await ctx.send('Queued')
  const step = await bot.editMessage(
    ctx.chatId,
    msg.id,
    'Working',
    msg.revision,
  )
  await bot.editMessage(ctx.chatId, msg.id, 'Ready', step.revision)
})

await bot.login(token)
```

## Tek mesajın Ready durumuna ulaştığını doğrula

```sh
node edit-status.mjs
```

`/progress` çalıştır. Tek balon Ready durumunda bitmeli. Önceki sürüm sonraki düzenlemeye girer. HTTP 409 eski sürümü belirtir. Yeniden denemeden güncel durumu kontrol et. Bot düzenlemeleri 15 dakika içinde yapılmalı.

## Sürümleri takip et

`Queued` için A kimliği ve 1. sürüm dönsün. `Working` düzenlemesini A ve 1 ile gönder. Yanıtta 2. sürüm geldiyse `Ready` için A ve 2 kullanılmalı. Numarayı her seferinde yanıttan al. İki düzenlemeyi paralel göndermek aynı başlangıç sürümünü iki kez kullanma riski taşır.

Örnek hızlı ilerler. Deneme sohbetinde geçişi görmek için son düzenlemenin hemen öncesine `await new Promise(r => setTimeout(r, 1500))` ekle.

## Tamamlanmış işi geriye götürme

Çakışmadan sonra başka bir çalışanın raporu hazır olarak işaretleyip işaretlemediğine bak. Geç kalan `Working` güncellemesini at. Düzenleme ekleri korur. Rapor dosyası değiştiyse yenisini ayrıca gönder. Çok kısa beklemelerde [yazıyor göstergesi](/bots/typing-indicator/) yeterli olabilir.

## Son düzenleme yapılıp yanıtı kaybolursa

Saat 10.04’te raporu hazırlayan süreç 2. sürüm üzerinden `Ready` gönderiyor. Yanıt gelmeden bağlantı kopuyor. İlk düzenleme başarılı olsa bile 2. sürümle yeniden denemek çakışma yaratabilir.

1. Raporun tamamlandığını iş kaydından doğrula. Botun [geçmiş erişimi](/bots/cache-hit/) sürüyorsa aynı mesajı kimliğiyle getir.
2. Bu işe ait kayıtlı metin zaten `Ready` ise yeni mesaj göndermeden tamamlandığını kaydet.
3. `Cancelled` yazıyorsa işi kimin değiştirdiğini incele. Daha yeni bir sürüm numarası bulduğun için iptalin üzerine yazma.

İş kimlikleriyle mesaj kimliklerini ayrı tut. Aynı sohbette iki farklı rapor tamamlanabilir.
