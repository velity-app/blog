---
title: "Velity grubuna bot nasıl eklenir ve ilk komut nasıl denenir?"
description: "Botu kullanıcı adıyla ekleyip “/” yazarak komut listesini aç. Varsayılan izinlerle bot kendisine yöneltilen komutları, etiketleri ve yanıtları alır."
date: 2026-12-28
updated: 2026-12-29
order: 1183
related:
  - bot/ilk-bot
  - groups/bot-permissions
  - bot/grup-etiketleri
  - bot/bot-contact
---

Kulüp, üyelerin sıradaki etkinliği sorgulayabileceği bir takvim botu istiyor. Bunun için bütün yazışmaları bota göndermen gerekmez. Varsayılan erişimle başla. Botu hazırlayan kişiden denemeye uygun bir komut öğren.

## Botu grubu kurduktan sonra ekle

1. Hesabında botların kullanılabildiğini kontrol et. Sahibi veya yöneticisi olduğun mevcut bir grubu aç. Yeni grup kuruyorsan bot eklemeden önce en az bir başka kişi seçmelisin.
2. **Grup bilgisi → Üye ekle** bölümünde botun tam kullanıcı adını ara. Onaylamadan önce hesabı botu hazırlayan kişinin verdiği adla karşılaştır.
3. Gruba dönüp hangi botun katıldığını, işlevini ve bota seslenirken hangi bilgilerin gerekli olduğunu anlat.

## Bota yönlendirilen bir komut dene

Mesaj alanına **/** yaz. Botun program komutu varsa listeden seç, kullanıcı adını kontrol et ve dosya eklemeden metni gönder. [İlk bot örneğiyle](/bots/first-bot/) kurulan bir bot için örnekte kayıtlı komutu kullan.

Ardından normal bir “Ne zaman buluşuyoruz?” mesajıyla karşılaştır. Varsayılan erişim bota yöneltilen komutları, etiketleri ve yanıtları kapsar. Genel sohbette sessiz kalması bu yüzden olağandır. Hangi mesaja cevap vereceğini geliştiricinin yazdığı kod da belirler.

## İlk kulüp buluşmasından önce üç kontrol

Botu hazırlayan kişi örnek `/next` komutunun “Perşembe · 18.30 · Kort 2” yanıtını vermesi gerektiğini söyledi.

1. **Bilginin kaynağına bak.** Yanıtı ders programıyla karşılaştır. Bot geçen haftanın kortunu gösteriyorsa sorumlusundan takvimi güncellemesini iste. Erişim ayarları veriyi düzeltmez.
2. **Alıcıyı doğrula.** İki bot aynı kısayolu sunuyorsa [takvim botunu kullanıcı adına göre seç](/groups/choose-command/). Aynı metinle yeniden sor.
3. **Yanıtın kime ulaştığını kontrol et.** Programı bota bırakmadan önce bir üyeden grupta cevabı bulmasını iste. Kesinleşen programı [duyuru olarak sabitle](/messaging/pin-message/). Böylece doğru kortu bulmak için kimsenin komut çalıştırması gerekmez.

## Komut çalışmazsa

Önce üyeliğe, yazma kuralına ve seçtiğin komuta bak. Botu yöneten kişiden botun çalıştığını ve komutun kayıtlı olduğunu doğrulamasını iste. [Bot izinlerini](/groups/bot-permissions/) yalnızca belirli bir iş için ek erişim gerektiğinde değiştir.
