---
title: "Botun mesaj sabitleme komutunu tek kişiye açma"
description: "Gruptaki mesajı bir günlüğüne sabitlemeden önce komutu gönderen kişinin kimliğini kontrol et. İşlem reddedilirse botun yetkisini ayrıca incele."
date: 2026-12-28
updated: 2026-12-29
order: 1405
related:
  - groups/bot-permissions
  - bot/grup-etiketleri
  - bot/pins
  - bot/recent-messages
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir düzenleyici deneme grubuna bir günlük işaret koymak istiyor. Botun sabitleme yetkisi, hangi katılımcının komutu çalıştırabileceğini belirlemez. Gönderen kontrolünü yönetim isteğinden önce yap.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Sabitlemeden önce organizatör kimliğini kontrol et

`moderator-pin.mjs`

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
      name: 'mark',
      description: 'Restrict a bot pin to one organizer',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'mark') return
  if (!ctx.channel.isGroup || ctx.user.id !== process.env.ORGANIZER_ID)
    return
  await bot.moderate(ctx.event, 'pin', 1)
})

await bot.login(token)
```

## Organizatörü ve grup izinlerini doğrula

```sh
node moderator-pin.mjs
```

ORGANIZER_ID değerini izinli kişinin kimliği yap. Test grubunda sabitleme izni verip `/mark` çalıştır. Başka üyenin tetikleyemediğini kontrol et. Süre 1, 7 veya 30 gündür. Eksik izin 403 döndürebilir.

## Üç farklı durumda komutu dene

1. Düzenleyici olarak özel sohbette `/mark` gönder. Grup kontrolü hemen döner.
2. Başka bir grup üyesi `/mark` göndersin. Kullanıcı kimliği farklı olduğundan işleyici sessiz kalır.
3. Sabitleme izni olan grupta ayarlanan hesaptan gönder. Sabitlenen öğeyi incele. Komutun kendisi olmalı.

Programı yanıtlasan bile `ctx.event` komutu gösterir. Programın kendisini sabitlemek için uygulamada [asıl mesajı seç](/messaging/pin-message/).

## Yerel kontrol ile izin hatasını ayır

`ORGANIZER_ID` tanımsızsa yerel karşılaştırma başarısız olur. 403 ise istek hizmete ulaştıktan sonra gelir. Tekrar denemeden [bot izinlerini](/groups/bot-permissions/) incele. Örnek uygun her grupta düzenleyiciye izin verir. Tek grup için `ctx.channel.id` değerini de kontrol et.

## Düzenleyicinin yetkisini prova grubuyla sınırla

Aynı düzenleyici prova grubuyla gerçek etkinlik grubunu yönetiyor. Yanlış yerde verilen `/mark` canlı duyurunun yerini alabilir. `REHEARSAL_ID` değerine deneme kanalının kimliğini ver. `moderate` öncesindeki kullanıcı kontrolünü bu satırlarla değiştir.

```js
const { ORGANIZER_ID, REHEARSAL_ID } = process.env
if (!ORGANIZER_ID || !REHEARSAL_ID) return
if (!ctx.channel.isGroup || ctx.channel.id !== REHEARSAL_ID) return
if (ctx.user.id !== ORGANIZER_ID) return
```

İlk çalıştırmada deneme grubu kimliğini boş bırak. Düzenleyici bile sabitleme yapamamalı. Kimliği ayarla ve yalnızca prova grubunda tekrar dene. Oradaki [sabit mesajı](/bots/pins/) doğrula. Başka kanaldan gelen isteğin `moderate` çağrısına ulaşmadığını yerel bir taklitle denetle. Canlı duyuruyu değiştirmen gerekmez.
