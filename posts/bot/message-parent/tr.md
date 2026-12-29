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

[Test botunu](/bots/first-bot/) hazırla. Önceki dinleyiciyi durdur. Bu örnek botun komut listesini değiştirir.

## Uygulama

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
  if (!ctx.message.replyToMessageId) return ctx.reply('No quote')
  await ctx.message.fetchReference()
  return ctx.reply('Parent available')
})

await bot.login(token)
```

## Deneme

```sh
node message-parent.mjs
```

`/parent` komutunu tek başına ve yanıt olarak gönder. Eksik hedef ile reddedilmiş istek farklıdır. Reddedileni hata politikanla işle. Eski mesajı yeni kitleye kopyalama.

## Yanıt zincirini adım adım izle

A mesajında programı paylaş. B ile A’ya düzeltme yaz. Şimdi B’yi yanıtlayarak `/parent` gönder. Tartışma A ile başlamış olsa da komut B’yi gösterir. Bağlantıyı bir kez izlemek yalnızca doğrudan yanıtlanan mesajı getirir.

`/parent` komutunu normal mesaj olarak dene. İlk kontrol ağ isteği yapmadan `No quote` döndürür. Hedef kimliği varsa `fetchReference()` mevcut kanalda tam o kimliği sorgular.

## Erişilemeyen hedefi sorgu hatası olarak ele al

Sorgu eşleşen satır getirmezse SDK `Message unavailable` hatası verir. İzin sorunu da isteği başarısız kılabilir. İkisi de yazarın mesajı sildiğini kanıtlamaz. Bu durumlara “alıntı yok” deme. Yalnızca düzeltmeden sonraki hareketi arıyorsan metni göstermeden [kimliği sınır olarak kullan](/bots/newer-page/).
