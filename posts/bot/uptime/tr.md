---
title: "Saatlerdir çalışan bot neden birkaç saniye gösteriyor?"
description: "/uptime komutunda botun hazır olduğu süreyi saniyeye çevir. Node.js sürecinin başlangıcıyla karşılaştırıp yeniden bağlantının etkisini incele."
date: 2026-12-28
updated: 2026-12-29
order: 1415
related:
  - bot/typing-indicator
  - bot/edit-status
tags:
  - Node.js
  - JavaScript
  - SDK
---

Sunucuda bot süreci sabahtan beri açık görünüyor ama `/uptime` yalnızca 18 saniye gösteriyor. İki gözlem de doğru olabilir. İstemci süreyi bağlantı kesilince değişebilen son hazır olma zamanından ölçer.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Komutla botun çalışma süresini oku

`uptime.mjs`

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
      name: 'uptime',
      description: 'Report receiver uptime in seconds',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'uptime') return
  if (bot.isReady()) return ctx.reply(Math.floor(bot.uptime / 1000) + ' s')
})

await bot.login(token)
```

## Birkaç saniye arayla iki ölçümü karşılaştır

```sh
node uptime.mjs
```

Birkaç saniye arayla iki kez `/uptime` çalıştır. Farkı geçen saniyeyle karşılaştır. Değer çalışan istemciden milisaniye olarak gelir. Yeni başlangıç için süreci yeniden başlat.

## Hesabı doğrula

5.900 milisaniyeyi 1.000’e bölünce 5,9 çıkar. `Math.floor` sonucu `5 s` gösterir. 12.100 milisaniyedeki ikinci ölçüm `12 s` olur. Gerçek fark 6,2 saniyeyken ekrandaki fark yedi saniyedir. Kısa aralıkları karşılaştıracaksan ilk milisaniye değerlerini sakla.

999 milisaniyede hazır bir botun `0 s` göstermesi olağandır. Ayrı `isReady()` kontrolü bu sonucu başlangıç zamanının eksik olduğu durumla karıştırmayı önler.

## Süre geriye giderse

İki komutun zamanını [kopma ve yeniden bağlanma olaylarıyla](/bots/connection-log/) karşılaştır. Yerel tanılama kaydına süreç başlangıcıyla birlikte `bot.readyAt` yaz. Süreç başlangıcı aynıyken hazır olma zamanı değiştiyse yeni bir bağlantı dönemi başlamıştır. Tek başarılı yanıt tüm hizmetin erişilebilirliğini ölçemez.

## İki sayacı aynı anda karşılaştır

Komut adını kontrol ettikten sonra işleyiciye bu ölçümü ekle. Sürece ait bilgileri yalnızca terminalde göster.

```js
console.log({
  processSeconds: Math.floor(process.uptime()),
  readySeconds: bot.isReady() ? Math.floor(bot.uptime / 1000) : null,
})
```

`processSeconds: 7200` ve `readySeconds: 18` gördüğünü düşün. Süreç iki saattir açık, mevcut hazır olma süresi ise on sekiz saniye. Bir dakika sonra yaklaşık 7260 ve 78 bekle. İkisi de tek basamağa düşerse sürecin yeniden başlatılıp başlatılmadığına bak. Yalnızca ikincisi düştüyse bağlantıyı incele. Bu ölçümler arada kaç olay işlendiğini göstermez.
