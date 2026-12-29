---
title: "Bot düzenlenen mesajın eski hâlini görebilir mi?"
description: "Buluşma yerinin değiştiğini mesaj metnini kaydetmeden tespit et. Önceki sürüm önbellekte yoksa yeni bir sorgunun neden yeterli olmadığını öğren."
date: 2026-12-28
updated: 2026-12-29
order: 1215
related:
  - bot/message-delete
  - bot/cache-hit
  - bot/reaction-events
  - bot/react
tags:
  - Node.js
  - JavaScript
  - SDK
---

Düzenleyici buluşma yerini 2. kapıdan 3. kapıya düzeltiyor. Bot ilk mesajı günlüğe kopyalamadan değişikliği işaretlemek istiyor. Karşılaştırma ancak alıcı önceki metni gördüyse güvenilir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Abonelikler girişte uygulanır.

## Düzenlenen mesajın iki sürümünü oku

`message-edit.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Messages, Intents.MessageEdits],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.on('message_edit', (before, after) => {
  console.log(
    before.partial
      ? 'No baseline'
      : before.content === after.content
        ? 'Same text'
        : 'Changed text',
  )
})
await bot.login(token)
```

## Botu yeniden başlattıktan sonra mesajı düzenle

```sh
node message-edit.mjs
```

Bir mesaj gönderip düzelt. Dinleyiciyi yeniden başlatıp eski mesajı düzenlediğinde günlüğü karşılaştır. Kısmi önceki kayıtta eski metin bulunmaz. Grup düzenlemeleri tam okuma ister.

## Önceki metnin eksik olduğu durumu oluştur

1. Alıcıya bağlanıp deneme hesabından `Gate 2` gönder. Önbellekteyken `Gate 3` olarak düzenle. `Changed text` satırını ara.
2. Botu yeniden başlat. Geçmişi çekmeden, düzenleme süresi dolmadan aynı mesajı `Gate 4` yap. Kısmi kayıt `No baseline` sonucunu verir.
3. Yeniden başlatmadan tekrar düzenle. Önceki güncelleme artık karşılaştırma için metin sağlayabilir.

`Same text` yalnızca iki içerik metninin eşitliğini gösterir. Mesajın bütün özelliklerini karşılaştırmaz.

## Hatalı değişiklik uyarılarını önle

Boş metinle karşılaştırmadan önce `partial` alanına bak. SDK kanal başına en fazla 100 mesaj tuttuğundan uzun süredir çalışan bir alıcı da eski metni kaybedebilir. [Önbellekten okuma](/bots/cache-hit/) ile güncel sürümü isteme arasındaki farkı incele. Şimdi yapılan bir sorgu eski ifadeyi geri getiremez.

## Noktalama değiştiğinde gruba haber vermeli misin?

İlk dinleyici `Gate 2` → `Gate 2!` ile `Gate 2` → `Gate 3` değişikliklerini aynı şekilde değerlendirir. Düzenleyici kapı numarasını tek başına yazıyorsa sayıları karşılaştır. Dinleyicinin gövdesini tamamen aşağıdaki kodla değiştir.

```js
if (before.partial) return console.log('No baseline')
const gate = text => /^Gate\s+(\d+)[.!]?$/i.exec(text.trim())?.[1]
const from = gate(before.content)
const to = gate(after.content)
if (!from || !to) console.log('Check manually')
else if (from !== to) console.log('Gate changed')
```

Ünlem işareti artık uyarı üretmez. Rakam değişirse bir uyarı çıkar. “Öğle yemeğinden sonra Gate 4’te buluşalım” gibi bir cümle belirlenen biçimin dışındadır. Kapının aynı kaldığını varsaymak yerine elle kontrol iste.
