---
title: "Velity botuna /ping komutunu silmeden /help ekle"
description: "Komut menüsünü ve yardım metnini aynı listeden oluştur. Menüde göründüğü hâlde yanıt vermeyen /room komutu için eksik kodu tamamla."
date: 2026-12-28
updated: 2026-12-29
order: 11
related:
  - bot/parametreler
  - bot/butonlar
  - bot/ilk-bot
  - bot/command-list
tags:
  - Node.js
  - JavaScript
  - SDK
---

İki dosya tek başına sorunsuz çalışabilir. Birincisi `ping`, ikincisi `help` komutunu kaydediyorsa peş peşe çalıştırınca sunucuda yalnızca son liste kalır. Başlangıçta tek bir dizi oluştur. Modüller kendi komutlarına gelen istekleri işlesin.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Komut listesini birlikte gönder

`commands.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
const commands = [
  { name: 'ping', description: 'Check service' },
  { name: 'help', description: 'Show available commands' },
]
bot.once('ready', () => bot.setCommands(commands))
bot.on('command', (ctx) => {
  if (ctx.name === 'help')
    return ctx.reply(
      commands.map((c) => '/' + c.name + ' — ' + c.description).join('\n'),
    )
  if (ctx.name === 'ping') return ctx.reply('pong')
})
await bot.login(token)
```

## İki yanıtı da dene

```sh
node commands.mjs
```

Önce `/help` ile iki satırı eğik çizgi menüsüyle karşılaştır. Ardından `/ping` dene. setCommands çağrısına yalnızca help verirsen ping silinir. Başında eğik çizgi olmayan en fazla 50 farklı ad kaydet.

## Üçüncü komut için iki yeri değiştir

1. `commands` dizisine `{ name: 'room', description: 'Find the studio' }` ekle. Diğer satırları koruyarak dinleyiciyi yeniden başlat.
2. `/help` yaz. Son satırda `/room — Find the studio` çıkmalı. Eğik çizgiyi ve satır sonlarını diziden metin üreten kod ekliyor.
3. `/room` komutunu dene. Henüz onu karşılayan bir koşul yok. Ping satırının yanına `if (ctx.name === 'room') return ctx.reply('Studio B')` ekleyip yeniden başlat. Üç komutu da sına.

Menüyü Türkçeleştirirken açıklamayı “Stüdyoyu bul” yapabilirsin. Komut adı aynı kalırsa daha önce sabitlenmiş iletilerdeki tarifler çalışmaya devam eder.

## Menü ile yanıt uyuşmuyorsa

Önce [sunucudaki listeyi](/bots/command-list/) yerel diziyle karşılaştır. Eksik bir satır, kaydın başarısız olmasından veya listenin sonradan değişmesinden kaynaklanabilir. Kayıtlı komut yanıtsızsa yönlendirmeyi ve olay teslimini incele. Grupta [botu açıkça seç](/bots/group-mentions/).

Adı küçük İngilizce harfle başlat. Devamında küçük İngilizce harf, rakam veya alt çizgi kullan. Ad en fazla 32 karakter olabilir. Açıklamayı tek satırda ve 100 Unicode kod noktası içinde tut. Modülleri birleştirirken aynı adı iki kez kaydetme. Yapılandırma okunamadığında boş dizi gönderirsen menüyü temizlersin.

## Menüyü değiştirmeden önce yinelenen komutları yakala

İki modül de `help` adında bir komut tanımlamış olsun. Son tanımı sessizce kabul edersen menü “Salonları listele” derken ilk dinleyici genel yardım metnini gönderebilir. `commands` dizisini oluşturduktan sonra, `ready` dinleyicisini eklemeden önce şu kontrolü koy.

```js
const seen = new Set()
for (const { name } of commands) {
  if (seen.has(name)) throw Error('Duplicate command: ' + name)
  seen.add(name)
}
if (seen.size === 0) throw Error('No commands loaded')
```

Denemek için `help` satırını dizide bir kez daha tekrarla. Betik oturum açmadan durmalı ve mevcut menü korunmalı. Kopyayı kaldırıp yeniden dene. Bu kontrol yalnızca yerelde birleştirdiğin adları kapsar. Sonradan yapılan başka bir dağıtım menüyü yine değiştirebilir.
