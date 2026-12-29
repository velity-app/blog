---
title: "Grupta etiketlenen Velity botu nasıl yanıt verir?"
description: "Birden fazla botun olduğu grupta /room@username ile doğru bota seslen. Tüm mesajları okuma izni vermeden etiketleri ve komutları ayrı ayrı işle."
date: 2026-12-28
updated: 2026-12-29
order: 1045
related:
  - groups/bot-permissions
  - groups/add-bot
  - bot/moderator-pin
  - bot/bot-contact
tags:
  - Node.js
  - JavaScript
  - SDK
---

Kalabalık bir konferans grubunda onlarca iletide “salon” sözcüğü geçebilir. Yardım isteyenler botu doğrudan çağırsın. İlk dinleyici botu etiketleyene komutu hatırlatır. İkincisi `/room` komutunu çalıştırana yol tarifini gönderir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Etiketleri dinle

`group-mentions.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Mentions, Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'room',
      description: 'Answer a group mention in context',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'room') return
  return ctx.reply('Studio B · second floor')
})
bot.on('mention', (m) => {
  if (m.channel.kind === 'group')
    return m.reply('Find the workshop with /room')
})
await bot.login(token)
```

## Grup içinde dene

```sh
node group-mentions.mjs
```

Yöneticiden botu eklemesini iste. Adıyla etiketle ve önerilen komutu dene. Aynı komutu kullanan birkaç bot varsa `/room@username` ile hedefle. Grupta etiketlenmek tek başına özel mesaj izni vermez.

## Aynı grupta üç ileti dene

Botun kullanıcı adı `atlas` olsun. Denemede kendi botunun adını kullan.

1. Etiketlemeden “Hangi salon?” yaz. İki koşul da yanıt üretmemeli.
2. Normal bir soruda `@atlas` etiketini kullan. Grup kontrolü geçince yanıt `/room` komutunu önerir. Kod ileti içinde anahtar kelime aramaz.
3. `/room@atlas` gönder. İşleyici komut adı olarak `room` alır, `Studio B · second floor` yanıtını verir. `ctx.name` değerini `room@atlas` ile karşılaştırırsan komutu kaçırırsın.

Aynı komutu sunan ikinci bir botla son denemeyi tekrarla. Hedefi belirtince yanıtı hangi botun vereceği kesinleşir.

## Yalnızca bir yol çalışıyorsa

Etiket çalışıyorsa ek izin istemeden önce [komut kaydını incele](/bots/command-list/). Komut çalışıyorsa kullanıcı adını ve girişteki `Intents.Mentions` değerini kontrol et. Hiç yanıt yoksa [grup üyeliğine](/groups/add-bot/) ve çalışan dinleyiciye bak. Bu akış için tüm sohbeti okuma yetkisi gerekmez. Yol tarifini grupta bırak. Özel yanıt isteyen kişi botla kendi sohbetini başlatmalı.

## Aynı botu ikinci bir mekânda kullan

Fotoğraf grubu B stüdyosunda, radyo kulübü alt katta buluşuyor. Kod hangi grubun sorduğuna bakmadığı için şu an ikisine de B stüdyosunu söyler. İki grupla denemek için komut dinleyicisini aşağıdakiyle değiştir. Etiket dinleyicisini koru.

```js
const venues = new Map([['photo-id', 'Studio B'], ['radio-id', 'Ground floor']])

bot.on('command', ctx => {
  if (ctx.name !== 'room') return
  return ctx.reply(venues.get(ctx.channel.id) ?? 'No room assigned here')
})
```

Anahtar olarak gerçek kanal kimliklerini kullan. Listede olmayan üçüncü bir grupta da dene. Adı ilk grubunkiyle aynı olsa bile salon tanımlanmadığı anlaşılmalı. [Gruptaki komut seçimi](/groups/choose-command/) isteğin hangi bota gideceğini belirler. Mekânı yine senin kodun bulur.
