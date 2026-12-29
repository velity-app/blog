---
title: "Botun “yazıyor” göstergesi neden açık kalıyor?"
description: "Sefer bilgisi hazırlanırken yazıyor göstergesini aç. Gönderim hata verse bile finally içinde stopTyping çağır ve aynı sohbette çakışan istekleri incele."
date: 2026-12-28
updated: 2026-12-29
order: 1255
related:
  - bot/edit-status
  - bot/uptime
tags:
  - Node.js
  - JavaScript
  - SDK
---

Sefer önizlemesini hazırlamak bir saniye sürüyor. Yolcu geri bildirim alamayınca tekrar sorabilir. Gösterge kısa bir beklemeyi açıklıyor. Yanıt gönderilemediğinde de botun göstergeyi kapatması gerekiyor.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`typing-indicator.mjs`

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
      name: 'preview',
      description: 'Clear typing when work finishes',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'preview') return
  await ctx.channel.typing()
  try {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await ctx.send('Preview ready')
  } catch (error) {
    await ctx.channel.stopTyping()
    throw error
  }
})

await bot.login(token)
```

## Deneme

```sh
node typing-indicator.mjs
```

`/preview` çalıştır. Bekleme yavaş sorguyu temsil eder. Başarılı gönderim yazıyor işaretini kaldırır. Sorgu başarısızsa işareti durdurup hatayı ilet, teslim sessizce onaylanmasın.

## İki çıkış yolunu izle

Başarılı akışta önce `typing()` tamamlanır. Temsili sorgu 1.000 milisaniye sürer, ardından `ctx.send` ile `Preview ready` gönderilir. Gönderimin sonucunu try içinde beklemek reddedilen isteği catch bölümüne taşır. Burada beklemeden dönmek hatanın yerel temizliği atlamasına yol açar.

Hata yolunu denemek için yerel bir sahte kanal kullan ve beklemeyi `throw Error('lookup unavailable')` ile değiştir. Bir başlatma, bir durdurma ve sıfır gönderim bekle. Bağlanmadan önce beklemeyi geri koy.

## İş uzadığında

Gösterge kanala aittir. Çakışan işler birbirinin göstergesini kapatabilir. İstekler çakışıyorsa bekleyen işleri kanal bazında izle. Uzun bir işlemde okuyucunun kalıcı durum bilgisine ihtiyacı varsa her aşamadan sonra [aynı yanıtı güncelle](/bots/edit-status/).
