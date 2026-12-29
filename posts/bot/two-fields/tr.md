---
title: "Bot formunda başlangıç ve varış duraklarını karşılaştır"
description: "Park ve park aynı durağı gösteriyorsa rotayı reddet. Boşlukları temizle ve Türkçe durak adlarında I ile İ harflerini nasıl karşılaştıracağını gör."
date: 2026-12-28
updated: 2026-12-29
order: 1155
related:
  - bot/form
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

Yolcu aynı durağı bir alana `Park`, diğerine `park` yazıyor. Yanıtlar tek başlarına geçerli görünüyor. Sorun ancak iki alan da geldikten sonra karşılaştırınca ortaya çıkıyor.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## İki form değerini aynı biçime getirip karşılaştır

`two-fields.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({
  intents: [Intents.Commands, Intents.Interactions],
})
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    {
      name: 'compare',
      description: 'Compare two form fields',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'compare') return
  return ctx.reply('Route', {
    components: [
      {
        type: 'form',
        custom_id: 'stops',
        label: 'Two stops',
        fields: [
          { id: 'from', label: 'Start' },
          { id: 'to', label: 'End' },
        ],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'form' || c.custom_id !== 'stops') return
  const a = c.values.from.trim().toLowerCase(),
    b = c.values.to.trim().toLowerCase()
  return c.reply(
    !a || !b || a === b ? 'Choose different stops' : 'Route accepted',
  )
})
await bot.login(token)
```

## Büyük harf ve boşluk farklarını dene

```sh
node two-fields.mjs
```

Park ve park değerlerini kenarlarda boşlukla gir. Karşılaştırma harf büyüklüğünü ve uç boşlukları yok sayar. Sonra iki farklı durak seç. Yanıtlar bota gittiği için gizli bilgi isteme.

## Ekrandaki adla karşılaştırma değerini ayır

Bilette göstermek için özgün yazımı sakla. Eşitlik kontrolü için her yanıttan ayrı bir değer üret. `North Pier` ve `north pier` burada eşleşir. Kelimelerin arasındaki fazladan boşluk `trim()` sonrasında kalır. Bu yüzden `North  Pier` farklı sayılır. Tekrarlanan boşluklar önemsizse karşılaştırmadan önce `.replace(/\s+/gu, ' ')` uygula.

Form yanıtları `from` ve `to` ile okur. Start ve End etiketlerini çevirebilirsin. Alan kimliklerini değiştirirsen iki okuma satırını da güncelle.

## Türkçe bir rotada İzmir’i dene

`İzmir` ile `izmir` yazımlarını karşılaştır. Varsayılan küçük harf dönüşümünde fazladan bir birleşen nokta kalabilir. Yalnızca Türkçe adlardan oluşan bir listede iki değere de `toLocaleLowerCase('tr')` uygula. Sabit bir ağda aynı adlı iki istasyonu da ayırabilmek için [durak kimlikleri kullan](/bots/single-select/).

## Rota onayında I ve İ ayrımını sına

Karşılaştırmayı `stops.mjs` olarak kaydet ve `node stops.mjs` çalıştır. İlk iki kontrol aynı adın farklı yazımlarını kapsar. Üçüncüsü bütün ı harflerini i yapmanın yol açabileceği hatayı yakalar.

```js
import assert from 'node:assert/strict'
const key = s => s.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('tr')
assert.equal(key(' İZMİR  Liman '), key('izmir liman'))
assert.equal(key('IŞIK'), key('ışık'))
assert.notEqual(key('I'), key('İ'))
```

Yalnızca karşılaştırma sırasında iki alana da `key` uygula. Yolcu yazım hatasını görebilsin diye onayda özgün adları göster. İki farklı sonuç elde etmen, durakların gerçekten o güzergâhta bulunduğunu kanıtlamaz.
