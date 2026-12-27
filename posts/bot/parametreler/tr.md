---
title: Komut parametrelerini doğrula
description: /echo ile birden fazla kelimeyi oku ve eksik girişleri yakala.
date: 2026-12-28
order: 8
tags: [JavaScript, Node.js, SDK]
---

`/echo merhaba dünya` komutunda iki kelime de yanıtın parçası olmalı. Son seçenek `STRING` ise SDK kalan sözcükleri birlikte alır.

## Metni seçenek olarak tanımla

Önceki süreci durdur. Aşağıdaki bağımsız örneği aynı klasörde `echo.mjs` olarak kaydet. Bu kez test botunun menüsünde yalnızca `/echo` olacak.

```js
import { Client, intents } from "velity"

const bot = new Client({ intents: [intents.Commands] })
bot.once("ready", () => bot.setCommands([{
  name: "echo", description: "Repeat a phrase",
  options: [{ name: "text", type: "STRING", required: true, description: "Phrase" }]
}]))
bot.on("command", ctx => {
  if (ctx.name !== "echo") return
  const text = ctx.options.getString("text")
  if (!ctx.options.valid || !text?.trim()) return ctx.reply("/echo hello")
  return ctx.reply(text)
})
process.once("SIGINT", () => bot.stop())
await bot.login(process.env.VELITY_BOT_TOKEN)
```

## Boş değerleri dene

`node echo.mjs` ile başlat. `/echo merhaba dünya` gönderdiğinde yanıt `merhaba dünya` olmalı. Metin olmadan bir istek ulaşırsa bot örnek kullanımı gösterir.

Adı değiştirirken seçenek tanımını ve `getString` çağrısını birlikte güncelle. İsimler uyuşmazsa okuyucu `undefined` döndürür.
