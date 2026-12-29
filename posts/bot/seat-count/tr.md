---
title: "Bot komutunda tam sayılara alt ve üst sınır koyma"
description: "SDK neden −3 değerini kabul ediyor? /seats komutunda kişi sayısını 1 ile 6 arasında tut, ardından kaç masaya ihtiyaç olduğunu hesapla."
date: 2026-12-28
updated: 2026-12-29
order: 1055
related:
  - bot/decimal
  - bot/option-errors
tags:
  - Node.js
  - JavaScript
  - SDK
---

Her masa iki kişilik. Görevli kaç masa hazırlayacağını öğrenmek istiyor ama kafe en fazla altı kişilik grup alıyor. SDK girilen sayının güvenli bir tam sayı olup olmadığını denetler. Hangi tam sayılara hizmet verilebileceğini kafe belirler.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Koltuk sayısını INTEGER ile sınırla

`seat-count.mjs`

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
      name: 'seats',
      description: 'Validate a seat count',
      options: [
        {
          name: 'count',
          description: 'count',
          type: 'INTEGER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'seats') return
  const n = ctx.options.getInteger('count')
  if (!ctx.options.valid || n === undefined || n < 1 || n > 6)
    return ctx.reply('/seats 1–6')
  return ctx.reply('Tables needed: ' + Math.ceil(n / 2))
})

await bot.login(token)
```

## İki sınırı ve kesirli bir değeri dene

```sh
node seat-count.mjs
```

0, 1, 6, 7 ve 2.5 dene. Yalnızca birden altıya tam sayılar tahmine ulaşmalı. Rezervasyon kaydedilmez. Ayrıştırma başarılı olsa bile iş kuralını kontrol et.

## Fazladan masa nereden geliyor?

- `/seats 2` için `Tables needed: 1` alırsın. İki sandalye de dolu.
- `/seats 3` için `Tables needed: 2` alırsın. Aşağı yuvarlarsan bir kişi ayakta kalır.
- `/seats 6` üç masa verir. Yedi geçerli bir tam sayı olsa da `/seats 7` kullanım örneğini döndürür.

Dört kişilik masalarda böleni dört yap. Önce dört sonra beş konuk dene. Sırasıyla bir ve iki masa çıkmalı. Kafe kabul koşulunu da değiştirmediyse grup sınırını aynı tut.

## 3.0 neden reddedilirken 007 okunuyor?

`INTEGER` dönüşümden önce girdinin tamamına bakar. Baştaki sıfırlar bu kontrolden geçer, ondalık nokta geçmez. `parseInt('3sandalye', 10)` gibi bir kestirme sessizce 3 kabul eder. Biçim ile kapasite sorununu ayırmak için aralık kontrolünden önce [hatalı alanları göster](/bots/option-errors/). Gerçek rezervasyonda ayrıca boş masa sayısını doğrula.

## İki grubun kişi sayılarını önce toplayabilir misin?

Üç kişilik bir grup ve tek başına gelen bir konuk aynı anda kapıda. Ayrı oturacaklarsa ilk gruba iki, diğer konuğa bir masa gerekir. Dört kişiyi baştan toplarsan yalnızca iki masa çıkar. Böylece konukların masa paylaşacağını varsaymış olursun.

Ayrı rezervasyonları denemek için aşağıdaki kontrolleri `check.mjs` içindeki döngünün sonrasına ekle. Dosyayı yeniden çalıştır. İki sonuç da iki çıkarsa yuvarlamayı hangi aşamada yaptığını denetle.

```js
const tables = guests => Math.ceil(guests / 2)
assert.equal(tables(3) + tables(1), 3)
assert.equal(tables(3 + 1), 2)
```

[Çevrimdışı komut testi](/bots/test-commands/) bir adım daha ileri giderek görevlinin göreceği yanıtı da denetler.

## Giriş yapmadan ayrıştırıcıyı sına

Örneğin yanına `check.mjs` dosyasını kaydet. Aynı SDK kurulu dizinde `node check.mjs` çalıştır. Satırlarda sırasıyla ham girdi, beklenen değerler ve hatalı alanlar var. Bir sonuç değişirse hata iletisinde girdiyi görürsün. Çıktı yoksa tüm kontroller geçti.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['0', { count: 0 }, []],
  ['-3', { count: -3 }, []],
  ['3.0', {}, ['count']],
  ['007', { count: 7 }, []],
  ['9007199254740992', {}, ['count']],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [{ name: 'count', description: 'count', type: 'INTEGER', required: true }],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
