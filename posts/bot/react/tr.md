---
title: "Bot komutuna onay emojisiyle yanıt verme"
description: "Yoklamada her /seen komutu için ayrı mesaj göndermek yerine komuta onay işareti ekle. Aynı mesajda react ve unreact ile tepkiyi ekleyip geri al."
date: 2026-12-28
updated: 2026-12-29
order: 1245
related:
  - bot/reaction-events
  - bot/message-edit
tags:
  - Node.js
  - JavaScript
  - SDK
---

Yoklama sırasında yirmi ayrı “aldım” mesajı ilk yönergeleri görünmez hâle getirebilir. Her komutun üzerindeki onay işareti kimin yanıt aldığını yerinde gösterir. İşaretin “alındı” mı yoksa “tamamlandı” mı olduğunu baştan belirle.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Komut mesajına onay işareti ekle

`react.mjs`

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
      name: 'seen',
      description: 'Acknowledge a command with a reaction',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'seen') return
  await ctx.message.react('✅')
})

await bot.login(token)
```

## /seen mesajındaki tepkiyi bul

```sh
node react.mjs
```

`/seen` gönder. Tepkinin komut üzerinde göründüğünü doğrula. Botun eklediği tepkiyi geri almak için aynı mesajda `ctx.message.unreact("✅")` çağır.

## Hangi mesajın değiştiğini kontrol et

Ada ve Bora peş peşe `/seen` göndersin. İki komutun da kendi onayı olmalı. Başka bir mesaj gelse bile `ctx.message` olayı başlatan komuta bağlıdır. Sohbetin en yeni mesajını sorgulamak Bora’nın komutunu iki kez hedefleyip Ada’yı atlayabilir.

Geri almayı denemek için tepkiden sonra kısa bir bekleme ekleyip `await ctx.message.unreact('✅')` çağır. İki işlemde de aynı mesajı izle. Emojiyi bire bir koru.

## Onay hangi aşamada verilmeli?

İşaret rezervasyonun tamamlandığı anlamına geliyorsa önce kaydın bitmesini bekle. Yalnızca isteğin alındığını anlatıyorsa nihai sonucun nerede görüneceğini açıkla. [Başkalarının tepkilerini dinlemek](/bots/reaction-events/) ayrı bir abonelik gerektirir. Bu aboneliği eklemek giden tepkinin hatasını çözmez.

## Kaydedilen yoklamayı görünen işaretten ayır

Yoklama kaydı 09.02’de tamamlanıyor ama tepki isteği başarısız oluyor. Katılımcı işareti göremeyince 09.03’te tekrar `/seen` gönderiyor. Komutların mesaj kimlikleri farklı olduğu için yalnızca mesaj kimliğine bakmak iki ziyaret saymana yol açar.

Atölye başına tek yoklama için atölyeyle katılımcıyı birlikte ara. Kayıt varsa ilk saati koru ve yeni komutu işaretle. Ada’dan iki, Bora’dan bir komutla dene. Üç işaretli mesaj ve iki katılımcı görmelisin. Aynı kuralı [tekrarlanan düğme dokunuşlarında](/bots/repeat-tap/) da kullanabilirsin.
