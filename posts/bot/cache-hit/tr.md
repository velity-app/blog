---
title: "Önbellekteki eski mesaj neden yeni metni gösteriyor?"
description: "SDK aynı JavaScript nesnesini güncellediğinde iki değişken de yeni metni gösterebilir. Değişikliği yakalamak için revision değerini ayrı sakla."
date: 2026-12-28
updated: 2026-12-29
order: 1365
related:
  - bot/message-delete
  - bot/message-edit
  - bot/recent-messages
  - bot/message-parent
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bot bir mesaj nesnesini saklıyor. Geçmişi tekrar okuduğunda “eski” kopyada da düzeltilen metni görüyor. İki JavaScript değişkeni önbellekteki aynı nesneyi gösterebilir. Bu durum sürüm karşılaştırmasını etkiler.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`cache-hit.mjs`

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
      name: 'cache',
      description: 'Check whether history reused an object',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'cache') return
  const [item] = await ctx.channel.fetchMessages({ limit: 1 })
  if (!item) return ctx.reply('Empty')
  return ctx.reply(
    'Same instance: ' + (item === ctx.channel.messages.get(item.id)),
  )
})

await bot.login(token)
```

## Deneme

```sh
node cache-hit.mjs
```

Geçmiş izniyle `/cache` çalıştır. Getirdikten hemen sonra true bekle. Kanal başına 100 mesaj tutulabilir. Bellekteki nesne erişimin sürdüğünü veya sunucuda yeni sürüm olmadığını kanıtlamaz.

## Yenilemeden önce bir değer sakla

`item.revision` başlangıçta 2 olsun. `const previous = item.revision` ile sayıyı sakla. Yazar mesajı düzenledikten sonra `await ctx.channel.messages.fetch(item.id)` ile aynı kimliği getir. Nesne hâlâ önbellekteyken sunucu 3. sürümü döndürürse `item.revision` da artık 3 olabilir. `previous` içindeki sayı 2 kalır.

`const previous = item` yalnızca aynı nesneye başka bir başvuru tutardı. Olaylarla gelen değişikliklerde [düzenleme kayıtlarını karşılaştır](/bots/message-edit/).

## İçeriği olmayan yerel nesne

`get(id)` sunucuya bağlanmadan kısmi bir başvuru oluşturabilir. Boş içeriği yorumlamadan önce `partial` alanına bak. Güncel görünürlük önemliyse `fetch(id)` kullan. Eski nesneye ulaşabiliyor olsan bile reddedilen isteği dikkate al.
