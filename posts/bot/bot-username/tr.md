---
title: "Velity botları için kullanıcı adı kuralları ve örnekleri"
description: "Görünen ad “Çınar Atölye Programı” olabilir. Kullanıcı adı için küçük a–z harfleri, rakamlar ve alt çizgiyle 3–30 karakterlik bir ad seç."
date: 2026-12-28
updated: 2026-12-29
order: 1585
related:
  - bot/ilk-bot
  - bot/rotate-key
  - bot/avatar
  - bot/publish-image
---

Kodu hiç çalışmamış olsa bile botu oluşturduğun anda profili herkese açılır. Grup etiketinde tanınacak bir ad ve insanların yazımını tahmin etmek zorunda kalmayacağı bir kullanıcı adı seç.

## Kullanıcı adıyla görünen adı ayrı kontrol et

Seramik atölyen için program botu hazırladığını düşün. Görünen ada **Çınar Atölye Programı**, kullanıcı adına `cinar_program_bot` yazmayı dene. Kullanıcı adının başına @ ekleme. Küçük a–z harfleri, rakamlar ve alt çizgiden oluşan **3–30 karakter** kullan.

“Çınar Program” boşluk ve izin verilen aralığın dışında harfler içerir. `cinar-program` içinde kısa çizgi vardır. `support` geçerli karakterlerden oluşsa da ayrılmış bir addır. İstediğin adı başkası aldıysa `cinar_iskele_bot` gibi şubeyi belirten bir seçenek dene.

## İnsanların doğrulayabileceği bir profil oluştur

1. Bot API erişimi açıkken **Ayarlar → Bot → Bot oluştur** yolunu izle. Önce [bot kontenjanına](/bots/bot-slot/) bak.
2. En fazla 300 karakterlik bir açıklama yaz. Örneğin “Çınar İskele atölyesinin saatlerini listeler. Rezervasyonlar atölyede yapılır.” İnsanların gerçekte ne yapabileceğini belirt.
3. En fazla beş farklı HTTPS bağlantısı ekle. Hedefleri kontrol edip tekrarları kaldır. Özel erişim bağlantılarını ve anahtarları ekleme.
4. **Devam** seçeneğiyle kullanıcı adını, açıklamayı ve bağlantıları duyurmak istediğin kimlikle karşılaştır.

## Oluşturduktan sonra doğrula

Botu oluşturup tek seferlik API anahtarını güvenle sakla. Profilini açıp görünen bilgileri kontrol et. [Dinleyiciyi kendi ortamında çalıştır](/bots/first-bot/) ve kullanıcıları davet etmeden önce zararsız bir komutla dene.

## Adı kullanılacağı yerde dene

Oluşturmadan önce seçtiğin kullanıcı adıyla örnek bir duyuru yaz. “Cumartesi saatlerini @cinar_iskele_bot hesabına sorabilirsin” cümlesini atölyeyi bilen ama botu hiç görmemiş birine okut. Hangi şubeyi temsil ettiğini ve rezervasyon alıp almadığını anlayabiliyor mu?

Deneme botuyla asıl botun adı **Çınar Program** ise herkese açık adın içine şubeyi ekle. Deneme profilini de açıkça işaretle. Botu oluşturup deneme grubuna ekledikten sonra gruptaki etiketten profili aç. Duyuruyu dağıtmadan önce kullanıcı adını ve bağlantıları metinle karşılaştır. Aynı komutu iki bot sunuyorsa [doğru botun nasıl seçileceğini](/groups/choose-command/) göster.
