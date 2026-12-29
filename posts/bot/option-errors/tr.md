---
title: "Bot komutunda hangi alanın hatalı olduğunu göster"
description: "/box 6 blue yazan kişiden yalnızca yüksekliği düzeltmesini iste. Eksik ölçüleri ve izin verilen aralığın dışındaki sayıları ayırt et."
date: 2026-12-28
updated: 2026-12-29
order: 1105
related:
  - bot/seat-count
  - bot/decimal
  - bot/switch
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir matbaa etiket ölçülerini milimetre olarak alıyor. Müşteri `6 blue` yazdığında yalnızca yüksekliği düzeltmesi gerektiğini söylemek doğru girilmiş genişliği yeniden kontrol etme zahmetini ortadan kaldırır. Negatif bir yükseklik içinse başka bir açıklama gerekir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Doğrulama hatalarını seçenek adına göre oku

`option-errors.mjs`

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
      name: 'box',
      description: 'Name the invalid command fields',
      options: [
        {
          name: 'width',
          description: 'width',
          type: 'INTEGER',
          required: true,
        },
        {
          name: 'height',
          description: 'height',
          type: 'INTEGER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'box') return
  const o = ctx.options
  if (!o.valid) return ctx.reply('Check: ' + o.errors.join(', '))
  const w = o.getInteger('width') ?? 0,
    h = o.getInteger('height') ?? 0
  if (Math.min(w, h) < 1 || Math.max(w, h) > 1000)
    return ctx.reply('Use 1–1000')
  return ctx.reply('Area: ' + w * h)
})

await bot.login(token)
```

## Geçerli genişlik ve hatalı yükseklik dene

```sh
node option-errors.mjs
```

Serbest giriş mümkünse `/box 6 blue` dene. Hata listesinde height görünür. Sonra 6 ve 4 ile 24 alanını doğrula. Eksik tam sayı ile sınır dışı sayıyı ayır.

## İsteği iki kontrolden geçir

`/box one` için `Check: width, height` döner. İlk değer dönüştürülemez, ikinci değer eksiktir. `/box 6 blue` için ayrıştırıcı 6 genişliğini korur. Bir alan okunabildi diye çarpıma geçme.

`/box 0 4` tam sayı kontrolünden geçer. Sıfır bir sayıdır ama bu ölçüde etiket basılamaz. İkinci kontrol `Use 1–1000` döndürür. Üst sınırın iki tarafını görmek için `1 1000` ve `1001 1` dene.

## Hatayı düzeltme önerisine dönüştür

`height` için “İkinci ölçüyü tam milimetre olarak gir, örneğin /box 6 4” diyebilirsin. Yanıta mm² birimini ekle. Matbaa kesirli ölçü almaya başlarsa hesaplamayı değiştirmeden önce alan türünü değiştir ve [ondalık biçimleri dene](/bots/decimal/).

## Alanlar eşit olduğunda iki ölçüyü de göster

6 × 4 ile 3 × 8 etiketlerin ikisi de 24 mm² alan kaplar. İlki 7 mm genişliğinde ve 5 mm yüksekliğinde bir rozete sığar, ikincisi taşar. Tasarımı döndüremeyen bir yazıcı için başarı yanıtını şu kontrolle değiştir.

```js
if (w > 7 || h > 5) return ctx.reply('Maximum 7 mm wide × 5 mm high')
return ctx.reply(w + ' × ' + h + ' mm · ' + w * h + ' mm²')
```

Sırasıyla `/box 6 4`, `/box 3 8` ve `/box 4 6` gönder. Yalnızca ilki sığar. Son durum, sadece çarpımı sınadığında gözden kaçacak bir hatayı, genişlik ve yüksekliğin yer değiştirmesini yakalar.

## Giriş yapmadan ayrıştırıcıyı sına

Örneğin yanına `check.mjs` dosyasını kaydet. Aynı SDK kurulu dizinde `node check.mjs` çalıştır. Satırlarda sırasıyla ham girdi, beklenen değerler ve hatalı alanlar var. Bir sonuç değişirse hata iletisinde girdiyi görürsün. Çıktı yoksa tüm kontroller geçti.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['6 blue', { width: 6 }, ['height']],
  ['one', {}, ['width', 'height']],
  ['0 4', { width: 0, height: 4 }, []],
  ['6 4', { width: 6, height: 4 }, []],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [
      { name: 'width', description: 'width', type: 'INTEGER', required: true },
      {
        name: 'height',
        description: 'height',
        type: 'INTEGER',
        required: true,
      },
    ],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
