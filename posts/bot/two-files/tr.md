---
title: "Botla tek mesajda iki dosya nasıl gönderilir?"
description: "Salon ve saat bilgisini ayrı dosyalara yaz. İki yükleme de bitince ekleri birlikte gönder ve ikinci yükleme başarısız olursa eksik mesajı önle."
date: 2026-12-28
updated: 2026-12-29
order: 1465
related:
  - bot/text-file
  - bot/incoming-file
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir konuğun salon adına ve kapı açılış saatine ihtiyacı var. Belgeleri ayrı mesajlarda gönderirsen yalnızca salon bilgisi ulaşabilir. Gönderimi başlatmadan önce iki belgeyi de hazırla.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`two-files.mjs`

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
      name: 'kit',
      description: 'Send two different files together',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'kit') return
  const media = []
  for (const line of ['Studio B', 'Doors at 18:00']) {
    media.push(
      await bot.upload(Buffer.from(line), {
        kind: 'file',
        mime: 'text/plain',
      }),
    )
  }
  await ctx.send('Venue and time', { media })
})

await bot.login(token)
```

## Deneme

```sh
node two-files.mjs
```

`/kit` çalıştırıp iki belgeyi say. Her ek tek mesaja bağlanabilir. En çok on farklı referansı arada boşluk olmadan ver. Bağımsız yeni gönderim yeni yükleme gerektirir.

## Dizinin içeriğini kontrol et

İlk yükleme `Studio B` için referans üretir. İkinci yükleme `Doors at 18:00` belgesini ekler. Gönderimde hem `media.length` hem `new Set(media.map(m => m.id)).size` 2 olmalı. Aynı referansı iki kez eklersen yalnızca ilk sayı artar. İki eki açıp içeriklerini karşılaştır.

Döngüde `forEach(async ...)` kullanırsan yüklemeler bitmeden gönderime geçebilirsin. Sıralı döngü istek sırasını izlemeyi de kolaylaştırır.

## İkinci yüklemenin eksik kaldığı durumu dene

Yerel denemede ikinci yüklemeyi başarısız kıl. Gönderim fonksiyonu hiç çalışmamalı. Bu durumla iki belge gönderildikten sonra yanıtın kaybolmasını ayır. İkinci durumda iki referansı ve [ilk işlem anahtarını](/bots/retry-key/) birlikte tut.
