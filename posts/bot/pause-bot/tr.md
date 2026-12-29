---
title: "Güncelleme için Velity botunu duraklatmak gerekir mi?"
description: "Botu duraklatmak bekleyen olayları siler ve yeni API anahtarı gerektirir. Rutin güncellemelerde dinleyiciyi geçerli anahtarla yeniden başlatabilirsin."
date: 2026-12-28
updated: 2026-12-29
order: 1565
related:
  - bot/bot-slot
  - bot/rotate-key
---

**Botu duraklat** bekleyen olayları siler. Devam etmek için yeni API anahtarı gerekir. Botun mevcut erişimini sonlandırmak istediğinde ve bu kaybı kabul edebildiğinde kullan. Sıradan bir yazılım güncellemesinde önce dinleyiciyi kontrollü biçimde yeniden başlatmayı değerlendir.

## Olağan yeniden başlatmayı planla

Bir kulüp botunun etkinlik kayıtlarını aldığını düşün. [Node.js dinleyicisi](/bots/first-bot/) kapanırken `stop()` çağırır. İstemci bekleyen sorguyu keser ve o anda işlediği olayı tamamlar. Sürecin çıkmasını bekle, güncellemeyi yükle ve geçerli anahtarla tek dinleyici başlat.

Kesintiyi kısa tut. Teslim denemelerinin ömrü en fazla 15 dakikadır. Onaylanmamış bir olay tekrar gelebilir. İkinci rezervasyon oluşturmadan önce kendi kayıtlarını kontrol et.

## Bilinçli olarak duraklat

1. **Ayarlar → Bot** bölümünde doğru kullanıcı adını seç. Kendi sisteminde tamamlanmamış işlemleri incele. Hangi talepleri elle karşılaştırman gerekeceğini not al.
2. **Erişim ve güvenlik** altında **Botu duraklat** seçeneğini kullan. Onaylamadan önce bekleyen olayların silineceği uyarısını oku.
3. **Yeni API anahtarı gerekiyor** yazısını doğrula. Geçersiz anahtarla bağlanmaya çalışan dinleyicileri durdur.

## Botu yeniden çalıştır

[Anahtarı yenile](/bots/rotate-key/), hizmet ayarlarını güncelle ve yeni bir dinleyici başlat. Veri değiştirmeyen yeni bir komut gönderip tek yanıt geldiğini doğrula. Kayıt listesini gönderilmiş onaylarla karşılaştır. Eksik talep varsa mevcut rezervasyon olmadığını doğruladıktan sonra kişiden tekrar göndermesini iste.

Yalnızca kişisel hesabına mesaj gelmesini durdurmak istiyorsan [Mesaj izni](/bots/bot-contact/) bölümünü kullan.

## Son üç rezervasyonu karşılaştır

Saat 17.00’de masadaki üç talep farklı durumda. Kayıtları açmadan önce rezervasyon sistemini konuklara ulaşan onaylarla karşılaştır.

- **Aylin’in kaydı ve onayı var.** İkisini de koru. Talebi tekrarlamak ikinci bir koltuğu doldurabilir.
- **Deniz’in kaydı var, yanıt gelmemiş.** Mevcut rezervasyon numarasını kararlaştırdığınız iletişim kanalından doğrula. Yeni kayıt açmadan önce yanıtın gönderiminde hata olup olmadığına bak.
- **Ekin talep göndermiş ama kaydı yok.** Önce henüz tamamlanmamış kayıtları ve boş yerleri kontrol et. Eski işlem sonuçlanmadıysa dinleyici çalışmaya başladığında bir kez yeniden başvurmasını iste.

Başarılı bir ping o anki dinleyiciyi sınar. Önceki taleplerden hangilerinin veritabanına ulaştığını göstermez. Olağan yeniden başlatmalarda yeni kayıt almadan önce [tekrarlanan teslimleri işle](/bots/retry-key/).
