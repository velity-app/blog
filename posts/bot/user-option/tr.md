---
title: "Bot komutuna yazılan kullanıcı adını getUser ile al"
description: "Ada, /greet @atlas yazdığında bot kimi selamlar? @ işaretinin nasıl işlendiğini ve yazılan adın neden göndereni doğrulamadığını örneklerle gör."
date: 2026-12-28
updated: 2026-12-29
order: 1085
related:
  - bot/switch
  - bot/option-errors
  - bot/quoted-options
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

Ada çalışma grubuna katılan Atlas’ı karşılamak istiyor. `/greet @atlas` satırını gönderen Ada, selamlanan kişi Atlas. İki ad aynı iletide geçince kime hangi işlemi uygulayacağını karıştırabilirsin.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## getUser ile kullanıcı adını al

`user-option.mjs`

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
      name: 'greet',
      description: 'Parse a user argument without a lookup',
      options: [
        {
          name: 'person',
          description: 'person',
          type: 'USER',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'greet') return
  const person = ctx.options.getUser('person')
  if (!ctx.options.valid || !person) return ctx.reply('Try /greet @atlas')
  return ctx.reply('Welcome, ' + person)
})

await bot.login(token)
```

## @ işaretinin sonuçta nasıl işlendiğine bak

```sh
node user-option.mjs
```

`/greet @atlas` dene. Dönen değerde baştaki @ yoktur. Biçimi doğru bir ad gerçekte bulunmayan bir hesaba ait olabilir. Yetki kararlarında doğrulanmış gönderen kimliğini kullan.

## Selamlamayı kontrol et

`/greet atlas` ve `/greet @atlas` aynı `Welcome, atlas` yanıtını verir. `@Atlas` da dene. Ayrıştırıcı baştaki tek işareti kaldırır, harf büyüklüğünü korur. Ardından 1–128 İngilizce harf, rakam, alt çizgi veya kısa çizgi kabul eder. Hesap açarken farklı sınırlar geçerli olabilir.

`@@atlas` içindeki ikinci işaret ya da `@a.b` içindeki nokta kullanım örneğine götürür. Burada “Kişi bulunamadı” demek yanıltıcı olur. Hiç hesap araması yapılmadı.

## Katılımı gönderen kişiye bağla

İki kişiden aynı adı selamlamasını iste. İstekleri farklı kişiler göndermesine rağmen yanıtlar aynı olur. Yoklama ekliyorsan herkes [düğmeyle kendisi onay versin](/bots/repeat-tap/). Etkileşimdeki kullanıcı kimliğini kaydet. Bir arkadaşın yazdığı ad katılımı doğrulamaz.

## Aynı satırdaki iki @ işareti farklı işler yapabilir

Grupta iki bot `greet` komutunu sunuyor. Ada gruba `/greet@host @atlas` yazıyor. Satırı üç parçaya ayır.

- `host`, [grup komutunun yönlendirilmesi](/bots/group-mentions/) sırasında alıcı botu seçer.
- `ctx.name` değeri `greet` olur. Çevrimdışı ayrıştırıcıya yalnızca `@atlas` girilir.
- `ctx.user.id` Ada’yı gösterir. Grup sohbetinde `Welcome, atlas` yanıtı görünür.

Şimdi yalnızca son adı `@deniz` yap. Selamlama değişir, gönderen ve bot aynı kalır. Denemede `greet@host` görürsen veya eğik çizgi reddedilirse `CommandOptions` işlevine yalnızca argüman kısmını verdiğini doğrula.

## Giriş yapmadan ayrıştırıcıyı sına

Örneğin yanına `check.mjs` dosyasını kaydet. Aynı SDK kurulu dizinde `node check.mjs` çalıştır. Satırlarda sırasıyla ham girdi, beklenen değerler ve hatalı alanlar var. Bir sonuç değişirse hata iletisinde girdiyi görürsün. Çıktı yoksa tüm kontroller geçti.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['@atlas', { person: 'atlas' }, []],
  ['atlas', { person: 'atlas' }, []],
  ['@@atlas', {}, ['person']],
  ['@a.b', {}, ['person']],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [{ name: 'person', description: 'person', type: 'USER', required: true }],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
