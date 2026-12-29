---
title: "Velity botu gruba eklendiğinde kendini nasıl tanıtır?"
description: "groupAdded ile botun katıldığı gruba kısa bir tanıtım gönder. Ardından yeni bir üye ekleyerek karşılama mesajının tekrarlanmadığını kontrol et."
date: 2026-12-28
updated: 2026-12-29
order: 1185
related:
  - bot/welcome
  - bot/group-exit
  - bot/grup-etiketleri
  - groups/add-bot
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir asistanı üç atölye grubuna eklediğini düşün. Her grubun bot geldiğinde kısa bir tanıtıma ihtiyacı var. Sonradan katılan her yeni üye için aynı duyuru konuşmayı bölmemeli.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Bot katıldığında grubu selamla

`group-welcome.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Groups] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('groupAdded', (c) =>
  c.send(
    'Workshop assistant joined. Ask the organizer about the schedule.',
  ),
)
await bot.login(token)
```

## Bot ekleme ile üye eklemeyi karşılaştır

```sh
node group-welcome.mjs
```

Yöneticiden botu test grubuna eklemesini iste. Başka bir insanın eklenmesi karşılamayı tetiklememeli. Aynı iş için tek katılım dinleyicisi kaydet.

## Gereken bilgiyi taşıyan olayı seç

`groupAdded` olayı `c.send` için gereken bağlamı sağlar. Aynı katılım `group_added` ve `group_join` olaylarına da kanal nesnesi verir. Her ada ayrı karşılama bağlarsan tek davette üç duyuru çıkabilir. Yanıt için bağlam alan dinleyiciyi seç. [Üyelik takibi](/bots/group-exit/) için kanal nesnesini kullanabilirsin.

Bir deneme grubuna önce botu, sonra bir arkadaşını ekle. Ardından botu ikinci gruba ekle. Grup başına tek tanıtım bekle. Süreç genelinde `once` kullanırsan ikinci grubu kaçırırsın.

## Bot katıldı ama mesaj görünmedi

[Grup izinlerini](/groups/bot-permissions/) değiştirmeden önce katılım dinleyicisinin çalışıp çalışmadığını kontrol et. Çalıştıysa gönderim hatasını incele. Bu tanıtım için gruptaki olağan konuşmaları okumaya gerek yok. Yalnızca kurulu botun desteklediği işlevleri tanıt.

## Çıkarılan bot yeniden davet edilirse

Düzenleyici kurulum sırasında botu yanlışlıkla çıkarıp geri ekliyor. Bu durumda aynı grupta iki tanıtım görmek doğru olabilir. Kısa bir denemede üyelik değişikliklerini sırayla izle.

- Bir eklemenin ardından üç karşılama geliyorsa aynı olayı farklı adlarla dinleyip her birinde mesaj gönderiyor olabilirsin.
- Ekleme, çıkarma ve yeniden ekleme işlemleri mevcut dinleyiciyle iki karşılama üretmeli.
- Botu çıkardıktan sonra yerine bir kişi davet edersen ikinci bir karşılama gelmemeli.

Her atölye için bir tanıtım isteniyorsa atölye ve grubu birlikte kaydet. Aynı grupta gelecek ay yeni atölye düzenlendiğinde yeniden tanıtım yapılabilsin. [Aynı olayın tekrar teslim edilmesi](/bots/retry-key/) ile yeni daveti ayrı ele al.
