---
title: "Bot komutunda ondalık sayılar nasıl okunur?"
description: "/miles komutunda 2,5 ile 2.5 girdilerini karşılaştır. Virgülü silmenin mesafeyi nasıl değiştirdiğini gör ve sonucu mile çevirdikten sonra yuvarla."
date: 2026-12-28
updated: 2026-12-29
order: 1065
related:
  - bot/seat-count
  - bot/option-errors
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir yürüyüş kulübü rotalarını kilometreyle yayımlıyor ve isteyenlere mil karşılığını gösteriyor. Biri `2,5` yazınca kullanım örneği görüyor. Virgülü binlik ayırıcı sanıp silersen kısa bir parkuru 25 kilometreye dönüştürürsün.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## NUMBER seçeneğiyle kilometreyi mile çevir

`decimal.mjs`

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
      name: 'miles',
      description: 'Convert decimal distances',
      options: [
        { name: 'km', description: 'km', type: 'NUMBER', required: true },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'miles') return
  const km = ctx.options.getNumber('km')
  if (!ctx.options.valid || km === undefined || km < 0)
    return ctx.reply('Example: /miles 2.5')
  return ctx.reply((km / 1.609344).toFixed(2) + ' mi')
})

await bot.login(token)
```

## Ondalık ayırıcı olarak nokta ve virgülü dene

```sh
node decimal.mjs
```

`/miles 2.5` ile 1.55 mi al. `2,5` ve negatif sayı dene. Ayrıştırıcı nokta bekler, işleyici ise negatif mesafeyi engeller.

## Yuvarlamadan önce dönüşümü doğrula

Referans olarak `/miles 1.609344` kullan. Tam bir mil `1.00 mi` görünür. `/miles .5` için ara sonuç yaklaşık 0,310686 olur ve `0.31 mi` gösterilir. Sıfır da geçerli bir mesafedir. `if (!km)` koşulu sıfırı yanlışlıkla reddeder.

Etapları toplarken kilometreleri önce topla, sonucu bir kez yuvarla. 0,01 km’lik iki etap ayrı ayrı 0,01 mil görünür. Oysa toplam 0,02 km tek seferde çevrilince 0,01 mile yuvarlanır.

## Virgül desteğini açıkça tanımla

`NUMBER` kullanırken `2,5` için okunacak sayı oluşmaz. İki ayırıcıyı da desteklemen gerekiyorsa [metin seçeneği](/bots/arguments/) al. Tek ondalık ayırıcılı, binlik gruplamasız bir biçim tanımla. Virgülü değiştirmeden önce biçimi doğrula. `1,200.5` gibi karışık girdileri reddet. `toFixed` metin döndürdüğü için hesaplamalarda asıl sayıyı sakla.

## Telefon klavyesinden gelen virgülü işle

Kulüp kısa yürüyüşler için tam kısımdan sonra en fazla iki ondalık basamak kabul etsin. Aşağıdaki alternatifi `check.mjs` dosyasında döngünün altına ekle. Komutu değiştirirsen bu işlevi başındaki ve sonundaki boşlukları temizlediğin `STRING` değerine uygula.

```js
function distance(raw) {
  if (!/^[0-9]{1,3}([.,][0-9]{1,2})?$/.test(raw)) return undefined
  return Number(raw.replace(',', '.'))
}
assert.equal(distance('2,5'), 2.5)
assert.equal(distance('0.00'), 0)
assert.equal(distance('1,500'), undefined)
assert.equal(distance('1,200.5'), undefined)
```

Bu kural hem `1,500` hem `1.500` girdisini bilerek reddeder. Yazan kişiye göre ikisi de bir buçuk ya da bin beş yüz anlamına gelebilir. Dönüşümden önce okuduğun kilometre değerini gösterirsen yürüyüşçü yanlış yere koyduğu ayırıcıyı fark edebilir.

## Giriş yapmadan ayrıştırıcıyı sına

Örneğin yanına `check.mjs` dosyasını kaydet. Aynı SDK kurulu dizinde `node check.mjs` çalıştır. Satırlarda sırasıyla ham girdi, beklenen değerler ve hatalı alanlar var. Bir sonuç değişirse hata iletisinde girdiyi görürsün. Çıktı yoksa tüm kontroller geçti.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['.5', { km: 0.5 }, []],
  ['2,5', {}, ['km']],
  ['-2', { km: -2 }, []],
  ['1e2', {}, ['km']],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [{ name: 'km', description: 'km', type: 'NUMBER', required: true }],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
