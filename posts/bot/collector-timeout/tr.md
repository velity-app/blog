---
title: "Bot iki yanıtı da aldı mı, yoksa süre mi doldu?"
description: "Başlangıç ve varış için 15 saniyede iki mesaj iste. Tek durak geldiğinde rotayı tamamlanmış saymamak için mesaj toplamanın neden sona erdiğine bak."
date: 2026-12-28
updated: 2026-12-29
order: 1385
related:
  - bot/one-answer
  - bot/keyword
tags:
  - Node.js
  - JavaScript
  - SDK
---

Yürüyüş grubu başlangıç ve varış yerlerini iki ayrı mesajda istiyor. Süre dolmadan gelen tek yanıt işe yarar ama onunla rota hesaplamaya kalkarsan bir uç eksik kalır. Hem bitiş nedenine hem yanıt sayısına bak.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

`collector-timeout.mjs`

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
      name: 'sample',
      description: 'Inspect why a collector ended',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'sample') return
  if (ctx.channel.isGroup) return
  const run = ctx.channel.createMessageCollector({
    max: 2,
    time: 15000,
    filter: (m) => m.author?.id === ctx.user.id,
  })
  void run.done.then((items) => console.log(run.reason, items.length))
  await ctx.send('Send two messages within 15 seconds')
})

await bot.login(token)
```

## Deneme

```sh
node collector-timeout.mjs
```

Özelde `/sample` gönder. İlkinde 15 saniye yanıt verme. Sonrakinde iki mesaj gönder. Konsolda time ve limit sonuçlarını karşılaştır. Süreç yeniden başlayınca bellekteki toplayıcılar kaybolur.

## Konsolda üç denemeyi karşılaştır

- 15 saniye hiçbir şey gönderme. `time 0` bekle.
- `İskele` gönderip bekle. `time 1` bekle. İlk mesaj sonuç listesinde kalır.
- `İskele` ve `Park` sözcüklerini hemen ayrı mesajlarda gönder. Süre dolmadan `limit 2` bekle.

İki satırlı tek mesaj yine bir mesaj sayılır. Toplayıcı `ctx.send` öncesinde başladığından sorunun ulaşması için geçen zaman yanıt süresini kısaltır.

## Eksik alanla devam et

`time 1` durumunda eksik durağı bildir ve [tek yanıt daha al](/bots/one-answer/). İki durağın farklı olduğunu doğrula. İnsanlar tüm rotayı tek seferde yapıştırıyorsa [iki alanlı form](/bots/two-fields/) durakların sınırını belirginleştirir ve zamanlamaya bağımlılığı kaldırır.
