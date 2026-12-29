---
title: "Velity bot komutlarını Node.js ile çevrimdışı test etme"
description: "Bot anahtarı olmadan node:test ve Velity SDK ile sekiz senaryoyu çalıştır. Çift yanıtı, eksik bilgiyi ve başka bir komuta yanlışlıkla verilen yanıtı yakala."
date: 2026-12-29
order: 5
related: [bot/seat-count, bot/parametreler, bot/komutlar, bot/quoted-options]
tags: [Node.js, JavaScript, SDK, testing]
---

Kafe botuna `/preview 3 North Club` komutunu ekledin. Görevli, North Club için iki masa gerektiğini söyleyen tek bir yanıt bekliyor. Aynı kodun `/help` komutuna hiç yanıt vermemesi de önemli. Her değişiklikten sonra yalnızca geçerli bir sipariş denersen ikinci kez gönderilen bir mesajı veya başka komutlara karışan kodu gözden kaçırabilirsin.

Testte SDK’nın gerçek komut ayrıştırıcısını kullanacağız. Gelen olayı ve yanıtı sohbete gönderen işlevi kendimiz oluşturacağız. [Paketi kurduktan](/bots/first-bot/#install-the-package) sonra bu testler için internet bağlantısı veya bot anahtarı gerekmez. Testler komut menüsüne dokunmaz ve rezervasyon oluşturmaz.

## Komutu işleyen kodu bağlantıdan ayır

İlk dosyayı `preview.mjs` adıyla kaydet. Her masaya iki kişi oturuyor. Kafe bir ile altı kişi arasındaki grupları kabul ediyor. Son STRING alanı [grup adının tamamını](/bots/arguments/) alıyor.

```js
export const options = [
  { name: 'count', type: 'INTEGER', required: true, description: 'Guests' },
  { name: 'name', type: 'STRING', required: true, description: 'Party name' },
]

export async function preview(ctx) {
  if (ctx.name !== 'preview') return
  const count = ctx.options.getInteger('count')
  const name = ctx.options.getString('name')?.trim()
  if (!ctx.options.valid || !name || count === undefined) {
    return ctx.reply('Try /preview 2 North Club')
  }
  if (count < 1 || count > 6) return ctx.reply('Choose 1–6 guests')
  return ctx.reply(name + ' · tables ' + Math.ceil(count / 2))
}
```

Sıfır geçerli bir tam sayı olduğu için ayrıştırıcıdan geçer. Kafe ise sıfır kişiye masa ayırmaz. Bu iki kontrolü ayırdığında görevli, `2.5` gibi bir yazım hatasıyla yedi kişilik bir grup için başka düzenleme gerektiğini söyleyen uyarıyı birbirinden ayırabilir.

## Gönderilen bütün yanıtları kaydet

İlk dosyanın yanına `preview.test.mjs` dosyasını ekle. CommandOptions’a yalnızca komut adından sonra gelen metni ver. Komut adı işlevin eline ayrı bir alan olarak geçiyor.

```js
import test from 'node:test'
import assert from 'node:assert/strict'
import { CommandOptions } from 'velity'
import { options, preview } from './preview.mjs'

const hint = 'Try /preview 2 North Club'
const range = 'Choose 1–6 guests'
const cases = [
  ['preview', '1 Ada', ['Ada · tables 1']],
  ['preview', '3 North Club', ['North Club · tables 2']],
  ['preview', '6 Red', ['Red · tables 3']],
  ['preview', '0 Blue', [range]],
  ['preview', '7 Gold', [range]],
  ['preview', '2.5 Blue', [hint]],
  ['preview', '2 "   "', [hint]],
  ['help', '3 North Club', []],
]

for (const [name, raw, expected] of cases) {
  test('/' + name + ' ' + raw, async () => {
    const replies = []
    await preview({
      name,
      options: new CommandOptions(options, raw),
      reply: async text => { replies.push(text) },
    })
    assert.deepEqual(replies, expected)
  })
}
```

Dizinin tamamını karşılaştırmak yanıtların metnini, sayısını ve sırasını denetler. Yalnızca son yanıta baksan botun önce kullanım ipucu, hemen ardından doğru sonucu gönderdiği bir hata gözden kaçardı. Boş dizi de bir beklentidir. Bu işlevin `/help` komutuna karışmadığını gösterir.

## Testleri çalıştır ve hatayı yakaladıklarını doğrula

```sh
node --test preview.test.mjs
```

Sekiz testin de geçmesini bekle. Şimdi ilk dosyada `Math.ceil` yerine geçici olarak `Math.floor` yaz ve tekrar çalıştır. Bir ve üç kişilik örnekler başarısız olmalı. Altı kişilik test geçmeye devam eder çünkü üç masa tam dolar. `Math.ceil` ifadesini geri koy ve testleri yeniden çalıştır.

Kendin bir satır eklemeyi dene. Komut adı `'preview'`, girdi `'2'`, beklenen sonuç `[hint]` olsun. Grup adının eksik olmasıyla yalnızca boşluklardan oluşması aynı yardım mesajını vermeli. Test sayısı dokuza çıkmalı.

## Gerçek botla neyi denemek gerekir?

Testler girdinin nasıl okunduğunu ve işlevin hangi kararı verdiğini sınar. Komutun kayıtlı olduğunu, olayın bota ulaştığını veya sohbetin yanıtı kabul ettiğini gösteremez. Deneme botunda tanımı [mevcut komut listene](/bots/commands/) ekle ve oturum açmadan önce dinleyiciyi bağla.

```js
import { options, preview } from './preview.mjs'
commands.push({ name: 'preview', description: 'Estimate tables', options })
bot.on('command', preview)
```

Bu parça önceki örnekteki `commands` dizisinin ve `bot` istemcisinin hazır olduğunu varsayar. Mevcut setCommands çağrısı menüyü yenilemeden önce tanımı yalnızca bir kez ekle. Önce `/preview 3 North Club`, ardından `/help` gönder. Bir masa hesabı ve normal yardım yanıtı gelmeli. İkisi de gelmezse hesaplama kodunu değiştirmeden önce [kayıtlı komut adlarına](/bots/command-list/) bak.

## Yanıt gönderilemediğinde hatanın iletildiğini doğrula

Her zaman başarılı olan bir taklit, eksik `return` ifadesini gizleyebilir. `preview.test.mjs` dosyasına aşağıdaki bağımsız testi ekle. Burada sohbet gönderimi reddediyor. Test, aynı hatanın çağıran koda ulaşmasını bekliyor.

```js
test('propagates the send failure', async () => {
  const failure = new Error('chat unavailable')
  await assert.rejects(preview({
    name: 'preview',
    options: new CommandOptions(options, '2 Ada'),
    reply: async () => { throw failure },
  }), error => error === failure)
})
```

`node --test preview.test.mjs` komutunu tekrar çalıştır. Başlangıçtaki sekiz satırla birlikte artık dokuz test geçmeli. İşleyici hatayı yakalayıp normal biçimde dönerse kontrol başarısız olur. Bu ayrım önemli çünkü [alıcı tamamlanan işlemi onaylar](/bots/retry-key/). Gizlenen bir hata konuğun yanıtsız kalmasına yol açabilir.
