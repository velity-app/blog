---
title: "Velity botunun API anahtarı nasıl yenilenir?"
description: "Eski anahtar hemen geçersiz olur. VELITY_BOT_TOKEN değerini güncelle, Node.js dinleyicisini yeniden başlat ve anahtarı göstermeden bağlantıyı sına."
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

## Önceki anahtarla çalışan hizmeti bul

Saat 10.00’da dinleyicinin anahtarını değiştirdin. Deneme komutu 10.02’de çalıştı. Saat 11.00’de ise saatlik yayın görevi kimlik doğrulamasında takıldı. Komutun başarısı yalnızca dinleyicinin yeni sürümü aldığını gösterir. Yayın görevinin değeri nereden okuduğunu, ortamını ve sürecin ne zaman başladığını denetle.

Her süreç için botun kullanıcı adını, hizmet adını, gizli değerin **sürüm etiketini** ve son başarılı kontrol saatini kaydet. Görevi güncel sürümle yeniden başlat. Planlı yayını sürdürmeden önce ilk denemenin gönderi oluşturup oluşturmadığına bak ve [ilk yayın anahtarını](/bots/publish-text/) koru. Bu anahtar tek bir gönderimi tanımlar ve erişim anahtarını yenilediğinde değişmez.
