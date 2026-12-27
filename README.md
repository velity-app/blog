# Velity Blog

[blog.velity.app](https://blog.velity.app) için Türkçe kullanım ve geliştirici yazıları. Her yazı [posts](posts/) altında bir Markdown dosyasıdır. Node.js derleyicisi statik HTML üretir. Okurlar JavaScript kapalıyken de yazıları okuyabilir.

## Yerel geliştirme

Node.js 22.14 veya üzeri ve npm gerekir.

```sh
git clone https://github.com/velity-app/blog.git
cd blog
npm ci
npm run dev
```

[Yerel önizlemeyi](http://127.0.0.1:4321) aç. Değişiklikten sonra sayfayı yenile. Sistem dizin izlemeyi desteklemiyorsa `node src/dev.js` ile sunucuyu başlat ve düzenlemelerden sonra yeniden çalıştır.

## Yazı ekleme

Örneğin `posts/bot/komutlar.md` dosyası `/posts/bot/komutlar/` adresinde yayımlanır. İlk klasör konuyu belirler. Doğrudan `posts/` içine eklenen yazılar Genel altında görünür. Dosya ve klasör adlarında küçük ASCII harfleri, rakamlar ve kelimeler arasında kısa çizgi kullan. Yayımlanan dosyanın yerini değiştirmek adresini ve kayıtlı yer imlerini etkiler.

En kısa biçimde bir `# Başlık` ve bir paragraf yeterlidir. İlk paragraf kart özeti olur. Daha fazla denetim için dosyanın başına YAML ekleyebilirsin.

```md
---
title: Bot komutlarını düzenle
description: Komut adlarını seç ve her komut için kısa bir açıklama yaz.
date: 2026-12-28
tags: [bot, komut]
cover: bot
order: 10
draft: true
---

Komut listesini hazırlamadan önce [ilk botunu oluştur](/posts/bot/ilk-bot/).

## Komut adını seç

Kısa ve hatırlanabilir bir ad kullan.
```

- Yayın için `draft: true` satırını kaldır. Derleyici taslakları ve boş dosyaları atlar. **Herkese açık depoya gönderilen taslakları herkes okuyabilir.**
- `title` varsa gövdede `##` ile bölümlere başla. Başlık düzeylerini sırayla kullan. İkinci ve üçüncü düzey başlıklar bölüm menüsüne girer. Ham HTML metin olarak gösterilir.
- `date` için `YYYY-MM-DD` kullan. En yeni tarih öne gelir. Aynı tarihte küçük `order` değeri önceliklidir. Varsayılan değer 100. Tarihsiz yazılar sona gelir. Tarih alanı yayını zamanlamaz.
- `cover: bot` [assets/bot.webp](assets/bot.webp) görselini seçer. Yeni bir kapak için [assets](assets/) içine yaklaşık 2∶1 oranında bir WebP ekle. Alanı atlarsan konunun kapağı kullanılır.
- Yeni konu klasörleri otomatik listelenir. Türkçe etiket, Lucide simgesi ve varsayılan kapak için [topics](src/content.js) tablosunu düzenle.
- Site içi bağlantılarda son eğik çizgiyi koru. Örneğin `/posts/gizlilik/hesap/#hesabini-gizle` bir bölüme gider. Aynı sayfada `#hesabini-gizle` yeterli. Görselleri `/assets/` altından bağla.

## Mimari ve testler

[İçerik okuyucu](src/content.js) YAML alanlarını doğrular, Markdown işler ve kodu renklendirir. [Şablonlar](src/site.js) ana sayfa, yazı ve 404 görünümlerini üretir. [Derleyici](src/build.js) yazıların iç bağlantılarını, bölüm kimliklerini ve kapaklarını kontrol eder. HTML, görseller, yerel fontlar, arama dizini, RSS, robots.txt ve site haritası `dist/` klasörüne yazılır.

[Tarayıcı kodu](assets/app.js) ilk aramada dizini yükler. Başlık, özet, etiket ve gövdede Türkçe karakterlerle veya ASCII karşılıklarıyla arama yapılabilir. Tema ve yer imleri tarayıcıda saklanır. Konu, sıralama ve arama adres çubuğundan paylaşılabilir.

```sh
npm run check
npx playwright install chromium
npm run e2e
```

`npm run check` [birim testlerini](tests/content.test.js) ve üretim derlemesini çalıştırır. [Playwright testleri](e2e/blog.spec.js) mobil ve masaüstü görünümünü kontrol eder. Chrome kuruluysa Chromium kurulumunu atlayıp `CHROME=1 npm run e2e` çalıştırabilirsin.

## Yayın

[GitHub Actions](.github/workflows/pages.yml) ana dala açılan değişiklik isteklerinde derleme ve test yapar. `main` dalına gönderilen veya bu dalda elle başlatılan başarılı çalışmalarda yalnızca `dist/` GitHub Pages’e yüklenir. Pages kaynağı GitHub Actions, özel alan adı `blog.velity.app` ve DNS kaydı `blog CNAME velity-app.github.io.` olmalıdır.

[RSS](https://blog.velity.app/rss.xml) son 50 yazıyı, [site haritası](https://blog.velity.app/sitemap.xml) yayımlanan tüm yazıları içerir.
