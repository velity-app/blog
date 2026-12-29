---
title: "Bot komutunda false ile boş bırakılan alanın farkı"
description: "Kullanıcı /details yazdığında varsayılan yanıtı ver, /details false yazdığında yalnızca saati göster. Geçersiz değerleri ayrı bir yanıtla karşıla."
date: 2026-12-28
updated: 2026-12-29
order: 1075
related:
  - bot/option-errors
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

Kalabalık bir etkinlikte kimi yalnızca saati görmek ister, kimi de salonu arar. Başkaları görünüm tercihini önceden kaydetmiştir. İsteğe bağlı bir alanla bu tercihi tek bir yanıt için değiştirebilirsin.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## İsteğe bağlı BOOLEAN değerini oku

`switch.mjs`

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
      name: 'details',
      description: 'Handle false and omitted flags separately',
      options: [
        {
          name: 'verbose',
          description: 'verbose',
          type: 'BOOLEAN',
          required: false,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'details') return
  if (!ctx.options.valid) return ctx.reply('Use true or false')
  const flag = ctx.options.getBoolean('verbose')
  return ctx.reply(
    flag === undefined
      ? 'Default schedule'
      : flag
        ? '18:30 · Studio B · Level 2'
        : '18:30',
  )
})

await bot.login(token)
```

## Boş bırakmayı false ve true ile karşılaştır

```sh
node switch.mjs
```

`/details`, `/details false` ve `/details true` sonuçlarını karşılaştır. Eksik değer varsayılanı seçer. Yalnızca küçük harfle true ve false geçerlidir. Açıkça verilen false değerini varsayılanla ezme.

## Dört farklı yanıtı izle

- `/details true` hem Studio B hem de Level 2 bilgisini verir.
- `/details false` yalnızca `18:30` gösterir.
- `/details` için `Default schedule` döner. Kayıtlı tercihi burada okuyabilirsin.
- `/details TRUE` ham metin olarak gelirse `Use true or false` döner. Önce geçerliliği denetle. Geçersiz değer de okuma sonucunu boş bırakabilir.

## Kısa yanıt neden hep ayrıntılı geliyor?

`savedVerbose` değerinin true olduğunu düşün. `flag || savedVerbose` ifadesi kullanıcı false seçtiğinde bile kayıtlı tercihe döner. Doğrulamadan sonra `flag ?? savedVerbose` kullan. Hatayı yakalamak için kayıtlı tercih açıkken false gönder. Varsayılana dönüldüğünü kullanıcıya bildireceksen undefined koşulunu ayrı tut. Birden çok hata için [alanları tek tek bildir](/bots/option-errors/).

## Tek seferlik seçim sonraki yanıtı etkiler mi?

İki müdavimin tercihleri farklı olsun. Ada normalde yol tarifi, Bora yalnızca saat istiyor. `check.mjs` dosyasının sonuna şu deneyi ekle.

```js
const choose = (flag, saved) => flag ?? saved
const ada = true
const bora = false
assert.deepEqual([choose(false, ada), choose(undefined, ada)], [false, true])
assert.deepEqual([choose(true, bora), choose(undefined, bora)], [true, false])
```

Her ikili önce açıkça bir seçim yapmayı, ardından yalnızca `/details` göndermeyi temsil eder. Ada iki kez kısa yanıt alıyorsa komutu işlerken kayıtlı tercihin üzerine yazıp yazmadığına bak. Kalıcı değişiklik için kullanıcıya yeni ayarı onaylayan ayrı bir komut sun.

## Giriş yapmadan ayrıştırıcıyı sına

Örneğin yanına `check.mjs` dosyasını kaydet. Aynı SDK kurulu dizinde `node check.mjs` çalıştır. Satırlarda sırasıyla ham girdi, beklenen değerler ve hatalı alanlar var. Bir sonuç değişirse hata iletisinde girdiyi görürsün. Çıktı yoksa tüm kontroller geçti.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['', {}, []],
  ['true', { verbose: true }, []],
  ['false', { verbose: false }, []],
  ['TRUE', {}, ['verbose']],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [
      {
        name: 'verbose',
        description: 'verbose',
        type: 'BOOLEAN',
        required: false,
      },
    ],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
