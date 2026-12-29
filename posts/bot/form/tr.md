---
title: "Bot formunda dakika girişi nasıl doğrulanır?"
description: "JavaScript 1e2 değerini 100 olarak okur. Mola süresini sayıya çevirmeden önce yazımını kontrol et ve yalnızca 1 ile 120 arasındaki tam sayıları kabul et."
date: 2026-12-28
updated: 2026-12-29
order: 1145
related:
  - bot/two-fields
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

Bir eğitmen çalışma molası için süre önizlemesi istiyor. Katılımcılar farklı klavyelerden dakika giriyor. JavaScript `1e2` değerini 100 olarak okuyabilir ama formda beklenen yazım tam sayı.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Form gönderildiğinde süre alanını doğrula

`form.mjs`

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
      name: 'timer',
      description: 'Validate a duration from a form',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'timer') return
  return ctx.reply('Duration', {
    components: [
      {
        type: 'form',
        custom_id: 'timer',
        label: 'Set minutes',
        fields: [{ id: 'minutes', label: 'Minutes (1–120)' }],
      },
    ],
  })
})
bot.on('interaction', (c) => {
  if (c.type !== 'form' || c.custom_id !== 'timer') return
  const v = c.values.minutes.trim()
  return c.reply(
    /^[1-9]\d{0,2}$/.test(v) && Number(v) <= 120
      ? v + ' min'
      : 'Use 1–120',
  )
})
await bot.login(token)
```

## Sıfırı, tam dakikaları ve bilimsel gösterimi dene

```sh
node form.mjs
```

`/timer` aç. 0, 30, 121 ve 1e2 dene. Yalnızca 30 geçerli önizleme üretmeli. Sayı gibi görünse bile form yanıtları metindir. Örnek zamanlayıcı başlatmaz.

## Dönüştürmeden önce yazımı kontrol et

`trim()` uçlardaki boşlukları temizler. İlk rakam 1 ile 9 arasında olmalı. Ardından en fazla iki rakam gelebilir. Desenin başı ve sonu önemli. Sondaki işaret olmasa `30min` geçerli bir başlangıca sahip olduğu için ilk kontrolden geçebilirdi. Üst sınır ancak bu aşamadan sonra `Number(v)` ile denetlenir.

Boşluklu ` 5 `, `05` ve `5.0` değerlerini karşılaştır. İlki `5 min` olur. Diğer ikisi `Use 1–120` döndürür. Sayısal sınırı tek başına sınamak için `120` ve `121` dene.

## Önizlemeyi hatırlatmaya dönüştürmeden önce

Onayda hatırlatmanın ne zaman gönderileceğini açıkça yaz. Otuz dakika `30 * 60 * 1000` milisaniyedir. Yeniden başlatmadan sonra da çalışması gerekiyorsa hedef zamanı kaydet. İş planlamadan önce [yinelenen gönderimleri denetle](/bots/repeat-tap/). Önizleme tek başına iş oluşturmaz.

## Gece yarısını geçen bir bitiş saati hesapla

Katılımcı UTC ile 23.50’de yirmi dakikalık mola istiyor. Yalnızca “00.10” kaydedersen gün bilgisi kaybolur. Aşağıdaki hesabı `deadline.mjs` dosyasına kaydedip `node deadline.mjs` ile dene.

```js
import assert from 'node:assert/strict'
const start = Date.parse('2026-12-31T23:50:00Z')
const due = start + 20 * 60_000
assert.equal(new Date(due).toISOString(), '2027-01-01T00:10:00.000Z')
assert.equal(due - Date.parse('2027-01-01T00:08:00Z'), 120_000)
```

Beklenen tarih 1 Ocak. Süreç 00.08’de yeniden çalışırsa iki dakika kalmıştır. Bu süreyi kayıtlı bitiş anıyla o anki saat arasındaki farktan hesapla. Baştan yirmi dakika beklersen hatırlatma 00.28’e kayar. Süresi geçmiş bir hatırlatmayı nasıl ele alacağını ayrıca belirle.
