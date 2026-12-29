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

## İlk sohbet olayını işle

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

## Normal mesajlarda karşılama tekrarlanıyor mu?

```sh
node welcome.mjs
```

Yeni deneme sohbeti başlat, ardından iki normal mesaj gönder. Karşılama chatStarted olayına bağlıdır. Zaten aktif sohbette sıradan mesaj yeni başlangıç üretmeyebilir.

## İlk kez gelen ve geri dönen iki kişiyle dene

Mevcut sohbeti olan A hesabından bot giriş yaptıktan sonra sıradan bir mesaj gönder. Ardından B hesabından ilk defa [botla sohbet başlat](/bots/bot-contact/). B’nin sohbetinde atölye mesajını ara. B’den “Teşekkürler” yaz. Bu mesaj ikinci bir karşılama üretmemeli.

Bu dinleyicide `once` kullanma. Çalışan süreç ilk başlangıcı gördüğünde dinleyiciyi kaldırır. Bir sonraki ziyaretçi tanıtımı alamaz.

## İlk mesaj hiç gelmiyorsa

Denemeden önce alıcının bağlandığını ve `Intents.Chats` aboneliğini kontrol et. Fonksiyonun başına geçici sayaç koyarak olayın gelmesiyle gönderimin başarısını ayrı izle. Gönderim hatasının SDK’ya ulaşması için `send` sonucunu döndür. Grup daveti [groupAdded yolunu](/bots/group-welcome/) izler.

## Olayın gelmemesiyle gönderim hatasını ayırt et

Deneme sırasında ilk dinleyiciyi aşağıdakiyle değiştir. Sayaçlar yalnızca bu süreçte yaşar. Konuşmaları kaydetmeden kaç kez gönderim denendiğini ve kaçının tamamlandığını görebilirsin.

```js
let started = 0, sent = 0
bot.on('chatStarted', async c => {
  started++
  try {
    await c.send('Welcome. Ask the organizer for access.')
    sent++
  } finally {
    console.log({ started, sent })
  }
})
```

İki sohbet birer defa başlar ve iki gönderim başarılı olursa iki sayaç da 2 olur. `started: 2` ve `sent: 1` görürsen bir gönderim henüz bitmemiş veya başarısız olmuş olabilir. Aboneliği değiştirmeden önce bekleyen işlemleri ve hataları incele. Sayılar eşitken aynı kişi iki karşılama alıyorsa [birden fazla dinleyici](/bots/listeners/) olup olmadığına bak. Bu sayılardan benzersiz ziyaretçi sayısı çıkaramazsın.
