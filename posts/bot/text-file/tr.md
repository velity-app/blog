---
title: "Node.js botuyla diske yazmadan metin dosyası gönderme"
description: "Çekim listesini Buffer ile bellekte oluştur ve checklist.txt olarak sohbete gönder. Aynı gönderimi tekrarlarken hangi bilgileri saklaman gerektiğini gör."
date: 2026-12-28
updated: 2026-12-29
order: 1455
related:
  - bot/two-files
  - bot/incoming-file
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir çekim ekibi her işten önce aynı kontrol listesini istiyor. Dosyayı metinden üretirsen diskte geçici kopya tutmadan her işe göre değiştirebilirsin. Alıcı dosyayı sohbet dışında da açabilmeli.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Listeyi bellekte baytlara dönüştür

`text-file.mjs`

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
      name: 'checklist',
      description: 'Deliver a generated checklist',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'checklist') return
  const bytes = Buffer.from(
    '1. Check camera\n2. Charge batteries\n',
    'utf8',
  )
  const file = await bot.upload(bytes, {
    kind: 'file',
    mime: 'text/plain',
  })
  await ctx.send('checklist.txt', { media: [file] })
})

await bot.login(token)
```

## /checklist ile gönderilen belgeyi aç

```sh
node text-file.mjs
```

`/checklist` gönderip dosyayı aç. İki satırı doğrula. MIME türü belgeyi açıklamasından ayrı tanımlar. Aynı mesajın tekrarları için yükleme referansını sakla.

## Baytları, açıklamayı ve satır sonlarını denetle

İkinci satırı `2. Şarj kablosunu götür` yap. Metni `['1. Check camera', '2. Şarj kablosunu götür'].join('\n')` ile oluştur. Yüklemeden önce `bytes.toString('utf8')` ile aynı iki satırın döndüğünü kontrol et. Belgede ters eğik çizgi ve n harfi görünüyorsa ayırıcıyı iki kez kaçırmışsındır.

Gelen belgeyi aç. Mesajdaki `checklist.txt` açıklamadır. Mobil istemci belgeyi bu açıklamadan bağımsız olarak `text/plain` türüne göre etiketleyebilir.

## Yükleme başarılı ama gönderim başarısızsa

Dönen dosya referansını bekleyen gönderimle sakla. Sonuç belirsizse ilk işlemi aynı referansla tekrarla. Ayrı bir çekim için yeniden yükle. Ekibin bir de mekân notuna ihtiyacı varsa [iki dosyayı birlikte ekle](/bots/two-files/).

## Türkçe karakterli listeyi dosya oluşturmadan sına

Bunu `encoding.mjs` dosyasına kaydedip `node encoding.mjs` çalıştır. Satır sonu bir bayt, Ş harfi UTF-8 ile iki bayt yer kaplar. Boyutu metnin uzunluğuyla denetlersen bayt sınırını aşan bir dosya kontrolden geçebilir.

```js
import assert from 'node:assert/strict'
const text = ['1. Check camera', '2. Şarj kablosunu götür'].join('\n')
const bytes = Buffer.from(text, 'utf8')
assert.equal(bytes.length, text.length + 3)
assert.equal(bytes.toString('utf8'), text)
assert.equal(bytes.at(15), 10)
```

`Buffer.from` çağrısında `utf8` yerine `ascii` dene. Sözcükler ilk bakışta benzer görünse bile dosyadan geri okunan metin eşitlik denetiminden geçmez. Dönüşümdeki kaybı yakalamak için beklenen değer olarak özgün metni kullan.
