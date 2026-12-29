---
title: "Bot diğer mesajları işlerken tek bir yanıt bekleme"
description: "Özel sohbette /ask komutunu gönderen kişiye 30 saniye ver. createMessageCollector ile ilk yanıtı al ve arkasından gelen teşekkür mesajını atla."
date: 2026-12-28
updated: 2026-12-29
order: 1375
related:
  - bot/collector-timeout
  - bot/keyword
tags:
  - Node.js
  - JavaScript
  - SDK
---

Atölye asistanı hangi oturumu seçtiğini soruyor. İlk yanıtını onaylayıp sonraki “teşekkürler” mesajını atlamalı. Sırayla çalışan komut işleyicisinde yeni mesajı beklemek, o mesajın toplayıcıya ulaşmasını engelleyebilir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Komutu gönderen kişiden tek mesaj al

`one-answer.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands, Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'ask',
      description: 'Wait for one answer without blocking delivery',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ask') return
  if (ctx.channel.isGroup) return
  await ctx.send('Send one answer in 30 seconds')
  ctx.channel.createMessageCollector({
    max: 1,
    time: 30000,
    filter: (m) => m.author?.id === ctx.user.id,
    onCollect: async (m) => {
      await m.reply('Received')
    },
  })
})

await bot.login(token)
```

## Otuz saniye içinde yanıtla

```sh
node one-answer.mjs
```

Özel sohbette `/ask` dene ve 30 saniye içinde cevap gönder. Sıralı teslim sürsün diye komut işleyicisinden çık. İçeride sonraki olayı beklemek süre aşımına yol açabilir.

## İlk otuz saniyeyi izle

Özel sohbette `/ask` gönder. Soruyu gördükten beş saniye sonra `Cumartesi`, sekiz saniye sonra `Pazar` yaz. İlk eşleşme `Received` yanıtını alır. `max: 1` nedeniyle ikinci yanıta kadar toplayıcının işi bitmiştir. Yeni denemede 30 saniye hiç yanıt vermezsen sessizce sona ermeli.

Kanal konuşmayı, `m.author?.id` katılımcıyı seçer. Aynı kişinin fotoğrafı da bu koşulu geçer. Metin gerekiyorsa `Boolean(m.content.trim())` koşulunu da ekle.

## İki soru aynı yanıtı alırsa

`/ask` iki kez gönderilirse iki etkin toplayıcı kalabilir. Güncel toplayıcıyı kanal ve kullanıcıya göre sakla, yenisini kurmadan önce `stop()` çağır. Süre dolduğunda bildirim vermek için komutun beklediği işin dışında [bitiş nedenini incele](/bots/collector-timeout/).

## Araya giren “teşekkürler” mesajı tek hakkı tüketmesin

Yalnızca cumartesi ve pazar geçerliyse soruda iki günü de belirt. Bu işlevi komutun içinde, toplayıcıyı oluşturmadan önce tanımla. Toplayıcının filtre satırını `filter: acceptsDay,` olarak değiştir. Kenar boşluklarını temizleyip harfleri küçülttükten sonra Türkçe ve İngilizce gün adlarını kabul eder.

```js
const acceptsDay = m => m.author?.id === ctx.user.id &&
  ['saturday', 'sunday', 'cumartesi', 'pazar'].includes(
    m.content.trim().toLowerCase().replace(/i\u0307/g, 'i')
  )
```

Sırayla `teşekkürler`, ` PAZAR ` ve `Saturday` gönder. Yalnızca ikinci mesajda onay bekle. İlki filtreden geçmez, üçüncüsü sınıra ulaştıktan sonra gelir. Her hatalı yanıtta açıklama gerekiyorsa geçerli günleri baştan gösteren [tek seçimli menüyü](/bots/single-select/) kullanabilirsin.
