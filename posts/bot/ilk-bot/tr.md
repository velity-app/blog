---
title: "Node.js ile ilk Velity botunu yaz"
description: "Bilgisayarında çalışan bir bot kur ve özel sohbette /ping komutunu dene. İlk yanıtta süre görünmemesinin nedenini üç örnek ölçümle incele."
date: 2026-12-28
updated: 2026-12-29
order: 4
related:
  - groups/add-bot
  - groups/bot-permissions
  - bot/komutlar
  - bot/parametreler
tags:
  - Node.js
  - JavaScript
  - SDK
---

İlk denemede üç soruyu ayrı ayrı yanıtlayacağız. Node paketi yükleyebiliyor mu? Bot komutu kaydedebiliyor mu? Açtığın sohbete yanıt gönderebiliyor mu? Terminali ve özel sohbeti yan yana aç. Bot güncellemeleri kendisi istediği için bu örneği bilgisayarında çalıştırabilirsin. Dışarıdan erişilebilen bir webhook kurman gerekmez.

## Test botunu hazırla

Bot API erişimi açık bir hesapta **Ayarlar → Bot** üzerinden test botu oluştur. Tek seferlik anahtarı güvenli bir yere kaydet. Çalıştıracağın sürece `VELITY_BOT_TOKEN` ortam değişkeni olarak ver. Koda veya sohbete yapıştırma.

## Paketi kur

Node.js 22.14 veya üstünde boş bir dizinde çalıştır.

```sh
npm init -y
npm install velity
```

## Komutu tanımla

`first-bot.mjs`

```js
import { Client, Intents } from 'velity'
const token = process.env.VELITY_BOT_TOKEN
if (!token) throw Error('Missing VELITY_BOT_TOKEN')
const bot = new Client({ intents: [Intents.Commands] })
process.once('SIGINT', () => bot.stop())
process.once('SIGTERM', () => bot.stop())
bot.once('ready', () =>
  bot.setCommands([
    { name: 'ping', description: 'Build a working ping bot', options: [] },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'ping') return
  const start = Date.now()
  await ctx.reply(last === undefined ? 'pong' : 'pong · ' + last + ' ms')
  last = Date.now() - start
})
/** @type {number | undefined} */
let last
await bot.login(token)
```

## Yanıtı kontrol et

```sh
node first-bot.mjs
```

Özel sohbette botu başlat. İki kez `/ping` gönder. Her komut, **önceki** gönderimin süresiyle bir pong üretmeli. İlk yanıtta ölçüm yoktur. Komut görünmüyorsa ağ geçidi erişimini ve tek dinleyici çalıştığını doğrula. Ctrl+C ile durdur.

## Arka arkaya üç ölçümü yorumla

1. Saat 14.00’te ilk `/ping` komutu `pong` döndürsün. Gönderim 82 ms sürmüş olsun. Kod 82 değerini ancak ilk yanıt gittikten sonra saklayabilir.
2. On saniye bekleyip yeniden gönder. Bu defa `pong · 82 ms` görürsün. Beklediğin on saniye ölçüme girmez. İkinci gönderim 96 ms sürerse üçüncü yanıtta 96 yazar.
3. Betiği yeniden başlat. `last` yalnızca çalışan süreçte tutulduğu için ilk yanıt yine sade gelir.

Sayaç, API’den yanıt beklenen süre dâhil `ctx.reply` çağrısını ölçer. Telefondan bota kadar geçen süre ve yanıtın telefonda görüntülenmesi ölçümün dışında kalır. Bu örnekte tüm sohbetler aynı ölçümü paylaşır. Sohbetleri karşılaştıracaksan ölçümleri sohbet kimliğine göre sakla ve eski kayıtları sil.

## Nerede takıldığını bul

Betiğin bulunduğu dizinde `node -v` ve `npm ls velity` çalıştır. Ardından aynı ortamda `node -p "Boolean(process.env.VELITY_BOT_TOKEN)"` komutunu dene. `true` yalnızca değerin dolu olduğunu gösterir. Anahtar reddedilirse [yenilemeden önce](/bots/rotate-key/) hangi bota ait olduğunu denetle.

Süreç çalışmaya devam ediyorsa [kayıtlı komutlara bak](/bots/command-list/). Listede `ping` varsa aynı botla sohbet başlat ve terminalde hata olup olmadığını kontrol et. Gönderim hatasının dinleyiciye ulaşması için yanıttaki `await` veya `return` ifadesini koru.

## Anahtar almadan neyi sınayabilirsin?

Alıcıyı başlatmadan önce `first-bot.mjs` dosyasının bulunduğu klasörde şu iki komutu çalıştır.

```sh
node --check first-bot.mjs
node --input-type=module -e "import {Client, Intents} from 'velity'; console.log(typeof Client, Intents.Commands)"
```

İlk komut paketleri yüklemeden söz dizimini denetler. İlki sessizce biter ve ikincisi `ERR_MODULE_NOT_FOUND` verirse Node dosyayı okuyabilmiş ama burada SDK’yı bulamamıştır. Başka bir projede kurulum başarılı olsa bile bu dizinde `npm ls velity` çalıştır.

[Velity Node SDK](https://github.com/velity-app/velity-bot-node#login-and-subscriptions) ile `function 2` görmelisin. Buradaki 2, komut aboneliğini temsil eder. İki kontrol de mesaj göndermez. Bağlanmadan önce komutu işleyen kodu da denemek için [yerel bir sohbet benzetimi kur](/bots/test-commands/).
