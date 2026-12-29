---
title: "Botla sohbet geçmişindeki en son belgeyi bulma"
description: "En fazla 120 mesajı for await ile tara ve ilk belgede dur. Tarama sınırına ulaştığında kullanıcıya neden “Belge yok” dememen gerektiğini gör."
date: 2026-12-28
updated: 2026-12-29
order: 1305
related:
  - bot/recent-messages
  - bot/older-page
  - bot/newer-page
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir koordinatör fotoğraflarla dolu sohbette son paylaşılan belgeyi arıyor. Tek bir dosya için tüm konuşmayı almak gereksiz istek üretir. Yeniden eskiye tararken ilk belgeye ulaştığın anda durabilirsin.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`history-iterator.mjs`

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
      name: 'scan',
      description: 'Stop a lazy scan at the first match',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'scan') return
  let scanned = 0
  for await (const m of ctx.channel.messages.iterate({ limit: 120 })) {
    scanned++
    if (m.attachments.some((a) => a.kind === 'file'))
      return ctx.reply('File found after ' + scanned + ' checks')
  }
  return ctx.reply('No file in ' + scanned + ' messages')
})

await bot.login(token)
```

## Deneme

```sh
node history-iterator.mjs
```

Belge paylaşınca `/scan` çalıştır. İlk eşleşmede döngüden çıkmak yeni istekleri önler. 120 tüm sayfaların toplam sınırıdır. Sonuç çıkmaması daha eski geçmiş hakkında bilgi vermez.

## Taramadan önce istekleri hesapla

120 görünür satır ve 120 sınırıyla SDK sırasıyla en fazla 50, 50 ve 20 mesaj ister. 7. sıradaki dosya için tek sayfa, 51. sıradaki için iki sayfa gerekir. 121. sıradaki belge dışarıda kalır. Sayaç incelenen mesajları tutar. Elli satır gelse bile yedinci sırada belge varsa yedi kontrol görünür.

Belgeden daha yeni bir fotoğrafla dene. `kind === 'file'` koşulu fotoğrafı atlar.

## Yarıda kalan tarama kesin sonuç vermez

Her sayfada erişim yeniden denetlenir. İlk sayfadan sonra izin değişirse veya sınır tekrarlanırsa hatayı görünür kıl. “Dosya yok” demek eksik aramayı gizler. Elle devam etmek için [son incelenen mesajın kimliğini](/bots/older-page/) ve kalan tarama hakkını sakla.
