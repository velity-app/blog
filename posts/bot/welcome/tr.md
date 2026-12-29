---
title: "Botla ilk sohbette karşılama mesajı gönderme"
description: "Her soruda aynı tanıtımı tekrarlamamak için chatStarted olayını dinle. Mesaj gelmezse olayın bota ulaşıp ulaşmadığını ve gönderim sonucunu kontrol et."
date: 2026-12-28
updated: 2026-12-29
order: 1175
related:
  - bot/group-welcome
  - bot/group-exit
  - bot/bot-contact
  - groups/bot-permissions
tags:
  - Node.js
  - JavaScript
  - SDK
---

Atölye asistanı, sohbet başladığında erişim için kime başvurulacağını anlatsın. Her sorunun ardından aynı tanıtım gelirse kısa bir konuşmayı bile takip etmek zorlaşır. Bu yüzden doğrudan sohbetin başlangıcını dinle.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Uygulama

`welcome.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Chats] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('chatStarted', (c) =>
  c.send('Welcome to the workshop. Ask the organizer for access.'),
)
await bot.login(token)
```

## Deneme

```sh
node welcome.mjs
```

Yeni deneme sohbeti başlat, ardından iki normal mesaj gönder. Karşılama chatStarted olayına bağlıdır. Zaten aktif sohbette sıradan mesaj yeni başlangıç üretmeyebilir.

## İlk kez gelen ve geri dönen iki kişiyle dene

Mevcut sohbeti olan A hesabından bot giriş yaptıktan sonra sıradan bir mesaj gönder. Ardından B hesabından ilk defa [botla sohbet başlat](/bots/bot-contact/). B’nin sohbetinde atölye mesajını ara. B’den “Teşekkürler” yaz. Bu mesaj ikinci bir karşılama üretmemeli.

Bu dinleyicide `once` kullanma. Çalışan süreç ilk başlangıcı gördüğünde dinleyiciyi kaldırır. Bir sonraki ziyaretçi tanıtımı alamaz.

## İlk mesaj hiç gelmiyorsa

Denemeden önce alıcının bağlandığını ve `Intents.Chats` aboneliğini kontrol et. Fonksiyonun başına geçici sayaç koyarak olayın gelmesiyle gönderimin başarısını ayrı izle. Gönderim hatasının SDK’ya ulaşması için `send` sonucunu döndür. Grup daveti [groupAdded yolunu](/bots/group-welcome/) izler.
