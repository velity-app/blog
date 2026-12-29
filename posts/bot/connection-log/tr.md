---
title: "Velity botunun yeniden bağlandığını nasıl anlarsın?"
description: "Günlükte Attempt 1 görmek bağlantının kurulduğunu kanıtlamaz. Bağlantı olaylarını izle ve bir deneme mesajıyla botun tekrar veri aldığını doğrula."
date: 2026-12-28
updated: 2026-12-29
order: 1425
related:
  - bot/command-list
  - bot/komutlar
  - bot/retry-key
  - bot/listeners
tags:
  - Node.js
  - JavaScript
  - SDK
---

Alıcı `Attempt 1` yazıp sessiz kalıyor. Bu satır yeniden deneme kararını kaydeder. Botun tekrar mesaj alıp almadığı henüz belli değildir. Toparlandığını doğrulamak için ayrı bir gözlem kullan.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Dinleyicinin bağlantı olaylarını kaydet

`connection-log.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Messages] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () => console.log('Ready', bot.readyAt))
bot.on('disconnect', () => console.log('Disconnected'))
bot.on('reconnect', (n) => console.log('Attempt', n))
bot.on('error', (e) => console.error(e.name))
try {
  await bot.login(token)
} catch {
  process.exitCode = 1
}
```

## Kısa bir ağ kesintisini gözlemle

```sh
node connection-log.mjs
```

Geliştirme bağlantısı kullan. Geçici kesintide ready ile yeniden bağlanma denemelerini karşılaştır. Geçici hataları SDK yeniden denesin. Reddedilen girişte tekrar başlatmadan nedeni incele.

## Kısa kesintinin kayıtlarını oku

`Ready` sonrasında kurulu bağlantıda geçici hata oluşursa `Disconnected`, ardından `Attempt 1` ve `Attempt 2` görebilirsin. SDK denemeler arasındaki beklemeyi değiştirir. Tekrarlanan satırlar sürecin yeniden açıldığını göstermez. İlk hata hazır duruma geçmeden de oluşabilir. Bu durumda kopma satırı olmayabilir.

Örnek `ready` için `once` kullanır. İlk zaman damgasının tekrar yazılmasını beklemek sağlıklı bir sınama olmaz. `bot.isReady()` değerine bak ve yeni deneme iletisini geçici bir [mesaj dinleyicisiyle](/bots/listeners/) doğrula.

## Süreç kapanıyorsa

Dıştaki catch bölümü reddedilen girişte çıkış kodunu 1 yapar. Bu durumu ve hata adını kaydet. Başka alıcı açmadan önce yapılandırmayı denetle. İsteğin tamamını, anahtarı veya mesaj gövdesini günlüğe yazma. İki alıcı asıl sorunu gizleyebilir.

## Kesintiden sonra ilk yeni mesajı ölç

`TEST_CHAT_ID` değerine deneme sohbetinin kimliğini yaz. Oturum açmadan önce mevcut dinleyicilerin yanına bu ölçümü ekle. Bağlantıyı geri getirdikten sonra sohbete tam olarak `connection check` yaz. Önceden gönderirsen kuyrukta kalmış eski bir mesaj sonucu yanıltabilir.

```js
let offlineAt
bot.on('disconnect', () => { offlineAt ??= performance.now() })
bot.on('message', m => {
  if (m.channel.id !== process.env.TEST_CHAT_ID) return
  if (offlineAt === undefined || m.content !== 'connection check') return
  console.log('Elapsed ms', Math.round(performance.now() - offlineAt))
  offlineAt = undefined
})
```

`8400` sonucu, kopmanın algılanmasıyla deneme mesajının teslimi arasında 8,4 saniye geçtiğini gösterir. Mesajı yazana kadar beklediğin süre de buna dahildir. Bu değer deneme için bir üst sınır verir, ağ gecikmesini ölçmek için uygun değildir. İşin bittiğinde geçici dinleyiciyi kaldır.
