---
title: "Geçici mesaj dinleyicisini off ile kaldırma"
description: "Mesajın içeriğini kaydetmeden bota ulaştığını doğrula. on() ile eklediğin işlevi off() çağrısına ver ve ikinci mesajda yeniden çalışmadığını kontrol et."
date: 2026-12-28
updated: 2026-12-29
order: 1435
related:
  - bot/keyword
  - bot/grup-etiketleri
  - bot/connection-log
  - bot/retry-key
tags:
  - Node.js
  - JavaScript
  - SDK
---

Alıcıyı incelerken konuşmayı kaydetmeden mesaj geldiğini doğrulamak istiyorsun. Geçici bir dinleyici tek satır yazıp kendini kaldırabilir. Normal işleyiciler çalışmaya devam eder.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`listeners.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const probe = () => {
  console.log('Observed')
  bot.off('message', probe)
}
bot.on('message', probe)
console.log(bot.listenerCount('message'))
await bot.login(token)
```

## Deneme

```sh
node listeners.mjs
```

İki mesaj gönder. Geçici günlük bir kez görünmeli. off çağrısına yeni ok fonksiyonu verirsen asıl dinleyici kalır. Koşulsuz tek olay için once kullan.

## Önce kayıtları sonra teslimleri say

Bu bağımsız örnekte girişten önce `1` bekle. `off` çağrısının hemen arkasına `console.log(bot.listenerCount('message'))` ekle. İlk mesajda `Observed` ve `0` görünmeli. İkinci mesaj yeni satır eklememeli. Büyük uygulamada başka dinleyiciler kalabilir. Sayıyı deneme dinleyicisinden önceki değerle karşılaştır.

Aynı `probe` fonksiyonunu iki kez kaydet. SDK dinleyicileri bir kümede saklar. İki farklı sarmalayıcı fonksiyon oluşturursan bunlar iki ayrı kayıt olur.

## Koşullu dinleyiciyi doğru anda kaldır

Yalnızca deneme kanalını izleyeceksen diğer kanal kimliklerinde `off` çağrısından önce dön. Doğrudan `once` kullanırsan ilk ilgisiz mesaj da dinleyiciyi tüketir. [Bağlantı toparlanmasını](/bots/connection-log/) incelerken deneme mesajından önce dinleyiciyi kur. Mesaj gelmezse kapanışta kaldır.
