---
title: Botuna ikinci bir komut ekle
description: /ping komutunu koruyarak /help ekle ve iki komutu tek dinleyicide yönet.
date: 2026-12-28
order: 7
tags: [JavaScript, Node.js, SDK]
---

İlk botta tek bir komut vardı. Şimdi sohbette `/help` yazan biri kullanılabilir komutları görebilsin. Önce çalışan botu Ctrl+C ile durdur.

## Komut listesini birlikte gönder

`setCommands` önceki listeyi değiştirir. Yalnızca yeni komutu gönderirsen menüden `/ping` kaybolur. İlk örnekteki klasörde `commands.mjs` dosyasını oluştur.

```js
import { Client, intents } from "velity"

const bot = new Client({ intents: [intents.Commands] })
const answers = {
  ping: "pong",
  help: "/ping · /help"
}

bot.on("command", ctx => {
  if (Object.hasOwn(answers, ctx.name)) return ctx.reply(answers[ctx.name])
})
bot.once("ready", () => bot.setCommands([
  { name: "ping", description: "Check availability" },
  { name: "help", description: "List commands" }
]))
process.once("SIGINT", () => bot.stop())
await bot.login(process.env.VELITY_BOT_TOKEN)
```

## İki yanıtı da dene

`node commands.mjs` çalıştır ve sohbette `/` yaz. Menüde her iki komut da görünmeli. `/help` listeyi, `/ping` ise `pong` yanıtını verir.

Komut adını tanımlarken başına eğik çizgi koyma. Menüde gördüğün açıklamayı değiştirmek için ilgili `description` değerini düzenleyip botu yeniden başlat.
