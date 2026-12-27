---
title: Grup sohbetinde etiketlere yanıt ver
description: Bot etiketlendiğinde komut öner ve aynı grupta yanıtı sına.
date: 2026-12-28
order: 10
tags: [JavaScript, Node.js, SDK]
---

Grup sahibi veya yöneticisi test botunu gruba ekleyebilir. Bir kullanıcı botu etiketlediğinde ona kullanabileceği bir komut gösterelim.

## Etiketleri dinle

Çalışan örneği durdur. Aşağıdaki kodu `mentions.mjs` olarak kaydet. Dinleyicileri girişten önce tanımla.

```js
import { Client, intents } from "velity"

const bot = new Client({ intents: [intents.Commands, intents.Mentions] })
bot.once("ready", () => bot.setCommands([
  { name: "ping", description: "Check availability" }
]))
bot.on("mention", message => message.reply("/ping"))
bot.on("command", ctx => {
  if (ctx.name === "ping") return ctx.reply("pong")
})
process.once("SIGINT", () => bot.stop())
await bot.login(process.env.VELITY_BOT_TOKEN)
```

## Grup içinde dene

`node mentions.mjs` çalıştır. Grupta botun kullanıcı adını etiketle. Botun önerdiği `/ping` komutunu gönder ve `pong` yanıtını kontrol et. Birden fazla bot aynı komutu sunuyorsa kendi botunu seç.

Etiket aboneliği tüm grup mesajlarına erişim vermez. Kullanıcıya özelden yazmak için de grup etkileşimi yeterli değildir.
