---
title: "Velity’de botu sildim, kontenjan neden hâlâ dolu?"
description: "Silme onaylanınca API anahtarı hemen geçersiz olur. Yeni bot için yer, silme işlemi tamamlanıp sayaç düştüğünde açılır. Duraklatılan botlar da yer tutar."
date: 2026-12-28
updated: 2026-12-29
order: 1595
related:
  - bot/pause-bot
  - bot/rotate-key
---

Botun yeri silme işlemi bittiğinde açılır. Onay verdiğin anda anahtar çalışmayı bırakır. Bu nedenle eski bot çevrimdışıyken sayaç hâlâ kontenjanın dolu olduğunu gösterebilir.

## Bir şey silmeden önce sayaca bak

Botun sahibi olan hesapta **Ayarlar → Bot** bölümünü aç. Kullanılan sayı ile görünen sınırı karşılaştır. Örneğin “3 / 3” tüm yerlerin dolu olduğunu gösterir. “2 / 3” görmene rağmen oluşturma kapalıysa hizmetin kapalı olduğuna dair bir uyarı veya devam eden işlem olup olmadığına bak.

Duraklatılmış botun profili kalır ve kontenjan kullanır. Kısa kesinti için [dinleyiciyi yeniden başlat veya botu duraklat](/bots/pause-bot/). Kayıp anahtar için [anahtarı yenile](/bots/rotate-key/). İki durumda da kimliği silmen gerekmez.

## Doğru botu kullanımdan kaldır

`studio_test_bot` ve `studio_events_bot` adında iki botun olduğunu düşün. Kulübün grup sohbetlerinde hangi kullanıcı adının geçtiğini doğrula. Hangi hizmetin deneme botunu kullandığını kontrol edip o dinleyiciyi durdur. Kendi ayarlarını ve gerekli kayıtları koru.

1. Kullanmadığın botu seçip **Botu sil** seçeneğini aç.
2. Kalıcı silme uyarısındaki kullanıcı adını notlarınla karşılaştır. Eşleşmiyorsa iptal et.
3. Yalnızca botu kalıcı olarak kaldırmak istiyorsan onayla. İşlem geri alınamaz.

## Yer açılmasını bekle

Listeyi yenilenirken açık bırak veya yönetim ekranını sonra yeniden aç. **Siliniyor** işlemin sürdüğünü gösterir. [Başka bir bot oluşturmadan](/bots/bot-username/) önce eski satırın kaybolduğunu ve sayacın düştüğünü doğrula. İlk işlemi hızlandırmak için ikinci bir bot silme.

## Yeni sürüm için ayrı bir yer gerekir mi?

Atölye cuma günü program komutunu değiştirecek olsun. Kullanıcı kitlesi, profil ve bot kimliği aynı kalıyorsa yeni komut mantığını [çevrimdışı komut testleriyle](/bots/test-commands/) hazırla. Dinleyiciyi yeniden başlatacağın saati belirle ve önceki sürümü hazır tut. Bu güncelleme için ikinci bir profil açman gerekmez.

Kendi kimliğiyle çalışacak ikinci bir şube içinse açılışı ekranda görünen kontenjana göre planla. Eski bot siliniyorsa yeni bir kullanıcı adı duyurmadan önce yönetim ekranında yer açıldığını gör. Dinleyicinin çevrimdışı olması tek başına kontenjan hakkında bilgi vermez.
