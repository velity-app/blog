---
title: "Velity botunun API anahtarını yenileme ve dinleyiciyi başlatma"
description: "Kayıp veya açığa çıkan anahtarı değiştir, VELITY_BOT_TOKEN değerini güncelle ve anahtarı yazdırmadan doğru botun yanıt verdiğini doğrula."
date: 2026-12-28
updated: 2026-12-29
order: 1555
related:
  - bot/ilk-bot
  - bot/bot-username
  - bot/pause-bot
  - bot/bot-slot
---

Anahtarı yenilediğinde önceki değer hemen geçersiz olur. İki anahtarın birlikte çalıştığı bir geçiş süresi yoktur. Planlı değişiklikte dinleyicinin yeni ayarlarını önceden hazırla. Anahtar açığa çıktıysa gecikmeden iptal et ve nerede göründüğünü incele.

## Etkilenen botu belirle

Herkese açık bir program botun ve ayrı bir deneme botun olduğunu düşün. **Ayarlar → Bot** ekranındaki tam kullanıcı adını güncelleyeceğin hizmetle karşılaştır. Anahtarı hangi hizmetin nereden okuduğunu belirle. Bilgisayarındaki benzer adlı ortam deneme botuna ait olabilir.

## Anahtarı değiştir

1. Eski dinleyiciyi durdur ve eski değerle otomatik başlamasını önle. [Node.js örneğinde](/bots/first-bot/) Ctrl+C istemciyi durduran işlevi çağırır.
2. **Erişim ve güvenlik → Anahtarı yenile** yolunu izle. Onaydaki kullanıcı adını oku. Yalnızca doğru bot için onay ver.
3. Tek seferlik ekranda **Anahtarı kopyala** seçeneğini kullanıp yeni değeri güvenli biçimde sakla. Uygulamadan ayrıldığında ekran kapanabilir. Anahtarı sohbete, kaynak koda, ekran görüntüsüne veya günlüklere ekleme.
4. Örnekte sürece `VELITY_BOT_TOKEN` olarak verilen gizli değeri güncelle. Yeni bir süreç başlat. Çalışan SDK istemcisinin anahtarı kullanım sırasında değiştirilemez.

## Anahtarı göstermeden doğrula

Tek dinleyici çalıştır. Hazır olduğunda kullanıcı adını kontrol et ve veri değiştirmeyen mevcut bir komut gönder. Deneme botunda `/ping` komutuna `pong` gelmeli. Canlı botun komut listesini deneme betiğiyle değiştirme.

Tek seferlik değeri kaybettiysen tekrar yenile. Giriş hâlâ başarısızsa hizmetin hangi sürümü yüklediğini ve [bağlantı olaylarını](/bots/connection-log/) anahtarı yazdırmadan incele.
