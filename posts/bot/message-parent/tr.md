---
title: "Bot komutuyla yanıtlanan mesajı bulma"
description: "/parent komutunun hangi mesaja yanıt olarak yazıldığını fetchReference ile kontrol et. Alıntı olmamasıyla asıl mesaja erişilememesini ayırt et."
date: 2026-12-28
updated: 2026-12-29
order: 1345
related:
  - bot/newer-page
  - mesajlasma/reply
  - bot/cache-hit
  - bot/recent-messages
tags:
  - Node.js
  - JavaScript
  - SDK
---

Birisi programı yanıtlayarak “Hâlâ geçerli mi?” diye soruyor. Sohbetteki son mesaj bir fotoğraf veya ilgisiz bir soru olabilir. Programı bulmak için doğrudan yanıt bağlantısını izle.

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir. Özel bir deneme sohbeti veya botun [tüm mesajları okuyabildiği](/groups/bot-permissions/) bir grup kullan.

## Komutun alıntıladığı mesajı getir

`message-parent.mjs`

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
      name: 'parent',
      description: 'Resolve a visible reply parent',
      options: [],
    },
  ]),
)
bot.on('command', async (ctx) => {
  if (ctx.name !== 'parent') return
  const command = await ctx.message.fetch()
  if (!command.replyToMessageId) return ctx.reply('No quote')
  await command.fetchReference()
  return ctx.reply('Parent available')
})

await bot.login(token)
```

## /parent komutunu alıntılı ve alıntısız çalıştır

```sh
node message-parent.mjs
```

`/parent` komutunu tek başına ve yanıt olarak gönder. Eksik hedef ile reddedilmiş istek farklıdır. Reddedileni hata politikanla işle. Eski mesajı yeni kitleye kopyalama.

## Yanıt zincirini adım adım izle

A mesajında programı paylaş. B ile A’ya düzeltme yaz. Şimdi B’yi yanıtlayarak `/parent` gönder. Tartışma A ile başlamış olsa da komut B’yi gösterir. Bağlantıyı bir kez izlemek yalnızca doğrudan yanıtlanan mesajı getirir.

`/parent` komutunu normal mesaj olarak dene. Komut olayında alıntı bilgisi bulunmayabilir. İlk [geçmiş sorgusu](https://github.com/velity-app/velity-bot-node#collectors-and-history) komut mesajını yükler. Alıntı yoksa ikinci bir sorgu yapmadan `No quote` döndürür. Bot geçmişi okuyamıyorsa önce bu erişim sorununu çöz. Hedef kimliği varsa `fetchReference()` mevcut kanalda tam o kimliği sorgular.

## Erişilemeyen hedefi sorgu hatası olarak ele al

Sorgu eşleşen satır getirmezse SDK `Message unavailable` hatası verir. İzin sorunu da isteği başarısız kılabilir. İkisi de yazarın mesajı sildiğini kanıtlamaz. Bu durumlara “alıntı yok” deme. Yalnızca düzeltmeden sonraki hareketi arıyorsan metni göstermeden [kimliği sınır olarak kullan](/bots/newer-page/).

## Düzeltme de başka bir mesajı yanıtlıyor mu?

İlk soruyla devam sorusunu ayırt etmek istiyorsan komutu yükledikten sonra yalnızca doğrudan yanıtlanan mesajı getir. Başlangıç kontrolünü koruyup işleyicinin sonundaki sorguyla yanıtı şöyle değiştir.

```js
const parent = await command.fetchReference()
return ctx.reply(parent?.replyToMessageId
  ? 'The quoted message is itself a reply'
  : 'No earlier reply reference on the quoted message')
```

Komutu bir kez A’ya, bir kez de B’ye yanıt olarak gönder. A başka mesajı alıntılamıyorsa ikinci yanıtı, B için ilk yanıtı bekle. Böylece A’yı getirmeden B’de bir yanıt bağlantısı bulunduğunu doğrularsın. A’nın hâlâ görünür olduğunu veya düzenleyicinin hangi programı onayladığını öğrenmiş olmazsın. Güncel duyuru için [sabit mesaja bak](/bots/pins/).
