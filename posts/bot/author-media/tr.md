---
title: "Botla yalnızca kendi gönderdiğin ekleri bulma"
description: "/mine komutunda gönderenin kimliğini authorId filtresine ver. hasMedia ile ekli mesajları bul ve iki dosyanın neden tek sonuç sayılabildiğini gör."
date: 2026-12-28
updated: 2026-12-29
order: 1325
related:
  - bot/literal-search
  - bot/time-window
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir sınıf projelerini ortak sohbete gönderiyor. Her öğrenci kendi teslimlerini kontrol etmek istiyor. Kimliği komutun göndereninden almak kullanıcı adı yazdırmadan aramayı doğru kişiye bağlar.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Ekleri gönderen kimliğine göre süz

`author-media.mjs`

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
      name: 'mine',
      description: 'Find the sender’s own attachments',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'mine') return
  const matches = await ctx.channel.messages.search({
    authorId: ctx.user.id,
    hasMedia: true,
    limit: 50,
  })
  return ctx.reply('Your media messages on this page: ' + matches.length)
})

await bot.login(token)
```

## İki hesabın fotoğraflarını karşılaştır

```sh
node author-media.mjs
```

İki hesap da fotoğraf gönderince ikisinden de `/mine` dene. Yazar komut olayından alınır. Grup yanıtını herkes okuyabildiği için yalnızca sayı döndür.

## İki filtrenin kesişimini doğrula

Ada bir açıklama metni ve iki görseli tek mesajda gönderir. Bora belgeyle fotoğrafı ayrı mesajlarda paylaşır. Geçmiş erişimi açık yeni grupta Ada 1, Bora 2 görmeli. Ada’nın açıklaması `hasMedia` koşulunu sağlamaz. Bora’nın yüklemeleri Ada’nın `authorId` filtresinden geçmez.

Kontrollü denemede `hasMedia` satırını geçici olarak çıkar. Komutun kendisi dahil metin satırları artık görünebilir. Sonuçları karşılaştırmadan önce filtreyi geri koy.

## Öğrenci daha fazla dosya bekliyorsa

Dosyaların birlikte gönderilip gönderilmediğini, kanalı ve sonucun 50’ye ulaşıp ulaşmadığını kontrol et. Ek sayısını istiyorsan satırları saymak yerine [dizi uzunluklarını topla](/bots/recent-messages/). Teslim sayısı bile özel bir bilgiyse sonucu grupta duyurma.

## Belgeleri ekran görüntülerinden ayrı say

Eğitmen raporu dosya olarak istiyor, öğrenciler ayrıca ekran görüntüsü gönderiyor. `hasMedia` ikisini de kapsar. Belge sayısını ayrıca bulmak için `/mine` içindeki son yanıtı değiştir.

```js
const files = matches.flatMap(m => m.attachments).filter(a => a.kind === 'file')
return ctx.reply('Files on this page: ' + files.length)
```

Boş bir sohbette Ada iki ekran görüntüsünü tek mesajda, iki belgeyi de başka bir mesajda birlikte göndersin. Sorgu iki medyalı mesaj bulur, dosya sayısı da ikidir. Bir ekran görüntüsü daha ayrı gönder. Artık üç medyalı mesaj olmasına rağmen belge sayısı iki kalır. Ek türü tek başına raporun içeriğini veya değerlendirildiğini doğrulamaz.
