---
title: "Bot bir emoji tepkisinin geri alındığını nasıl anlar?"
description: "İki kişi aynı mesaja onay verdiğinde biri tepkisini geri çekerse ne olur? reaction_update olayındaki added alanından işlemin yönünü belirle."
date: 2026-12-28
updated: 2026-12-29
order: 1235
related:
  - bot/react
  - bot/message-edit
tags:
  - Node.js
  - JavaScript
  - SDK
---

İki gönüllü hazırlık listesini başparmakla onaylıyor. Biri sonra tepkisini geri alıyor. Hâlâ kimlerin müsait olduğunu gösterebilmek için botun hem değişimin yönünü hem de katılımcıyı bilmesi gerekiyor.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`reaction-events.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Reactions] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('reaction_update', (r) => {
  if (r.emoji.name === '👍') console.log(r.added ? 'Added' : 'Removed')
})
await bot.login(token)
```

## Deneme

```sh
node reaction-events.mjs
```

Beğeni ekleyip kaldır. İki yönü de gözle. Diğer emojiler satır üretmemeli. Kalıcı sayım için her teslimde artırmak yerine mesaj ve kullanıcı bazında kayıt tut.

## Beklenen katılımcıları hesapla

A mesajına önce Ada, sonra Bora tepki versin. Ada tepkisini kaldırsın. Konsolda `Added`, `Added`, `Removed` görmelisin. Geriye yalnızca Bora kalır. Aynı mesaja kalp eklemek satır üretmemeli. Karşılaştırma emoji metninin tamamını kullandığından farklı biçimleri ayrıca tanımlaman gerekebilir.

B mesajında tekrarla. Sayım A ile B’yi karıştırıyorsa liste anahtarını incele. Hedefi `r.message.channel.id` ve `r.message.id` ile belirle.

## Tekrarlanan olaylarda sayıyı koru

Her hedef için tepki eklendiğinde `r.user.id` değerini kümeye ekle, kaldırıldığında sil. Aynı işlemi tekrarlamak üyeleri değiştirmez. Tartışmanın ortasında boş kümeyle başlarsan önceki tepkileri kaçırırsın. Botun kendisi de [tepki gönderebilir](/bots/react/).
