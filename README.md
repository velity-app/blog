# Velity Blog

[Velity Blog](https://blog.velity.app) Türkçe ve İngilizce yayın yapar. [Yazılar](posts/) Markdown biçiminde tutulur. GitHub Pages, Node.js ile derlenen statik HTML'yi sunar. JavaScript kapalıyken de kategori, sayfalama, seri ve yazı bağlantıları çalışır.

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

Her yazıya `posts/<konu>/<yazi>/` altında kendi klasörünü aç. Klasör yolu, çevirileri ve kayıtları birbirine bağlayan kalıcı kimliktir. Küçük ASCII harfleri, rakamlar ve kelimeler arasında kısa çizgi kullan. İç içe klasörler de kullanılabilir.

| Kaynak | Yayın adresi |
| --- | --- |
| [Türkçe](posts/bot/ilk-bot/tr.md) | [/bot/ilk-bot/](https://blog.velity.app/bot/ilk-bot/) |
| [İngilizce](posts/bot/ilk-bot/en.md) | [/en/bots/first-bot/](https://blog.velity.app/en/bots/first-bot/) |

Örneğin `posts/bot/olaylar/tr.md` için aşağıdaki yapıyla başla.

```md
---
title: Bot olaylarını dinle
description: Bir komutu yakala ve yanıtın doğru sohbete gittiğini kontrol et.
date: 2026-12-28
order: 20
tags: [bot, komut]
related: [bot/ilk-bot]
draft: true
---

Önce [test botunu oluştur](/bot/ilk-bot/).

## İlk dinleyiciyi ekle

Dinleyiciyi oturum açmadan önce tanımla.
```

Aynı klasördeki `en.md` dosyasına İngilizce başlık, özet, metin ve etiketleri yaz. `slug: events` ile adresi `/en/bots/events/` yap. Gövdede `/en/bots/first-bot/` gibi o dildeki adresi kullan. `related` iki dilde de aynı klasör kimliğini kullanır.

- `date` zorunlu yayın günüdür. `updated` ile son güncelleme gününü ayrıca belirtebilirsin. Her ikisi de `YYYY-MM-DD` biçimindedir. Tarihler yayını zamanlamaz. Aynı günde küçük `order` değeri öne çıkar. Varsayılan değer 100. Eşitlikte klasör kimliği belirleyicidir.
- `title` yerine ilk satırda tek bir H1 kullanabilirsin. `description` eksikse ilk paragraf kart özetine dönüşür. Gövdede başlık seviyelerini atlama. H2 ve H3 başlıkları bölüm menüsünde görünür. Ham HTML metin olarak gösterilir.
- `cover: bot` [bot kapağını](assets/bot.webp) seçer. Alanı atlarsan konu kapağı kullanılır. Yeni bir kapak için [assets](assets/) içine yaklaşık 2∶1 oranında bir WebP ekle. Seri kartlarında ikinci adımdan itibaren adım numarası ve bölüm adı görünür.
- Yeni konular kendiliğinden listelenir. İki dildeki başlık, İngilizce kategori adresi, Lucide simgesi ve kapak için [topics](src/content.js) tablosuna satır ekle.
- İç bağlantıları kökten başlat, son eğik çizgiyi koru. `/gizlilik/hesap/#hesabini-gizle` bir bölüme gider. Aynı sayfada `#hesabini-gizle` yeterli.
- Yayın için `draft: true` satırını kaldır. Derleyici boş dosyaları ve taslakları atlar. **Herkese açık depoya gönderilen taslaklar GitHub'da okunabilir.**

## Bağlantılı yazılar ve seriler

Bağımsız yazılar için `related` alanına konu ve yazı klasörünü yaz. [İçerik okuyucu](src/content.js) bu ilişkileri ve gövdedeki doğrudan yazı bağlantılarını iki yönde değerlendirir. İlgili yazılarda aynı kategoriden öneriler de bulunabilir.

Bir konudaki sıralı anlatım için [bot serisi](posts/bot/series.yml) gibi `posts/<konu>/series.yml` oluştur. Dosya birden fazla seri içerebilir. Her bölümde yazının konuya göre klasör adını kullan.

```yaml
- title: { tr: Node.js ile bot geliştirme, en: Building a bot with Node.js }
  sections:
    - title: { tr: Başlangıç, en: Getting started }
      posts: [ilk-bot, komutlar]
    - title: { tr: Parametreler, en: Arguments }
      posts: [parametreler]
```

Yeni adım eklerken yazıyı her iki dilde hazırla, sonra bölümdeki listeye ekle. Liste sırası yayın tarihinden bağımsızdır. Adım numarası, önceki ve sonraki bağlantıları ile bölüm menüsü otomatik üretilir. Eksik yazı, aynı adımı iki kez kullanma veya yarım çevrilmiş seri derlemeyi durdurur. Tamamlanan adımlar, tema ve yer imleri tarayıcıda saklanır. Konu ekranı tamamlanmamış ilk adımdan devam eder.

## Dil, gezinme ve SEO

Türkçe kök dizinde, İngilizce `/en/` altında yayımlanır. Dil bağlantısı varsa aynı yazıya, konuya veya liste sayfasına gider. Eksik çeviriye bağlantı üretilmez. Tarayıcı dili otomatik yönlendirme yapmaz. Dil değiştirirken arama metni çevrilmeden korunur ve yeni dilin dizininde aranır.

[Ana sayfa ve konu listeleri](src/site.js) altışar yazı gösterir. [Sayfalama](assets/catalog.js) Türkçe için `/sayfa/2/`, İngilizce için `/en/page/2/` gibi adresler üretir. [Tarayıcı kodu](assets/app.js) arama, sıralama ve kaydedilenler için o dilin dizinini yükler. Bu sonuçlarda `q`, `s`, `kayitli` ve `p` sorgu alanları kullanılır.

[Derleyici](src/build.js) her sayfa için kendi canonical adresini, mevcut dil alternatiflerini, x-default, Open Graph ve JSON-LD verilerini üretir. [Site haritası](https://blog.velity.app/sitemap.xml) yazıları ve liste sayfalarını içerir. İlk altı yazının eski adresleri yeni adreslere geçiş sağlar. Bu geçiş sayfaları dizine alınmaz.

## Son yazılar ve RSS

[Son yazılar](https://blog.velity.app/recents) ve [İngilizce karşılığı](https://blog.velity.app/en/recents) en yeni 10 yayını JSON dizisi olarak döndürür. `seo` dil öneki dahil göreli yolu, `url` tam canonical adresi, `date` yayın gününü gösterir. Çeviriler aynı listede iki kez sayılmaz. Veriler her derlemede yenilenir.

```json
[
  {
    "seo": "baslangic/ilk-adimlar",
    "url": "https://blog.velity.app/baslangic/ilk-adimlar/",
    "date": "2026-12-28"
  }
]
```

GitHub Pages uzantısız dosyanın içerik türünü belirler. `application/json` isteyen istemciler aynı içerikteki [Türkçe JSON](https://blog.velity.app/recents.json) veya [İngilizce JSON](https://blog.velity.app/en/recents.json) dosyasını kullanabilir. [Türkçe RSS](https://blog.velity.app/rss.xml) ve [İngilizce RSS](https://blog.velity.app/en/rss.xml) en son 50 yazıyı içerir.

## Kontrol ve yayın

```sh
npm run check
npx playwright install chromium
npm run e2e
```

`npm run check` [birim testlerini](tests/content.test.js) ve üretim derlemesini çalıştırır. [Playwright testleri](e2e/blog.spec.js) mobil ve masaüstünde dil değişimini, seri ilerlemesini, aramayı, yer imlerini, sayfalamayı ve veri çıktılarını sınar. Chrome kuruluysa Chromium kurulumunu atlayıp `CHROME=1 npm run e2e` çalıştırabilirsin.

[GitHub Actions](.github/workflows/pages.yml) ana dala açılan değişiklik isteklerinde derleme ve test yapar. `main` dalına gönderilen veya bu dalda elle başlatılan başarılı çalışmalarda yalnızca `dist/` GitHub Pages’e yüklenir. Pages kaynağı GitHub Actions, özel alan adı `blog.velity.app` ve DNS kaydı `blog CNAME velity-app.github.io.` olmalıdır.
