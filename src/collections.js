// Keep the visible introduction short. The search summary must also make sense off-site.
export const collections = {
  home: {
    tr: {
      title: 'Velity Blog · Mesajlaşma, gizlilik ve topluluk rehberleri',
      intro: '[İlk gönderini paylaş](/getting-started/first-steps/), [grubunda anket aç](/groups/create-poll/) ya da [kendi sohbet botunu yaz](/bots/first-bot/).',
      description: 'Velity’de sana kimlerin yazabileceğini ve grubuna kimlerin üye ekleyebileceğini belirle. Node.js örnekleriyle kendi sohbet botunu geliştir.',
    },
    en: {
      title: 'Velity Blog · Messaging, privacy and community guides',
      intro: '[Share your first post](/getting-started/first-steps/), [run a group poll](/groups/create-poll/) or [build your own chat bot](/bots/first-bot/).',
      description: 'Choose who can message you and who can invite people to your Velity group. Build your own chat bot with working Node.js examples.',
    },
  },
  baslangic: {
    tr: {
      title: 'Hesap açma, giriş ve profil ayarları',
      intro: '[E-postanı doğrula](/getting-started/email-code/), kullanıcı adını seç ve ilk gönderini paylaş.',
      description: 'Velity hesabı açarken doğrulama kodu gelmezse ne yapabilirsin? Giriş sorunlarını çöz, kullanıcı adını seç ve telefonuna hangi bildirimlerin geleceğini belirle.',
    },
    en: {
      title: 'Account setup, sign-in and profile settings',
      intro: '[Verify your email](/getting-started/email-code/), choose a username and publish your first post.',
      description: 'Missing a Velity verification email? Find the right sign-in method, choose a username and decide which notifications reach your phone.',
    },
  },
  mesajlasma: {
    tr: {
      title: 'Sohbetler, dosya paylaşımı ve aramalar',
      intro: '[Eski bir dosyayı nasıl bulursun?](/messaging/search-a-chat/) [Mesajını ne zaman düzenleyebilirsin?](/messaging/edit-message/)',
      description: 'Velity sohbetlerinde eski mesajları ve dosyaları bul, yanlış gönderilen bir mesajı geri al veya görüntülü aramada sesin neden karşıya gitmediğini araştır.',
    },
    en: {
      title: 'Chats, file sharing and calls',
      intro: '[Where did that file go?](/messaging/search-a-chat/) [How long do you have to edit a message?](/messaging/edit-message/)',
      description: 'Find an old attachment in a Velity chat, unsend a message that went to the wrong person or troubleshoot one-way audio on a video call.',
    },
  },
  groups: {
    tr: {
      title: 'Grup yönetimi, üye izinleri ve anketler',
      intro: 'Grubunda kimler [yeni üye davet edebilir](/groups/invite-policy/) veya duyuru paylaşabilir?',
      description: 'Velity grubunda yalnızca yöneticilerin mesaj göndermesini sağla. Üye davetlerini, anketleri ve grup sahipliğinin devrini örneklerle incele.',
    },
    en: {
      title: 'Group roles, invitations and polls',
      intro: 'Who can [invite members](/groups/invite-policy/) or post announcements in your group?',
      description: 'Set up a Velity group where only admins can post announcements. Learn how to manage invitations, run a poll and hand ownership to another member.',
    },
  },
  gizlilik: {
    tr: {
      title: 'Hesap gizliliği, mesaj istekleri ve güvenlik',
      intro: '[Hesabını gizlediğinde](/privacy/account/) kimler sana yazabilir veya seni etiketleyebilir?',
      description: 'Velity’de gizli hesabın hangi bilgileri koruduğunu öğren. Mesaj isteklerini ve grup davetlerini ayrı ayrı sınırla, eski cihazlardaki oturumları kapat.',
    },
    en: {
      title: 'Account privacy, message requests and security',
      intro: 'Who can message or mention you when your [profile is private](/privacy/account/)?',
      description: 'See what a private Velity account hides and what stays visible. Set separate rules for messages and group invites, and sign out on an old phone.',
    },
  },
  paylasim: {
    tr: {
      title: 'Gönderiler, hikâyeler ve arşiv',
      intro: '[Hikâyeni paylaş](/sharing/first-story/), kimlerin izlediğine bak ve süresi dolunca arşivinde bul.',
      description: 'Velity’de fotoğraflarını tek gönderide sırala, hikâyeni kırpmadan paylaş ve yükleme yarıda kalırsa aynı içeriği iki kez yayımlamadan işlemi tamamla.',
    },
    en: {
      title: 'Posts, stories and your archive',
      intro: '[Share a story](/sharing/first-story/), see who watched it and find it in your archive.',
      description: 'Arrange photos in a Velity post, fit a landscape photo into a story without cropping it and finish an interrupted upload without posting twice.',
    },
  },
  bot: {
    tr: {
      title: 'Node.js ile Velity botu geliştirme',
      intro: '[İlk botunu çalıştır](/bots/first-bot/), ardından düğmeler, formlar ve grup komutları ekle.',
      description: 'Velity Node.js SDK ile /ping komutuna yanıt veren bir bot yaz. Çalışan JavaScript örnekleriyle form verilerini doğrula ve grup izinlerini test et.',
    },
    en: {
      title: 'Build a Velity bot with Node.js',
      intro: '[Run your first bot](/bots/first-bot/), then add buttons, forms and group commands.',
      description: 'Build a bot that responds to /ping with the Velity Node.js SDK. Run JavaScript examples to validate form input, handle events and test group permissions.',
    },
  },
}

