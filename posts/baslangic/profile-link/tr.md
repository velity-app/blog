---
title: "Velity profiline site bağlantısı nasıl eklenir?"
description: "Bağlantılar alanına portfolyonun herkese açık adresini ekle. Portfolyo hesabından çıkış yapıp profildeki kısa bağlantıyı bir ziyaretçi gibi dene."
date: 2026-12-28
updated: 2026-12-29
order: 1140
related:
  - baslangic/bio
  - baslangic/badges
  - baslangic/rename-user
  - baslangic/handle
---

**Profil → Profili düzenle → Bağlantılar**

URL alanına `https://` dahil tam adresi yapıştır. Özel önizleme parametrelerini çıkar. Kaydet ve profilindeki bağlantıya dokun.

## Düzenleyiciden herkese açık sayfaya

[Biyografine](/getting-started/bio/) “Seramik koleksiyonunu incele” yazdığını düşün. Tarayıcıdaki adres fotoğrafları düzenlediğin panele gidiyor. Önce yayımlanan koleksiyonu aç. Ziyaretçinin göreceği adresi al. Örnek olarak `https://www.example.org/ceramics/` adresini düşün. Kaydederken kendi sitenin adresini kullan.

1. Bağlantılar alanındaki eski değeri değiştir. Kişisel profilde tek adres alanı var. Boşlukla iki adres yapıştırmak iki düğme oluşturmaz.
2. Kaydet ve etiketi incele. Velity gösterirken `https://` bölümünü, baştaki `www.` ifadesini ve sondaki eğik çizgileri kaldırır. Bu örnekte `example.org/ceramics` görmen normal.
3. Etikete dokun. Hem alan adını hem de devamındaki yolu yayımlamak istediğin adresle karşılaştır.

## Ziyaretçi erişim izni ekranıyla karşılaşırsa

Devam etmeden hedefi kontrol et. Portfolyo hizmetinden çıkış yapmışken de dene. Yalnızca düzenleyene açılan bir sayfa ziyaretçiye bozuk bağlantı gibi görünür.

Portfolyo hizmetinde erişimi düzenle veya herkese açık tanıtım sayfasının adresini ekle. Bağlantıyı kaldırmak için alanı temizleyip kaydet ve profiline dön. Biyografide kaldırdığın bağlantıya yönlendiren bir davet kaldıysa onu da sil.

## Tarayıcıda açılan adres neden kaydedilmiyor?

Velity hem hedefi hem de adresten oluşturduğu etiketi denetler. Hedef HTTPS kullanmalı. Etiket en fazla 40 karakter olabilir. Uzun bir sayfa adresi sorunsuz açılsa bile bu ikinci sınırı aşabilir.

Örneğin `https://www.example.org/seramik/el-yapimi-koleksiyon/bahar-sergisi/` adresinin etiketi `example.org/seramik/el-yapimi-koleksiyon/bahar-sergisi` olur. Başlangıç kısmı çıkarıldığında bile etiket çok uzun. Sitende `https://example.org/bahar/` gibi kısa bir adres yayımlayıp aynı sergiye ulaştığını doğrula. Uzun adresi 40. karakterde kesersen ziyaretçi olmayan bir sayfaya gidebilir.
