---
title: "Alıntılanan mesajdan sonra kaç mesaj geldi?"
description: "Devir notunu /newer ile yanıtla ve after ile o noktadan sonraki hareketi say. İlk 20 sonuçtan sohbetin toplamını çıkarıp çıkaramayacağını kontrol et."
date: 2026-12-28
updated: 2026-12-29
order: 1295
related:
  - bot/recent-messages
  - bot/older-page
  - bot/history-iterator
  - bot/message-parent
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir ekip üyesi yoğun bir sohbete dönüp dünkü devir mesajını alıntılıyor. Sonrasında ne kadar hareket olduğunu öğrenmek istiyor. Kimse devir mesajını doğrudan yanıtlamasa bile kanalda araya giren diğer mesajlar bu sayıya dahildir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir. Özel bir deneme sohbeti veya botun [tüm mesajları okuyabildiği](/groups/bot-permissions/) bir grup kullan.

## Alıntılanan kimlikten sonraki mesajları getir

`newer-page.mjs`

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
      name: 'newer',
      description: 'Count messages after a reply target',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'newer') return
  const command = await ctx.message.fetch()
  const after = command.replyToMessageId
  if (!after) return ctx.reply('Reply to a message first')
  const page = await ctx.channel.messages.search({ after, limit: 20 })
  return ctx.reply('Newer in this page: ' + page.length)
})

await bot.login(token)
```

## Yeni mesajların hangi sırayla geldiğine bak

```sh
node newer-page.mjs
```

Eski bir mesaja `/newer` ile yanıt ver. Sayfa sonraki en eski mesajla başlar. Komut da dahil olabilir. Sayfanın dolması daha fazla sonuç olabileceğini gösterir.

## Alıntıyı başlangıç noktası olarak kullan

Alıntıya A diyelim. Ardından B, C, D ve E gelmiş olsun. Geçici olarak sınırı 2 yaparsan ilk sayfada B ve C görünür. D ve E için sonraki `after` değerine C’nin kimliğini ver. A hiçbir sayfaya girmez. Komut E’den sonra geldiyse başka bir sayfada çıkabilir.

Hiçbir şeyi alıntılamadan `/newer` çalıştır. Yeni olayda alıntı bilgisi eksik olabileceği için ilk [geçmiş isteği](https://github.com/velity-app/velity-bot-node#collectors-and-history) komut mesajını yükler. Alıntı yoksa bot `Reply to a message first` döndürür ve sayfayı sorgulamaz. Geçmişe erişim başarısızsa bu hatayı ayrıca ele al.

## Yanıtın kapsamını belirle

Yalnız doğrudan yanıtları saymak için sayfa sınırı ilerlese bile her satırın `replyToMessageId` alanını ilk A ile karşılaştır. İlk hedefi ve ilerleyen sınırı ayrı değişkenlerde tut. Alıntılanan mesajın kendisini kontrol etmek için [hedefi getir](/bots/message-parent/).

## Sayım komutunu kendi sonucundan çıkar

Komut da A’ya yazılmış bir yanıttır. Yalnızca `replyToMessageId` alanına göre süzersen fazladan bir yanıt sayabilirsin. Aramadan sonra mevcut yanıtı bu kodla değiştir.

```js
const direct = page.filter(m =>
  m.id !== ctx.message.id && m.replyToMessageId === after
)
return ctx.reply('Direct replies on this page: ' + direct.length)
```

B, A’yı yanıtlasın. C, B’ye yanıt versin. D yeni konu açsın. A’yı alıntılayıp `/newer` yaz. Dört satır da sayfaya sığıyorsa sonuç bir olmalı. Hem komut hem C birer yanıt olsa da ikisini de saymamalısın. Birden çok sayfa tararken bir sayfada hiç doğrudan yanıt olmasa bile süzülmemiş son satırla ilerle.
