---
title: Node.js ile ilk Velity botun
description: Bir test botu oluştur ve /ping komutuna yanıt veren ilk kodunu çalıştır.
date: 2026-12-28
order: 4
tags: [geliştirici, JavaScript, SDK, komut]
---

Bu örnekte kendi bilgisayarında çalışan bir bot yazacaksın. Velity’de sohbete `/ping` yazdığında bot aynı konuşmaya `pong` gönderecek. Node.js 22.14 veya üzeri ve Bot API erişimi açık bir Velity hesabı gerekiyor.

## Test botunu hazırla

Velity’de **Ayarlar → Bot** bölümünden yeni bir bot oluştur. API anahtarını güvenli bir yerde sakla. Anahtarı kaynak koduna veya Git deposuna yazma. Çalıştıracağın süreçte `VELITY_BOT_TOKEN` ortam değişkeni olarak tanımla.

> Örnekteki `setCommands` çağrısı botun komut listesini değiştirir. Deneme için ayrı bir bot kullan.

## Paketi kur

Terminalde yeni bir klasör aç ve resmî Node.js paketini yükle.

```sh
mkdir velity-ping
cd velity-ping
npm init -y
npm install velity
```

## Komutu tanımla

Aynı klasörde `ping.mjs` dosyası oluştur. Aşağıdaki kod önce komutu dinlemeye başlar. Bot hazır olduğunda komut listesini Velity’ye gönderir.

```js
import { Client, intents } from "velity"

const token = process.env.VELITY_BOT_TOKEN
if (!token) throw new Error("VELITY_BOT_TOKEN eksik")

const bot = new Client({ intents: [intents.Commands] })
bot.on("command", ctx => {
  if (ctx.name === "ping") return ctx.send("pong")
})
bot.once("ready", () => bot.setCommands([
  { name: "ping", description: "Bot çalışıyor mu?" }
]))
process.once("SIGINT", () => bot.stop())
await bot.login(token)
```

## Yanıtı kontrol et

Terminalden `node ping.mjs` çalıştır. Botun profilinden sohbet başlat ve `/` yazarak komut listesini aç. **ping** komutunu seçip gönder. Sohbette `pong` yanıtını gördüğünde deneme tamamdır.

Yanıt gelmiyorsa terminalde işlemin hâlâ çalıştığını ve aynı anahtarla çalışan başka bir alıcı olmadığını kontrol et. Denemeyi bitirmek için terminalde Ctrl + C kullan.

Bir sonraki komutun için [SDK örneklerini](https://github.com/velity-app/velity-bot-node/tree/main/examples) inceleyebilirsin.
