---
title: "Bot komutunda çok kelimeli durak adlarını ayırma"
description: "North Pier ile City Park arasındaki rotada ilk durak neden North oluyor? İlk adı tırnak içine alıp her iki alanın değerini Node.js ile kontrol et."
date: 2026-12-28
updated: 2026-12-29
order: 1095
related:
  - bot/parametreler
  - bot/user-option
tags:
  - Node.js
  - JavaScript
  - SDK
---

Yolcu North Pier’dan City Park’a gitmek istiyor. Dört kelime de geliyor, iki zorunlu alan da doğrulamadan geçiyor ama yolculuk yanlış duraktan başlıyor. Eksik olan bilgi ilk adın nerede bittiği.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## İki yer adından oluşan rotayı ayrıştır

`quoted-options.mjs`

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
      name: 'route',
      description: 'Parse a route with quoted stops',
      options: [
        {
          name: 'start',
          description: 'start',
          type: 'STRING',
          required: true,
        },
        {
          name: 'end',
          description: 'end',
          type: 'STRING',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'route') return
  if (!ctx.options.valid)
    return ctx.reply('Try /route "North Pier" City Park')
  return ctx.reply(
    ctx.options.getString('start') + ' → ' + ctx.options.getString('end'),
  )
})

await bot.login(token)
```

## Tırnaklı ve tırnaksız yer adlarını karşılaştır

```sh
node quoted-options.mjs
```

`/route "North Pier" City Park` gönder. Tırnakları kaldırınca ilk alanın North olarak kaldığını gör. Yalnızca son STRING kalan kelimeleri toplar. Zorunlu seçenekleri isteğe bağlılardan önce koy.

## Rotayı onaylamadan önce oka bak

- `/route North Pier City Park` sonucunda `North → Pier City Park` çıkar. İlk alan tek parça alır.
- `/route "North Pier" City Park` sonucunda `North Pier → City Park` çıkar. Son metin alanı kalan kelimeleri birleştirir.
- `/route "North Pier"` varış noktası içermediği için bot tam bir örnek gösterir.

Düz çift tırnak kullan. Biçimlendirilmiş bir belgeden kopyalanan kıvrımlı tırnaklar isme dahil olabilir. Okun iki yanındaki metni ayrı ayrı kontrol et.

## Kalkış saati ekleyince ne değişir?

Sona saat alanı eklersen `end` artık son sırada olmaz. Her iki adı da tırnak içine al veya zorunlu saati başa koy. Telefonda sık rota giriliyorsa [iki alanlı form](/bots/two-fields/) sayesinde yolcular noktalama işareti yazmadan adları ayırabilir.

## Doğrulamayı geçen boş kalkış noktasını yakala

Aşağıdaki ayrıştırıcıya komut adını eklemeden `"   " City Park` ver. İlk değer boşluk içerdiği için zorunlu metin alanı dolu sayılır. Sonuçta okun solunda hiçbir yer görünmez. Geçerlilik kontrolünden sonra mevcut yanıt satırını şu kodla değiştir.

```js
const start = ctx.options.getString('start')?.trim()
const end = ctx.options.getString('end')?.trim()
if (!start || !end) return ctx.reply('Enter two stop names')
return ctx.reply(start + ' → ' + end)
```

Aşağıdaki `cases` dizisinin son satırı, üç boşluktan oluşan kalkış noktasını sınar. Boş hata dizisi, ek kontrolün neden komutu işleyen kodda olması gerektiğini gösterir. `Hall  B` gibi bir adın içindeki boşlukları koru.

## Giriş yapmadan ayrıştırıcıyı sına

Örneğin yanına `check.mjs` dosyasını kaydet. Aynı SDK kurulu dizinde `node check.mjs` çalıştır. Satırlarda sırasıyla ham girdi, beklenen değerler ve hatalı alanlar var. Bir sonuç değişirse hata iletisinde girdiyi görürsün. Çıktı yoksa tüm kontroller geçti.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['"North Pier" City Park', { start: 'North Pier', end: 'City Park' }, []],
  ['North Pier City Park', { start: 'North', end: 'Pier City Park' }, []],
  ['Pier', { start: 'Pier' }, ['end']],
  ['"   " City Park', { start: '   ', end: 'City Park' }, []],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [
      { name: 'start', description: 'start', type: 'STRING', required: true },
      { name: 'end', description: 'end', type: 'STRING', required: true },
    ],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
