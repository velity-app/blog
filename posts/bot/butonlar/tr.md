---
title: Mesaja etkileşimli düğme ekle
description: Bir buluşma kartı gönder ve düğmeye dokunan kişiye konumu göster.
date: 2026-12-28
order: 9
tags: [JavaScript, Node.js, SDK]
---

/trip komutu bir kart oluşturacak. Buluşma noktası ise kullanıcı düğmeye dokunduğunda ayrı bir mesaj olarak gelecek.

## İki olayı dinle

Önceki süreci kapat ve `trip.mjs` dosyasına bu örneği kaydet. Komutlar için `Commands`, düğme için `Interactions` aboneliği gerekiyor.

```js
import { Client, intents } from "velity"

const bot = new Client({ intents: [intents.Commands, intents.Interactions] })
bot.once("ready", () => bot.setCommands([
  { name: "trip", description: "Plan a trip" }
]))
bot.on("command", ctx => {
  if (ctx.name !== "trip") return
  return ctx.reply("Kadıköy", {
    components: [{ type: "button", custom_id: "meet", label: "📍" }]
  })
})
bot.on("interaction", ctx => {
  if (ctx.type === "button" && ctx.custom_id === "meet") {
    return ctx.reply("📍 Kadıköy İskelesi")
  }
})
process.once("SIGINT", () => bot.stop())
await bot.login(process.env.VELITY_BOT_TOKEN)
```

## Düğmeyi kontrol et

`node trip.mjs` çalıştır. Sohbette `/trip` gönderip konum simgesine dokun. Yanıtta **Kadıköy İskelesi** görünmeli. Etiketi değiştirsen bile düğmenin kimliği `meet` olarak kalabilir.

Her dokunuş yeni bir etkileşim oluşturur. Bir kayıt işlemi eklersen aynı kişinin ikinci dokunuşunda ikinci bir kayıt açılmadığını da sınamalısın.