// An archive feature follows its article when publication order changes.
// Only use it on a page that actually contains the article.
export const features = {
  home: {
    'paylasim/poll-time': {
      tr: 'Velity’de akış anketini saat 18.00’de hazırlayıp 19.00’da yayımlarsan oylama ne zaman biter? Süreyi yayına giriş saatinden hesapla.',
      en: 'You draft a Velity poll at 6 pm and it goes live at 7 pm. Find the closing time for each voting window and allow for publication delays.',
    },
    'mesajlasma/view-once': {
      tr: 'Velity’ye döndüğünde fotoğrafın yerinde “Açıldı” mı yazıyor? Tek görünümlük fotoğrafın ne zaman açılmış sayıldığını incele.',
      en: 'Why does a photo say “Opened” when you switch back to Velity? See when a view counts and what to send if the recipient needs another look.',
    },
    'baslangic/keyboard-send': {
      tr: 'Adres yazarken ilk satır yanlışlıkla gönderiliyor mu? Velity’de klavyenin satır atlamasını sağlayıp gönder düğmesini yeniden görünür yap.',
      en: 'Does the first line of an address get sent too soon? Restore the send button in Velity and test a two-line draft before you message someone.',
    },
    'paylasim/comment-history': {
      tr: 'Velity’de kaydetmediğin bir etkinlik duyurusuna yazdığın soruyu bul. Yorum geçmişinden doğru gönderiye dön ve yeni yanıtları oku.',
      en: 'Find a question you left on an event announcement you forgot to save. Use your Velity comment history to reopen the discussion and check for updates.',
    },
    'paylasim/post-insights': {
      tr: 'Velity’de 400 gösterim kaç farklı hesaba ulaştı? Tekrar görüntülemeleri hesaba kat ve iki gönderinin beğeni oranını aynı süre üzerinden karşılaştır.',
      en: 'How many people saw a Velity post with 400 impressions? Account for repeat views and compare likes across two posts over the same period.',
    },
    'baslangic/data-saver': {
      tr: 'Velity’de mobil veri tüketimini nasıl azaltırsın? Veri tasarrufunun akıştaki videoları ve Reels ön yüklemesini nasıl değiştirdiğini ölç.',
      en: 'How much mobile data does Velity use? Try the same browsing session with Data saver on and off to compare feed autoplay and Reels preloading.',
    },
    'gizlilik/group-invites': {
      tr: 'Velity grubuna bir arkadaşını ekleyemiyorsan kimin kimi takip ettiğine bak. Davet ayarının hangi durumda devreye girdiğini örneklerle gör.',
      en: 'Can’t add a friend to a Velity group? See how the direction of a follow affects invitations and when the group’s own permissions matter.',
    },
    'paylasim/processing': {
      tr: 'Yükleme tamamlandığı hâlde videon hâlâ işleniyor mu? Velity’de tahmini süre dolduğunda hangi durumda beklemen gerektiğini öğren.',
      en: 'A video can finish uploading before it’s ready to play. See what Velity’s processing estimate means and when to wait before trying again.',
    },
    'gizlilik/read-receipts': {
      tr: 'Velity’de bir mesajın okunduğunu neden göremiyorsun? Okundu bilgisinin iki tarafın ayarlarına ve mesaj isteğinin durumuna göre nasıl değiştiğine bak.',
      en: 'Missing a read receipt on Velity? See how both people’s privacy settings and a pending message request affect what appears in the chat.',
    },
    'mesajlasma/retract': {
      tr: 'Yanlış kişiye mesaj gönderdiysen Velity’de geri almak için ne kadar süren var? Kendi kopyanı silmekle mesajı herkesten geri almanın farkını öğren.',
      en: 'Sent a Velity message to the wrong person? Check the time limit for taking it back and what the recipient can still see if you delete only your copy.',
    },
    'groups/transfer': {
      tr: 'Velity’de grup sahipliği teklifi bir gün geçerli. Yeni sahibin teklifi kabul ettiğini ve gruptan ayrılabileceğini nereden anlayacağını öğren.',
      en: 'A Velity group ownership offer lasts one day. Find out who controls the group while you wait and how to confirm the transfer before leaving.',
    },
    'gizlilik/first-password': {
      tr: 'Velity’ye Google veya Apple ile kaydolduysan ilk parolanı nasıl belirlersin? Hesabında hangi giriş yönteminin etkin olduğunu kontrol ederek başla.',
      en: 'Signed up for Velity with Apple or Google? Check which sign-in method your account uses and find out how to set a password for the first time.',
    },
    'paylasim/fit-or-fill': {
      tr: 'Yatay bir fotoğrafı Velity hikâyesine eklerken kenarları kesiliyorsa aynı kareyi Sığdır ve Doldur seçenekleriyle karşılaştır.',
      en: 'Keep a landscape photo intact in a vertical Velity story. Compare Fit and Fill on the same image before adding text near the edges.',
    },
    'gizlilik/report-message': {
      tr: 'Velity’de bir mesajı şikâyet ettiğinde incelemeye hangi mesajlar dâhil olur? Bildirimde doğru mesajı seçmenin neden önemli olduğunu bir örnekle gör.',
      en: 'Which messages can reviewers see when you report a Velity message? A sample conversation shows why the exact message you select matters.',
    },
    'bot/two-fields': {
      tr: 'Bir Velity bot formunda kalkış ve varış noktalarının aynı olmasını önle. Türkçe İ harfinin ve fazladan boşlukların karşılaştırmayı nasıl etkilediğini gör.',
      en: 'Catch identical departure and arrival points in a Velity bot form, even when the two entries differ in whitespace or use a Turkish dotted İ.',
    },
    'groups/vote-count': {
      tr: 'Velity’de grup anketlerinde yüzdelerin toplamı neden bazen %99 çıkar? Örnek bir oylamada yanıt sayısıyla katılımcı sayısını karşılaştır.',
      en: 'Why do some Velity poll results add up to 99%? Work through a vote to see how rounding works and when one voter can account for several choices.',
    },
    'bot/group-welcome': {
      tr: 'Velity botun gruba eklendiğinde neden iki kez merhaba diyor? Node.js örneğinde groupAdded olayını dinleyen fonksiyonları kontrol et.',
      en: 'Does your Velity bot introduce itself twice when it joins a group? Trace the groupAdded event in Node.js and check which listeners send a greeting.',
    },
    'mesajlasma/expired-media': {
      tr: 'Mesaj duruyor ama ek açılmıyor mu? Velity’de dosyanın saklama süresinin dolduğunu, silindiğini veya geçici olarak yüklenemediğini nasıl anlarsın?',
      en: 'The message is still there, but its attachment won’t open. Read the Velity file status to tell an expired upload from a temporary loading error.',
    },
    'mesajlasma/meeting-place': {
      tr: 'Velity sohbetinde kendi konumunu paylaşmadan bir buluşma noktası gönder. Aynı isimli iki şubeyi haritada nasıl ayıracağını gör.',
      en: 'Send a meeting point in a Velity chat without sharing your current location. Check the map pin when several branches have the same name.',
    },
    'mesajlasma/voice-lock': {
      tr: 'Velity’de kayıt düğmesine basılı tutmadan sesli mesaj hazırla. Kaydı kilitledikten sonra fikrini değiştirirsen göndermeden nasıl silebilirsin?',
      en: 'Record a Velity voice message hands-free. See which swipe locks the microphone and how to discard a locked recording before it goes out.',
    },
    'mesajlasma/call-audio': {
      tr: 'Velity aramasında yalnızca bir taraf ses duyuyorsa nereden başlamalı? Mikrofonu, sesin çıktığı yeri ve bağlantıyı sırayla kontrol et.',
      en: 'Only one person can hear the other on a Velity call? Check the microphone, earpiece and speaker before testing the connection.',
    },
    'bot/history-iterator': {
      tr: 'Velity botuyla bir sohbetteki en son belgeyi bul. Node.js örneğinde geçmişi sayfa sayfa oku ve ilk eşleşmede yeni istek göndermeyi bırak.',
      en: 'Find the latest document in a Velity chat with Node.js. Fetch history one page at a time and stop requesting pages as soon as you find a match.',
    },
    'paylasim/share-chat': {
      tr: 'Bir Velity gönderisini birden fazla sohbete iletirken bazı alıcılara ulaşamazsan aynı gönderiyi iki kez paylaşmadan nasıl yeniden denersin?',
      en: 'Send one Velity post to several chats. If only some deliveries succeed, check which conversations received it before retrying the rest.',
    },
    'bot/edit-status': {
      tr: 'Velity botunun işlem durumunu tek mesajda güncelle. Mesaj sürümü değişirse HTTP 409 hatasını nasıl ele alacağını Node.js örneğinde gör.',
      en: 'Show progress in a single Velity bot reply. Follow the message version from Queued to Ready and handle an HTTP 409 conflict during an edit.',
    },
    'bot/retry-key': {
      tr: 'Aynı olay iki kez geldiğinde Velity botun ikinci bir destek kaydı açmasın. Node.js örneğinde tekrarlanan teslimi yeni bir komuttan ayır.',
      en: 'Prevent a Velity bot from opening two tickets for one request. Reuse a delivery key on retries while still accepting a second command from the same user.',
    },
    'bot/community-cursor': {
      tr: 'Velity botlarının herkese açık gönderilerini nextCursor ile sayfala. Filtreleri değiştirmeden sonraki sonuçlara geç ve son sayfayı tanı.',
      en: 'Page through public Velity bot posts with nextCursor. Keep the filters consistent across requests and detect when there are no more results.',
    },
    'bot/bot-slot': {
      tr: 'Velity’de bir botu silince yeni bot için ne zaman yer açılır? Silme işlemi sürerken ve bot duraklatıldığında kontenjanın nasıl değiştiğini gör.',
      en: 'When can you create another Velity bot after deleting one? Check what counts toward your limit while deletion is pending or a bot is paused.',
    },
  },
  baslangic: {
    'baslangic/rename-user': {
      tr: 'Velity profilinde görünen adınla kullanıcı adın farklı işlevler taşır. Adını değiştirirken hangi bilgilerin profil bağlantını etkilediğini öğren.',
      en: 'Your Velity display name and username serve different purposes. See which one affects your profile link before you rename your account.',
    },
    'baslangic/missing-alerts': {
      tr: 'Velity bildirimleri gelmiyorsa telefon izinlerinden başlayıp mesaj ayarlarına geç. Tek bir gruptan bildirim gelmiyorsa sohbetin sessize alınıp alınmadığına bak.',
      en: 'Missing Velity notifications? Check phone permissions and message settings, then look for a muted conversation if only one group has gone quiet.',
    },
    'baslangic/app-sounds': {
      tr: 'Velity açıkken mesaj ve tepki seslerini kapatıp arka plandaki bildirimleri koru. Sesin hangi ayardan geldiğini kısa bir denemeyle bul.',
      en: 'Silence message and reaction sounds while Velity is open and keep background alerts. A short test helps you identify which setting controls the sound.',
    },
  },
  mesajlasma: {
    'mesajlasma/pin-message': {
      tr: 'Bir Velity sohbetini listenin başında tutmak ile önemli bir mesajı konuşmanın içinde sabitlemek arasındaki farkı örneklerle incele.',
      en: 'Keep a Velity chat at the top of your inbox or pin a message inside it. See which option helps other members find an announcement.',
    },
    'mesajlasma/view-once': {
      tr: 'Velity’de tek görüntülemelik bir fotoğraf gönderirken hangi simgeyi kontrol etmelisin? Alıcı fotoğrafı kapattığında ne olduğunu öğren.',
      en: 'Send a view-once photo in a Velity chat. Check the mode before sending and see what happens when the recipient closes the viewer.',
    },
    'mesajlasma/call-safety': {
      tr: 'Velity’de arayanı engelleyip görüşmeyi aynı anda sonlandırabilirsin. Güvenlik Seçenekleri menüsünü ve ayrıca nasıl şikâyet göndereceğini öğren.',
      en: 'End an unwanted Velity call and block the caller in one action. Find the safety menu, confirm the block and see how to file a separate report.',
    },
  },
  gizlilik: {
    'gizlilik/lost-phone': {
      tr: 'Telefonun kaybolduğunda Velity hesabına erişimi nasıl sınırlandırırsın? Başka bir cihazdan oturumlarını kontrol et ve parolanı değiştir.',
      en: 'Lost your phone? Review Velity sessions from another device, close the missing phone’s session and change your password.',
    },
    'gizlilik/group-handover': {
      tr: 'Velity hesabını silmeden önce yönettiğin gruplara ne olacak? Sahip olduğun grupları bul ve yeni sahiplerin devri kabul ettiğini doğrula.',
      en: 'What happens to your groups when you delete a Velity account? Identify the groups you own and confirm each handover before requesting deletion.',
    },
  },
  groups: {
    'groups/accept-transfer': {
      tr: 'Velity’de grup sahipliğini devralmak için gelen teklifi nerede bulursun? Teklifin hangi durumlarda geçersiz olacağını öğren.',
      en: 'Taking over a Velity group? Find the pending ownership offer, accept it and check the member list to confirm who now owns the group.',
    },
    'groups/bot-permissions': {
      tr: 'Grubundaki Velity botuna tüm mesajları okuma yetkisi vermeden bir duyuruyu sabitleme izni tanı. Her izni sohbet ayarlarında ayrı ayrı dene.',
      en: 'Let a Velity bot pin an announcement without giving it access to every group message. Check each permission separately in chat settings.',
    },
  },
  paylasim: {
    'paylasim/story-views': {
      tr: 'Velity hikâyeni kimler izledi? Her kare için görüntüleyenler listesine ve beğenilere bak, hikâye arşive geçtiğinde nelerin değiştiğini öğren.',
      en: 'Who watched your Velity story? Compare views and likes on each frame and see what information remains once the story moves to your archive.',
    },
    'paylasim/archive-calendar': {
      tr: 'Belirli bir gün paylaştığın Velity hikâyesini arşiv takviminde bul. Aynı günün diğer paylaşımlarını açmak için tarih filtresini kullan.',
      en: 'Find a past Velity story by date in the archive calendar. Open everything you shared that day and clear the filter to look in another month.',
    },
    'paylasim/comment-history': {
      tr: 'Yorum yaptığın gönderi Velity akışından kaybolduysa yazdığın birkaç kelimeyle yorumu bul ve yanıtların yer aldığı konuşmaya dön.',
      en: 'Lost a post after the Velity feed refreshed? Search your comment history using words you remember and reopen the discussion where you replied.',
    },
    'paylasim/video-format': {
      tr: 'Velity’ye yüklenmeyen bir videoyu H.264 görüntü ve AAC sesle kısa bir klip olarak dışa aktar. Tam kaydı dönüştürmeden önce sonucu dene.',
      en: 'Troubleshoot a failed Velity video upload with a short H.264 clip and AAC audio. Check playback before exporting the entire recording again.',
    },
  },
  bot: {
    'bot/repeat-tap': {
      tr: 'Kullanıcı katılım düğmesine iki kez dokunursa Velity botun kaç kayıt açmalı? Aynı kartta iki kişinin yanıtlarını Node.js ile ayrı ayrı izle.',
      en: 'Handle repeated button taps in a Velity bot. Track two people using the same sign-up card without counting a second tap as a new registration.',
    },
    'bot/message-edit': {
      tr: 'Velity botunda bir mesaj düzenlendiğinde eski ve yeni içeriği karşılaştır. Node.js örneğinde önceki sürümün bulunmadığı durumu da ele al.',
      en: 'Compare a Velity message before and after an edit in Node.js. Handle the case where your bot never received the original version.',
    },
    'bot/time-window': {
      tr: 'Velity botuyla bir günlük mesajları sayarken gece yarısındaki kayıt hangi güne girer? UTC tarih aralığının iki sınırını da Node.js ile test et.',
      en: 'Count Velity messages for a UTC day with Node.js. Test both ends of the time window to avoid counting a midnight message on two different days.',
    },
    'bot/collector-timeout': {
      tr: 'Velity botu iki yanıt beklerken süre dolarsa ne olur? Node.js örneğini sıfır, bir ve iki yanıtla çalıştırıp toplayıcının neden durduğunu gör.',
      en: 'What happens when a Velity bot times out waiting for two replies? Run the Node.js collector with zero, one and two replies to compare stop conditions.',
    },
    'bot/two-files': {
      tr: 'Node.js ile tek bir Velity bot mesajına iki dosya ekle. Yükleme sırasını koru ve ikinci dosya yüklenemezse eksik mesajın gönderilmesini önle.',
      en: 'Attach two files to one Velity bot message in Node.js. Preserve their order and prevent a partial delivery if the second upload fails.',
    },
    'bot/rotate-key': {
      tr: 'Velity botunun API anahtarını yenile. VELITY_BOT_TOKEN değerini değiştirdikten sonra anahtarı ekrana yazdırmadan doğru botun çalıştığını doğrula.',
      en: 'Rotate a Velity bot API key and update VELITY_BOT_TOKEN. Confirm the expected bot responds without printing the new credential to the console.',
    },
  },
}
