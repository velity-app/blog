---
title: "Bot komutu neden başlığın yalnızca ilk kelimesini alıyor?"
description: "Son STRING alanıyla /title komutuna yazılan başlığın tamamını al. Tırnak içindeki boşlukları ve boş başlıkları bota bağlanmadan test et."
date: 2026-12-28
updated: 2026-12-29
order: 1025
related:
  - bot/komutlar
  - bot/butonlar
  - bot/ilk-bot
  - bot/quoted-options
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir atölye sorumlusu `/title Sokak fotoğrafçılığına giriş` yazsın. Metni ilk boşlukta kesersen programa yalnızca “Sokak” yazılır. Son sıradaki `STRING` seçeneği kalan kelimeleri topladığı için katılımcı başlığı doğal biçimde yazabilir.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Metni seçenek olarak tanımla

`arguments.mjs`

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
      name: 'title',
      description: 'Accept a multiword title',
      options: [
        {
          name: 'text',
          description: 'text',
          type: 'STRING',
          required: true,
        },
      ],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'title') return
  const title = ctx.options.getString('text')?.trim()
  if (!ctx.options.valid || !title)
    return ctx.reply('Try /title Evening walk')
  return ctx.reply('Agenda · ' + title.slice(0, 120))
})

await bot.login(token)
```

## Boş değerleri dene

```sh
node arguments.mjs
```

`/title evening photo walk` dene. Son metin alanı kalan kelimeleri alır. İstemci izin veriyorsa boş argümanla kontrolü sına. Zorunlu değeri yazma alanı da engelleyebilir.

## Ayrıştırmadan sonra hangi metin kalır?

- `/title Kent   turu` yazdığında `Agenda · Kent turu` alırsın. Ayrı kelimeler tek boşlukla birleşir.
- `/title "Salon  A" bugün` yazarsan tırnak içindeki iki boşluk korunur. Tırnaklar kelimeleri gruplar ve sonuçtan çıkar.
- `/title "   "` yalnızca boşluk içeren bir değer taşıyabilir. Kenar boşlukları temizlendiğinde başlık boş kaldığı için kod kullanım örneğini gönderir.

Eksik zorunlu alanı ayrıştırıcı bildirir. Boşluklardan oluşan metin ise `getString` aşamasına ulaşabilir. `?.` sayesinde değer yokken `trim` çağırmadan iki durumu da ele alırsın.

## Başlığın tamamını koru

120 birimlik önizleme bu örneğe ait. JavaScript’te `slice` UTF-16 birimlerini sayar ve bir emojiyi ortadan bölebilir. Yayımlanan bir programda daha kısa başlık isteyebilir veya `Intl.Segmenter` ile görünen karakterlere göre bölebilirsin. Salon alanı eklersen önce salonu al, [çok kelimeli salon adlarını tırnakla grupla](/bots/quoted-options/) ve serbest başlığı sona bırak.

## Emojiyle biten bir başlığı dene

Afişte kalan son karaktere bir bayrak sığdırmak istiyorsun. Bu bağımsız deneyi `poster.mjs` olarak kaydet ve `node poster.mjs` ile çalıştır.

```js
import assert from 'node:assert/strict'
const title = 'A'.repeat(118) + '🇹🇷'
const parts = new Intl.Segmenter('tr', { granularity: 'grapheme' })
const preview = Array.from(parts.segment(title), p => p.segment).slice(0, 120).join('')
assert.notEqual(title.slice(0, 120), title)
assert.equal(preview, title)
```

İki kontrol de geçer. İlk kesim bayrağı oluşturan iki işaretten yalnızca birini bırakır. İkincisi bayrağı bütün tutar. Program önizlemesinde ikinci yöntemi kullanıp düzenleme için başlığın aslını sakla. Görünen karakter sayısı, satırın seçtiğin yazı tipinde afişe sığacağını tek başına göstermez.

## Giriş yapmadan ayrıştırıcıyı sına

Örneğin yanına `check.mjs` dosyasını kaydet. Aynı SDK kurulu dizinde `node check.mjs` çalıştır. Satırlarda sırasıyla ham girdi, beklenen değerler ve hatalı alanlar var. Bir sonuç değişirse hata iletisinde girdiyi görürsün. Çıktı yoksa tüm kontroller geçti.

```js
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'

const cases = [
  ['evening   photo walk', { text: 'evening photo walk' }, []],
  ['""', {}, ['text']],
  ['"Hall  A" today', { text: 'Hall  A today' }, []],
]
for (const [text, values, errors] of cases) {
  const parsed = new CommandOptions(
    [{ name: 'text', description: 'text', type: 'STRING', required: true }],
    String(text),
  )
  assert.deepEqual(parsed.toJSON(), values, JSON.stringify(text))
  assert.deepEqual(parsed.errors, errors, JSON.stringify(text))
}
```
