---
title: "Grup botunun mesaj ve üye izinleri nasıl ayarlanır?"
description: "Takvim botun tüm mesajları okumadan da programı sabitleyebilir. Sohbet ayarlarında sabitleme, mesaj silme ve üye çıkarma izinlerini ayrı ayrı düzenle."
date: 2026-12-28
updated: 2026-12-29
order: 1193
related:
  - bot/ilk-bot
  - groups/add-bot
  - bot/grup-etiketleri
  - bot/moderator-pin
---

Takvim botu komutları doğru yanıtlıyor ama haftalık programı sabitleyemiyor. Yalnızca sabitleme iznini verebilirsin. Geniş okuma izni, botun aldığı mesajları değiştirir ancak eksik sabitleme yetkisini sağlamaz.

## Doğru botu bul

Grubun **Sohbet ayarları → Bot izinleri** bölümünü aç. Birkaç bot varsa doğru kullanıcı adının satırını genişlet. Kapalı satır etkin izinleri özetler. Liste görünmüyorsa [bu sohbete bot eklendiğini](/groups/add-bot/) kontrol et.

## Her izni belirli bir işle eşleştir

- **Tüm uygun mesajları oku** ile bot, kendisine hitap edilmese de uygun grup mesajlarını alır. Açmadan önce bunu üyelerle konuş.
- **Mesajları sabitle** izni, [sabitleme komutu](/bots/moderator-pin/) olan bir bot için uygundur.
- **Mesajları sil** ve **Üyeleri çıkar** birbirinden bağımsız yönetim yetkileridir. Bot grup yöneticilerini çıkaramaz veya onların mesajlarını silemez.

## Grubu etkilemeden dene

1. Bir deneme grubunda sahip veya yönetici olarak sabitlemeyi aç. Güncellemeyi bekle, bot satırını yeniden açıp etkin izin sayısına bak.
2. Botun desteklediği komutu zararsız bir örnek metinle gönder. Sabitlenen mesaj alanını kontrol et ve deneme sabitlemesini kaldır.
3. Diğer izinleri kapalı bırak. Bir izin işlemi mümkün kılar ama bota yeni komut öğretmez. Sonuç alamazsan botu yazan kişiyle komutun işleyişini kontrol et.

Düğmelerin kapalı olması yetki eksikliğine, süren bir güncellemeye veya hataya işaret edebilir. Botlar devre dışı kaldığında yeni izin açılamasa bile mevcut izinler geri alınabilir.

## Bot tam olarak neyi sabitledi?

Örnekteki `/mark` botu düzenleyenin hesabını kontrol eder, ardından komut mesajını bir günlüğüne sabitler. `/mark` komutunu takvime yanıt olarak göndersen bile bu örnekte sabitlenen öğe **komutun kendisi** olur. Denemenin başarılı olduğuna karar vermeden önce sabit öğeyi açıp asıl metni oku.

Yanlış öğe sabitlendiyse **Tüm uygun mesajları oku** ayarı hedefi düzeltmez. Bir yöneticiden [takvimin kendisini sabitlemesini](/messaging/pin-message/) iste ve geliştiriciye komutun hangi mesajı seçtiğini sor. Komut yalnızca düzenleyende çalışıyorsa grubun izinlerini değiştirmeden önce botun komutu kimlerden kabul ettiğini öğren.
