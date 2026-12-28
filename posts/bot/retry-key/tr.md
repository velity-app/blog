---
title: Yeniden teslimde sabit yanıt anahtarı kullan
description: "Aynı Velity olayı tekrar geldiğinde gönderim anahtarını koru. Teslim tekrarını iki ayrı komuttan ayır ve destek kaydının iki kez açılmasını önle."
date: 2026-12-28
updated: 2026-12-29
order: 1445
related:
  - bot/repeat-tap
  - bot/butonlar
  - bot/connection-log
  - bot/listeners
tags:
  - Node.js
  - JavaScript
  - SDK
---

Alıcı durmadan hemen önce destek kaydının onayı sohbete ulaşıyor. İşleme devam edildiğinde aynı olay tekrar gelebilir. Bot aynı kişinin ikinci destek talebini de kabul ederken ilk işlemi tanıyabilmeli.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`retry-key.mjs`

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
      name: 'ticket',
      description: 'Keep a stable reply key on redelivery',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ticket') return
  const { createHash } = await import('node:crypto')
  const key = createHash('sha256')
    .update('ticket:' + ctx.updateId)
    .digest('hex')
  await ctx.send('Ticket received', { idempotencyKey: key })
})

await bot.login(token)
```

## Deneme

```sh
node retry-key.mjs
```

İki kez `/ticket` gönder. Ayrı komutların olay kimlikleri farklıdır. Aynı teslim tekrarlandığında anahtarı ve içeriği koru. Dış işlemler için veritabanında ayrı benzersiz kayıt sakla.

## Üç girdiyi yerelde karşılaştır

Geçici bir dosyada yalnızca anahtar üreten satırları çalıştır. `ctx.updateId` yerine sırayla `A`, `A` ve `B` dene. İlk iki çalıştırma `ticket:A` ile aynı anahtarı üretir. Üçüncüsü `ticket:B` kullanır. Zaman damgası veya rastgele ek bu tutarlılığı bozar. Tek başına kullanıcı kimliği farklı talepleri birleştirir.

Aynı olay ayrıca ayrı bir makbuz gönderiyorsa o işleme farklı bir ön ek ver. Her tekrarda ilk gönderim içeriğini koru.

## Destek kaydını da koru

Gönderim anahtarı onay mesajını kapsar. Olay kimliğini destek kaydıyla birlikte benzersizlik kısıtı altında sakla. Yeniden başlatınca saklanan talep numarasını kullan. Bir katılım kartındaki iki dokunuş ayrı olaylar taşıdığı için [rezervasyon anahtarı](/bots/repeat-tap/) kullan.
