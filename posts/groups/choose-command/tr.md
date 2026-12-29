---
title: "İki bot aynı komutu kullanıyorsa hangisi yanıt verir?"
description: "Velity grubunda aynı adla görünen iki komutu kullanıcı adına göre ayır. Doğru botu seç, gerekli bilgileri ekle ve komut menüsü kaybolursa neyi kontrol edeceğini öğren."
date: 2026-12-29
order: 4
related: [groups/add-bot, bot/grup-etiketleri, groups/bot-permissions, bot/command-list]
---

Bir konferans grubunda iki botun da `/room` komutu olduğunu düşün. `@program` oturumun hangi salonda yapıldığını, `@mekan` ise adı verilen salonun hangi katta olduğunu söylüyor. “Fotoğraf atölyesi nerede?” sorusunun ilk muhatabı program botu. Listede en üstte görünen komutu seçmek yanlış sonuç verebilir.

Buradaki adlar örnek. Kendi grubunda [eklenmiş botların](/groups/add-bot/) sunduğu komutlar ve istedikleri bilgiler farklı olabilir.

## Göndermeden önce alıcıyı seç

1. Grup sohbetinde yeni, boş bir mesaj aç. `/` yaz. Komutların yanında botların kullanıcı adları görünür.
2. `/ro` yazarak listeyi daralt. İki `/room` satırını kullanıcı adı ve açıklamasına göre karşılaştır. Oturum adına göre salon arayan `@program` satırına dokun.
3. Seçim komutu yazı alanına yerleştirir. Henüz mesaj gönderilmedi. Bot oturum adını istiyorsa komutun sonuna ekle. Örneğin `/room Fotoğraf atölyesi` yazıp gönder.
4. Yanıt “Salon B” ise kat bilgisi için yeniden `/room` yaz. Bu kez `@mekan` satırını seç ve salon adını ekle.

Gruptaki botun tam kullanıcı adını biliyorsan [komutta doğrudan belirtebilirsin](/bots/group-mentions/). Örnekte ikinci adım için `/room@mekan Salon B` yazılır. Komutla @ işareti arasına boşluk koyma. Bota yöneltilmiş bir grup mesajı grupta görünür. Kişisel rezervasyon bilgilerini komuta ekleme.

## İki ad aynı göründüğünde

`/room` yazıp devam ettiğinde uygulama hangi botu seçtiğini soruyorsa metni baştan yazma. İlgili satıra dokun, ardından yazdığın bilgilerin hâlâ doğru olduğunu kontrol et. Komut adını değiştirirsen önceki seçime güvenme. Yeni komut için alıcıyı yeniden kontrol et.

Menüde `/room` ile `/rooms` birlikte görünüyorsa bunlar farklı komutlardır. Harfleri yazarken menü aynı başlangıca sahip adları gösterir. Tam adı yazıp boşluk bıraktığında o komutun bilgilerini girmeye başlarsın.

## Program botundan oturum yerine kat bilgisi geldiyse

Sorduğun soruyla gelen yanıtın türünü karşılaştır. “İkinci kat” yanıtı muhtemelen mekân sorgusunun çalıştığını gösterir. “Salon B adlı oturum bulunamadı” ise program botuna salon adını vermiş olabileceğini düşündürür. İki yanıt da mesajın ulaştığı bot açısından doğru olabilir.

Yeni bir mesajda iki işlemin alıcısını açıkça yaz. Bu örnekte önce `/room@program Fotoğraf atölyesi` gönder. Gelen salon adını aynen kullanarak `/room@mekan Salon B` yaz. Atölye farklı saatlerde tekrarlanıyorsa ve program botu iki salon döndürürse yol tarifi istemeden önce görevliyle başlangıç saatini netleştir.

## Menü görünmüyorsa

- Bir mesajı düzenliyorsan veya fotoğrafa açıklama yazıyorsan taslağını koru. Komutu ayrı bir metin mesajı olarak dene.
- Yalnızca `/` yazınca diğer komutlar geliyor ama aradığın ad yoksa küçük harflerle yazımı kontrol et. Grubun yöneticisine hangi botun kurulu olduğunu sor.
- Komut görünüyor ama yanıt gelmiyorsa görevliye botun kullanıcı adını, komutu ve deneme saatini ilet. Botu geliştiren kişi [kayıtlı komutları](/bots/command-list/) ve çalışan kodu karşılaştırabilir. Bu deneme için bota tüm grubu okuma izni vermen gerekmez.
