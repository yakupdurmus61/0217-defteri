-- ============================================================================
-- 02.17 Defteri — Toplu Şiir Aktarım Dosyası (İmla ve Noktalama Düzenlenmiş)
-- Kaynak: D:\Yakup'un Flash Belleği\kitap şiir (Fırtına ve Taraftar hariç)
-- Toplam Şiir: 51
-- ============================================================================

INSERT INTO public.siirler (
  baslik,
  slug,
  icerik,
  yazar_id,
  yazar_adi,
  tur,
  yazim_saati,
  durum
)
VALUES
  (
    'Aşk Gemisi',
    'ask-gemisi',
    'Mektuplar yazdık birbirimize,
Biraz saçmalayıp yırtıp attık.

Oysa sokaklar vardı aramızda,
Yetmezmiş gibi şehirleri de kattık.

Dürüstlükten yana olacağız demiştik,
Her gün yalanların yanında yattık.

Aşkla dolmuştu yüreklerimiz, ruhlarımız;
Gidip şeytana peşkeş çekerek sattık.

Her çeşit yemek vardı önümüzde,
Israrla ihanetlerle dolu tabağı tattık.

Görmeyecekti gözümüz başkasını,
Aynalarda dahi dışarıya baktık.

Söz etmeyecektik eksiklerimizden,
Fazlalıklarımızı başımıza kaktık.

Bağırıp kırmayacaktık kalplerimizi,
Sustuğumuz zamanları abarttık.

Ne güzel binmiştik aşk gemisine,
Daha limandan ayrılamadan battık.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Aylar Oldu',
    'aylar-oldu',
    'Aylar oldu
Sana şiir yazmayalı,
Aylar oldu
Sana aşkla bakmayalı.
Aylar oldu
Sen beni unutalı,
Aylar oldu
Dünyamı başıma yıkalı.
Aylar oldu
Yuvadan bir kuş olup uçalı...
Aylar oldu, aylar oldu;
Şimdi ise senelere başlıyoruz...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Ben Kimim',
    'ben-kimim',
    'Ben kimim?

Bir âşık mı,
Yoksa bir aşk uğruna
Her şeyini veren salak mı?
İyi birisi mi,
Yoksa iyilikten uzaklaşmış
Kötü birisi mi?
Çok düşünen mi,
Yoksa her şeyden soyut olan
Düşüncesiz birisi mi?
Çok seven mi,
Yoksa gerçekten sevdiğini sanıp
Kendini avutan mı?
Ben mutlu muyum,
Yoksa mutlulukla alakası olmayan,
Ruhsal anlamda bitmiş birisi mi?

Ben kimim ve neden böyleyim?
Ya da ben mi kendimi böyle yaptım,
Veya bir başkası mı?
Bunlar bana insanların şakası mı?

Kafamda değişik sorular,
Aslında hepsinin bir cevabı var.
Ama bir soru var ki cevaplayamıyorum,
Onu da hep kendime soruyorum:
Seni neden seviyorum?',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Bertaraf',
    'bertaraf',
    'Saklama gözlerini benden,
Şu kalbim muhtaç olur.
Sevgini alıp gitme gönlümden,
Senin aşkın ömrüm için ihtiyaç olur.

Aşkın bitti ise eğer,
Duygularım harap olur.
Başkası varsa gönlünde,
Hayallerim bertaraf olur.

Eyleme benliğimi sensiz,
Bu senin için şart mı olur?
Sakın gitme gönlümden,
Bu Yakup yollara revan olur.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Biliyordum',
    'biliyordum',
    'Biliyordum bugünün geleceğini,
Bu acıyı tekrardan yaşayacağımı.

Önünden geçerken utanıp
Gözlerimi gözlerinden kaçıracağımı.

Başım dik şekilde sana koşarken
Yere bakarak senden uzaklaşacağımı.

Senden o son mesajı aldığımda
Dünyamın başıma yıkılacağını.

Söylediklerin her aklıma geldiğinde
Bir köşeye geçip ağlayacağımı.

Varlığında cennetin bahçelerinde dolaşırken
Yokluğunda cehennemin ateşinde yanacağımı.

Bana her güldüğünde yeniden doğarken
O günden sonra her gün öleceğimi.

Her gün bu acıyı derinden yaşayıp
Sol yanım eksik bir şekilde uyuyacağımı.

Senin yollarını merakla gözlerken
Şimdi o yollarda kaybolacağımı...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Bir Çay',
    'bir-cay',
    'Bir çay borçlusun bana,
Tabii çok uzun zaman oldu.
Koşarak geliyordum yanına,
Sanki hiç bitmeyen yoldu.

Senin yanıma gelmeni bekledim,
Gözlerim kapının üstündeydi.
Yine beklememe rağmen kimse gelmedi,
Bütün kara bulutlar üstümdeydi.

Yanına gelip çağırmak istedim seni,
Ama ben sandım ki;
O kadar konuşmamıza rağmen
Belki görmek istemezsin beni.

Ne kadar heyecanlandığımı bir bilsen,
Kalbim yerinden çıkacak gibiydi.
O anki hâllerimi belki görsen,
Şu an kalbin, kalbim gibiydi.

Konuşacaktık oysaki sadece,
Nedir seni ayıran benden?
Zaten acınla geçiyor her gece,
Ne olur gündüzlerimi de alma benden.

Unutma! Borcun çay dedim,
Bir fincan acı kahveyle kalamam.
Kırk dakika umutla zor bekledim,
Kırk yıl hatırına hasret kalamam.

Ne kadar "Gel." desem de sana,
Selam bile vermeyeceksin bana.
O kadar şey oldu, hâlâ daha
Bir çay borçlusun bana.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Bir Çiçek Bir Kader',
    'bir-cicek-bir-kader',
    'Bir çiçekti; yerden koparılıp verilen,
Bir kaderdi; çiçekten sonra değişen.

Yüzümdeki bitmez tebessüme sebep olan,
Moralimi yerden alıp en zirveye koyan.

Beni puslu ve sonsuz karanlık geceden
Aydınlık sabahlara çeviren.

Hayatım olmuşken bir yalan,
Tüm gerçekleri her şeyi ile bana bırakan.

Gözlerim kimseyi görmek istemezken
Görmek için can atacak kadar sevdiren.

Yanamayan küçük bir kibrit iken
Durdurulamaz ateşlere evrilten.

Evet, bir çiçekti bunları sağlayan,
Bıçak üstünden alıp tekrar yaşatan.

Bir çiçek bir kader yoğurdu,
Bitmiş adamı küllerinden doğurdu.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Bir Hayal',
    'bir-hayal',
    'Elini tutmak ne hoş olurdu,
Gözlerindeki yeşillikte kaybolurken.
Tüm dertlerim bir bir kaybolurdu,
Senin yanı başında dururken.

Yürüyoruz deniz kenarında,
İkimizden başkası yokmuşçasına.
Dalgalar da bizimle birlikte yürüyor,
Sanki aşkımızı anlarcasına.

Oturduk senle bir yere,
Başını omzuma koydun.
Durdun ve bana bakarak
Beni sevdiğini söylüyordun.

Bir cümle bu kadar mı mutlu eder insanı?
Ağlamamak için zor tutuyorum kendimi.
Belki de yaşıyordum hayatımın en güzel anını,
Hiç bu kadar mutlu hissetmedim kendimi.

Her gece aynı rüya,
Hiç bitsin istemiyorum.
Özlem artmaya başladı bile,
Tekrar uyuyup seni görmek istiyorum.

Bu kadar mı gerçek olur her şey?
Sanki gerçekten seviyordun beni.
Şu dünyada sen hariç hiçbir şey
Rüyada gördüklerimden daha mutlu edemezdi beni.

Çünkü sen hem sol yanımdasın
Hem de kanımın her hücresinde,
Hem hayatımın her yerinde
Hem de aklımın her köşesinde.

Hepsi sadece bir hayal benim için,
En başından beri sana ihtiyacım var
Hayallerimin gerçekleşmesi için...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Bir Mesaj',
    'bir-mesaj',
    'Biliyorum şu an istemediğini,
Ama yine de bu kadar çok özlemişken seni
Ve bu kadar çok seviyorken seni,
Bir mesajın bile mutlu ederdi beni...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Bir Tek Sen',
    'bir-tek-sen',
    'Bir tek seni gördü bu gözler,
Değil üç sene,
Üç ömür de verseler
Yine gözlerini seçerler.

Dudakların neler dedi neler:
"Bitti.", "Bitsin."
Hep ağır cümleler...
Son kez "Yakup" deseler.

Bu âşık şimdi ne eyler?
Dert, hüzün dolu;
Ellerine mürekkep beller,
Güzeline yazar şiirler.

Bitmez oldu "şimdi"ler,
Her zamanki...
Aklımdan çıkmıyor geçmişler
Ve aklıma gelmiyor gelecekler.

Ayakta duramıyordu badireler,
Hepsi def oldu.
Aşıyorduk dağlar, denizler;
Ama boğdu bizi dereler.

Bu yolda yola gelenler,
Sevin, sevilin.
Ayrı dururken kıyamayan eller,
Bari buluşsun güzel kalpler.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Bittim',
    'bittim',
    'Bittim,
Her anlamda bittim,
Psikolojik anlamda bittim,
Her şeyimle bittim.
Başlangıcımı bilmememe rağmen
Bittim.

Öldüm,
Daha doğrusu öldürdüler.
Kendi hâlimde mutluyken
Beni mutluluktan ettiler.
Belki beni daha fazla mutlu edebilirdiler,
Ama onlar üzmeyi tercih ettiler.

Karşıma kim çıkarsa çıksın
Her zaman beni üzdüler.
Beni sevmek varken
Onlar beni hor gördüler.

Her tanışmamda
Yeni bir darbe alıyordum.
Ruhum öldü aslında ama
Bedenen burada kalmaya çalışıyorum.

Önceden içimde vardı hep bir umut,
Ama şimdi umut falan kalmadı.
Bu şiiri okuyan kişi, "Ne olur elimden tut!"
Artık yaşayacak gücüm kalmadı...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Bugün',
    'bugun',
    'Bugün üzgünüm, mutsuzum,
Galiba alıştım buna.
Önceden umut olsa da şimdi umutsuzum,
Hâlâ daha âşığım sana.

Her gün sokak sokak seni arıyorum,
O yüzden düştüm yollara.
Sonu hüsran olacak, biliyorum;
Yine de bakıyorum gezdiğin yollara.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Cehennem Ateşi',
    'cehennem-atesi',
    'Şu yalan dünyamdan kimler geldi geçti,
Hepsi beni tek kullanımlık seçti.
Hüsranın sonundan doğdu bir umut;
Hayat için erken, benim içinse çok geçti.

Yaşadıklarım on yaş ileri götürdü,
On sene için kaç gözyaşı döküldü.
Çocukluk bitmişti zaten kısa süre önce,
İçimdeki masum çocuk da artık öldü.

Yaşadıklarımdan dolayı gözyaşı dökmem sanırım,
Hâliyle beni en iyi ben tanırım.
Kim demiş ferahlık içinde yaşadığımı?
Ben her gün cehennem ateşinde yanarım.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Değmezmiş',
    'degmezmis',
    'Bugün ayrı bir mutluyum,
Omzumdan büyük bir yük kalktı sanki.
Bütün anıları da yavaş yavaş siliyorum,
Az kaldı, yakında unuturum seni.

Artık başka bir yola çıkma vakti geldi,
Hazırlanıyorum bu uzun yolculuğa.
Aynı senin bana yaptığın gibi
Bırakıyorum seni sonsuz bir boşluğa ve yalnızlığa.

Şunu anladım bu sürede:
Ne döktüğüm gözyaşıma,
Ne kurduğum hayallere,
Ne sana olan sevgime,
Ne umutsuzca bekleyişime,
Ne sana yazdığım onlarca şiire,
Ne de her şeyimi verdiğim gözlerine...
Değmezmiş...
Ve değmezmişsin...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Dertler Sardı Dört Bir Yanımı',
    'dertler-sardi-dort-bir-yanimi',
    'Dertler sardı dört bir yanımı,
Galiba derman bana yasaktır.

Her defasında üzmeyeceğim kendimi desem de
Gönlüm bu sefer de amansız bir kaçaktır.

Hayatım çiçekten yollarla doluyken
Artık her adımda ayağıma batan bir bataktır.

Gözlerim açık, her yapılanı görsem de
Hayat; ayakta uyutan kuş tüyünden yataktır.

Ne kadar yaşamayı içten sevsem de
Bundan sonra ölmek bana müstahaktır.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Dön Geriye',
    'don-geriye',
    'Daha kaç ayrılık gelecek başıma,
Kaç hasret düşecek yanıma,
Kaç acı değecek canıma,
Kaç yara bulaşacak kanıma?
Alıştım;
Bunca amansız yaraya,
Kendimden edecek acıya,
Yakınları Fizan eden uzağa,
Tükenmek bilmeyen ayrılığa.
Bitmesin;
Gözlerine aşkla bakmam,
Yarınlar yokmuş gibi sarılmam,
Gözlerimi kapatıp uyumam.
Dön gel, ben sana darılmam.
Dayanılmaz;
Kahırlarla dolu şu sensizlik,
Herkesin içinde olan o sessizlik,
Hiç dinmeyen meşhur bitkinlik,
Dalgalar arasındaki dinginlik.
Dön;
Mutlu olduğumuz eskiye,
Muhtaç olduğumuz eşsiz sevgiye,
Değerli kıldığın güzel sevgiliye,
Sen yine dön geriye...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Düşünüyorum Hâlâ',
    'dusunuyorum-hala',
    'Kim bilirdi yıllar sonra
Bir anda çıkıp geleceğini?
O yıllar boyunca
Her gün düşündüm beni seveceğini.
Ama senden hiçbir haber alamayınca
Anladım hayalimin gerçekleşmeyeceğini.
Düşünüyorum hâlâ,
İlk günkü heyecanla
Bana bir kere güleceğini.
Karşı karşıya geldiğimizde
Gözlerinle içimi eriteceğini,
Birlikte olduğumuzda
Aşkınla kül edeceğini.
Bana bir bakmanla
Kalbime sevgi tohumları ekeceğini...
Bakıyorum yollarına,
Hayal ediyorum yanıma geleceğini.
Düşünüyorum hâlâ,
Beni bir gün seveceğini...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'En Uzun Gece',
    'en-uzun-gece',
    'Gecenin biri,
Uyumaya çalışıyorum.
Hâlâ aklımda delinin biri,
Çok da olmasa unutmaya çalışıyorum.
Ama işte sadece çalışıyorum,
Başarabildiğimi pek sanmıyorum.

Saat iki olmuş,
Ben hâlâ seni düşünüyorum.
Gözlerim ağlamaktan kıpkırmızı olmuş,
O hâlde bir şekilde uyuyorum.
İçimde bir huzursuzluk oluşmuş,
Sonunda üzüntü olacağını bile bile uyuyorum.

Saat üç oluyor yavaş yavaş,
Ben acı çekmeye devam ediyorum.
Kalbimde her gün ayrı bir savaş,
Her savaşın sonunda aşkına karşı kaybediyorum.
Kazanmak daha hoş olur belki,
Ama sana karşı kaybetmeyi seviyorum.

Saat dört oldu,
Arkadaşın geldi yanıma.
Dedi ki: "Sana âşık oldu."
Çok mutlu oldum, aşkıma karşılık verdin sonunda.
Evde dört köşeyim, sevinçten bağırıyor,
Mutluluktan ağlıyorum.
Bir gün gideceksin diye korkuyor,
Ama bana geldin diye seviniyorum.

Saat beş oluyor,
Gün ağarmak üzere.
Aşkımız küllerinden doğuyor,
Hiç ölmemek üzere.

Şimdi ise saat altı,
Çok mutluyuz düşlediğimiz gibi.
Tüm kötülükler bizden kaçtı,
Aynı eski günlerdeki gibi.
Yanından gitmek istemiyordum
Gül yüzünü görmek için,
Seni hep görmek istiyordum
Günümün güzelleşmesi için.

Saat yedi oldu şimdi de,
Büyüdük ve evlendik.
Böyle mutlu olmamıştım ömrümde,
Çocuklar gibi mutlu ve şendik.

Çocuklarımız oldu iki tane:
Erkeğin ismi Muhammet, kızın ismi Fatma.
Bana "Baba" diyorlar, sana "Anne";
Gel de bu mutluluğu tatma.

Ara sıra kavga etsek de
Hep birlikte çok mutluyduk.
Hiç büyümek istemesek de
Yavaş yavaş yaşlanıyorduk.

Evlendi çocuklarımız,
İkisi de çok mutluydu.
İyice genişliyordu yuvamız,
Bu çok güzel bir duyguydu.

Saat sekiz oldu bile,
Yaşlandık, torunlarımızı seviyorduk.
Yaşımız iyice büyüdü bile,
Aşkımızla toprağa giriyorduk.

Hayalim gerçekleşiyordu sonunda:
Seni severek gidecektim,
Ölecektim kollarında.
Sözüm vardı: "Son nefesime kadar seni sevecektim."

Saat sekiz buçuk ve korkuyorum,
Güneşin ışığını görebiliyorum.
Ne güzel mutluydum,
Birlikte olacak hayatımızdan umutluydum.

Bitiyor yavaş yavaş her şey,
Belki de çoktan bitti.
Ama gördün mü ne de güzel her şey,
Bu gece de hüsranla bitti.

Saat sabahın dokuzu,
Ah, rüyadaymışım!
Yine de yanımda hissettim kokusunu;
Keşke hep uyuyakalsaymışım...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Garip',
    'garip',
    'Üşüyorum,
Oysa ne karlar içerisindeyim
Ne de bir dağın tepesinde;
Çöllerin içinde üşüyorum.

Ne garip değil mi?
Hava bu kadar bunaltıcı iken,
Ne garip tir tir titremem
Güneş yanı başımda iken.

Vahaları bekler iken
Fırtınaların karşıma çıkması...
Ne garip, kumun içinden ilerlerken
Ayağımın buz kesilmesi.

Ne garip, ne garip...
Herkes yanımda iken
Kimsenin olmaması,
Gerçekten çok garip.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Git Desem',
    'git-desem',
    'Geldi kapıma yine ayrılık,
Git desem bensiz gitmez.
Ayrılık kapım kalmış aralık,
Git desem bensiz gitmez.

Her yerde yanı başımda beliriyor,
Ya taş diye çıkıp engel oluyor
Ya da aşk olup beni bitiriyor;
Git desem bensiz gitmez.

Anlaşıldı; mutlu etmeyecek,
Yüzümden mutluluğu sökecek,
Kafaya koymuş beni üzecek;
Git desem bensiz gitmez.

Beni bu aralar lütfen unut,
Bari bir gece mutlu uyut,
Çünkü bu aşk başka boyut;
Git desem bensiz gitmez.

Fırtınayla geliyor bu bitmez karlık,
Sardı yine gönlümü darlık.
Biliyorum ve söylüyorum; ayrılık,
Git desem bensiz gitmez...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Hayal Gibi',
    'hayal-gibi',
    'Tertemiz sevemedim seni,
Senin beni sevdiğin gibi.

Bakamadım yüzüne aşk ile,
Senin yüzüme baktığın gibi.

Ruhen olamadım yamacında,
Senin benden ayrılamayışın gibi.

Kaybolmak istedim gülüşünde,
Senin benden kayboluşun gibi.

Kabul etmek istedim bu göz alıcılığı,
Senin benim gibisini kabullenişin gibi.

Güzelliğine bela olmak istedim,
Senin şu çirkinliğe vuruluşun gibi.

Kurtulmak istedim tüm kötülüklerden,
Senin benimle temizlenişin gibi.

Galiba olamaz bunca güzellik,
Bende mutluluk hayal gibi.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Hayatım',
    'hayatim',
    'Kim bana bir gün geldi ki
Şimdi benden bir anda gider?
Alışıyorum yavaş yavaş yalnızlığa,
Fakat bu yalnızlık beni mahveder.
Gözlerim dolu şekilde beklesem de
O, arkasına bakmadan gider.
Birisi tarafından sevilmediğimi öğrenince
Akşam sarar beni dert ve keder.
Yine de onu sevmek
Hayatımı farklı bir yere çeker.
Güzel gözleriyle bana bakması
Beni çok mutlu eder.
Ama hor gören o sözleri
Beni hayatımdan eder.
Buna karşı koymam gerek,
Beni üzmeyin, artık yeter!
Zaten ne kadar beklesem de mutluluğu,
Hiç yüzüme gülmeyecek kader.
Mutluluk nasıl bir şey bilmiyorum,
Galiba o da üzüntüden beter.
Birisi beni hayatına eklesin diye beklerken
Herkes beni hayatından tek tek siler.
Hayatım bitti bitecek derken
Gözlerim kapanmadan biter...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Hiç Sevgi Görmedi Gözüm',
    'hic-sevgi-gormedi-gozum',
    'Hiç sevgi görmedi gözüm,
O yüzden sevgi nedir bilmez.

Ne diyeceğini bilmez özüm,
Kalp kırar, bunu da fark etmez.

Zaten pek yakındır ölüm,
Yaşama sevincini görmez.

Bilmem ki sevdam kaç bölüm,
Ama ilk bölümden de bitmez.

Her defasında diliyorum özür,
Çünkü kalbim üzmek istemez.

Yoktur iki çift sözüm,
Sözlerinse aklımdan gitmez.

Öyle seviyorsun ki beni ay yüzlüm,
Senden başkasına ömrüm denmez.

Küsünce bana benim gülüm,
Bahçelerimde bahar esintisi gezmez.

Gitme benden be gülüm,
Bu yüzüm sensiz gülmez...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'İhtiyaç',
    'ihtiyac',
    'Gözlerim seni görür,
Kulaklarım seni duyar,
Aklım seni düşünür,
Ayaklarım sana koşar.

Ellerim ellerini özler,
Kokun ruhuma işler.
Bana her sarıldığında
Kalbimde bir gül bahçesi biter.

İsterim her gün seni görmek,
Sesini duymak, senle vakit geçirmek.
Rica ederim, yoktur bende üşenmek;
Çünkü... Bir ihtiyaçtır seni sevmek.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'İmkânsız',
    'imkansiz',
    'Senden önce ne de yalnızmışım,
Bir garip gibiydi davranışım.
Şimdi de öyleyim: "sensiz" ve "yalnız",
Geri dönmen için bu kaçıncı yalvarışım?

Belki bu yalvarmalar sana boş geliyor,
Ardından dökülen binlerce gözyaşı...
Büyük ihtimalle dile kolay geliyor
Bunca ağrı, bunca sızı.

Kim bilir, belki karşılık alamayacağım,
Belki de gözlerine aşkla bakamayacağım,
Belki ellerini tutamayacağım,
Hatta belki yanına bile yaklaşamayacağım.

Ama seveceğim...
İmkânsız olsan da seveceğim,
Geri dönmesen de seveceğim,
Kötü davransan da seveceğim.

Bir gün sevmeyi bırakacağım,
Ama dünyaya bedenimi de bırakacağım.

Öbür dünyada gözümü açtığımda ilk işim
Yine seni sevmek olacak,
Seni düşünmek olacak.
Orada ölmeyeceğimiz için
Sana olan aşkım ebedî olacak.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'İnat',
    'inat',
    'Sevdim, inadına üzdüler,
Sevmedim, inadına sevdirdiler.
Aslında ben ölmemiştim ama
Beni inadına öldürdüler.

Aşk acısı çekiyorum,
Evet, bir zalimi çok seviyorum.
Benden her gün daha çok uzaklaşıyor,
Ona ait her şeyi özlüyorum.

Unutamıyorum, olmuyor,
Aklımdan çıkaramıyorum.
Onu sevmeyi bırakamıyorum,
Onu özlemeyi bırakamıyorum,
Onu, onu bırakamıyorum...

Hiç geri gelmeyecek,
Bu, yüreğimi ayrı yakıyor.
Onun gibisi de hiç gelmeyecek,
Bu âciz kalbim hâlâ onu arıyor.
Benim olayım bu galiba: üzülmek,
Haddinden fazla değer vermek,
Birisini aşırı derecede sevmek.
Bunlar kötü gelmezdi bana,
Ama her şey değişiyor giderek.

Ben acı çekmeye, ağlamaya devam ediyorum.
Neden, niye ve nasıl?
İnanın hiç bilmiyorum...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'İntiharım',
    'intiharim',
    'Hep diyorum kendime:
Güzel sözlere kanma,
Her bakanı sana âşık sanma.
Yine de sen bana öyle bakma,
Gözlerinle sönmüş kalbimi yakma.

...

Varlığındı benim ilkbaharım,
Ama yokluğunsa sonbaharım.
Evet, her şeyin farkındayım;
Belki de seni sevmekti benim intiharım.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'İstanbul',
    'istanbul',
    'Kapanmamış bir yarayım,
Görmezden gelin beni.
Görmezden gelin ki onu sokak sokak arayayım,
Bulduktan sonra seni
Açtığın yaraları yine senle sarayım.
Her gün acı çekiyorum,
Geri gel artık, dardayım.
Ölümle burun buruna,
Hayalinle yan yanayım.
Bu acıdan kurtulmak için
Söyle İstanbul, hangi sokağında saklanayım?',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Kaf Dağı',
    'kaf-dagi',
    'Bilmiyorum ki ne olur sonumuz,
Şehirler yok aramızda ama
Kaf Dağı''na doğru gidiyor yolumuz.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Kalbine Gömdüm',
    'kalbine-gomdum',
    'İçimi yakıyor aşkın her defasında,
Gözlerimi gözlerinde gördüm.

Volkan misali gönlüm âdeta,
Öyle yandım ki zar zor söndüm.

Uzun süren bir aşk var burada,
Sayende iki göz uğruna öldüm.

Ne kadar yapmak istemesem de
Sensiz olur mu diye düşündüm.

Senden ayrı şekilde ve uzaklarda
Geçen hayalini yolda gördüm.

Sesini pek duymasam da
Sanki senin sesinle büyüdüm.

Çoğu kez ağladım yollarında,
Yine de ayağa kalkıp senle güldüm.

Yapacağım dedim bu sefer, yapacaktım da,
Zorlanıyordum ama sensizliğe yürüdüm.

Başarıyordum, ışık gözüküyordu sonda,
Düşündüm: "Acaba hangi yoldan döndüm?"

Kötü bir karar mıydı yoksa bu da?
En uzun geceyi orada gördüm.

Her şey bitti gibiydi sanki bende
Ya da kendimi kandırıyordum.

Söktüm aldım kalbimi en sonunda,
Ellerimle gittim, yine kalbine gömdüm...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Kardelen',
    'kardelen',
    'Herkesin yoluna yol yaptın,
Bana da yollar yapar mısın?

Bahar oldun herkesin hayatına,
Bana kış olup kar gibi yağar mısın?

Güllerle dolu her bir yanın,
Bana bir kardelen yollar mısın?

Karşına çıkan herkese güldün,
Sen benim için bir kez ağlar mısın?

Önünden kimler gelip geçiyor,
Gözlerinle bir defa beni arar mısın?

Görmedin mi? Ölmek istiyorlar uğruna,
Sen benim için bir yıl da olsa yaşar mısın?

Ömür bu, gelip geçiyor durmadan,
Mutluluğunla ömrüme ömür katar mısın?

Toprak olup serilsem yollarına,
Gelip üstümde koşar mısın?

Güneş batıyor işte baksana,
Her sabah günüme doğar mısın?

Rüyalarımı hep kâbus yapıyorsun,
Hayatımı lütfen rüya yapar mısın?

Kışın ayazı vurdu vücuduma,
Ateş olup içimi yakar mısın?

Utangaçlığım tuttu bir süredir,
Sen benim yüzüme bakar mısın?

Ağlamaktan gözlerim kanıyor,
Yine de gözyaşım olup çağlar mısın?

Gönlüme kuraklık vurdu senelerdir,
Su olup içime içime akar mısın?

Gelemiyorum yanına kızarsın diye,
Gelsem bağırıp azarlar mısın?

Onlara hikâye olmuşsun anlaşılan,
Sen benim hayatıma masal mısın?

Bakıyorum, herkese derman oluyorsun,
Benim derdim olup yüreğimi dağlar mısın?

Cennetin hayalini kuruyorsun yanındakilerle,
Cehennem olup beni ateşinde yakar mısın?

Özgür olmak vardı şimdi seninle,
Kalbimi kelepçeleyip hapse atar mısın?

Herkesle mutlu olmaya çalışıyorsun ama
Sen şu Yakup''la mutsuzluğa bile var mısın?',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Kovma',
    'kovma',
    'Huzur buluyorum yanında,
Beni senden kovma.

Hâlim kötü, bin beter olmuşum,
Seni benden kovma.

Gözlerinde kaybolmayı seviyorum,
Beni bu yeşillikten kovma.

Gülüşüne ömür mü dayanır,
Beni o iki dudak arasından kovma.

Saçının her teline can kurban,
Ellerimi saçlarından kovma.

Güneş olup doğdun hayatıma,
Akşam olduğunda yine de batma.

Bağırıyorum beni fark et diye,
Lütfen bana sağır olma.

Görmüyor musun durumumu?
Bir de nasıl olduğumu sorma.

Gel işte şu Yakup''a derman ol,
Yoksa uzaktan yaralarımı ovma...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Muhammed Geldi Dünyaya',
    'muhammed-geldi-dunyaya',
    'Muhammed geldi dünyaya,
Söyleyin insanlara:
Kurtulsunlar şu cahillikten,
Kurtulsunlar rezil âdetlerden,
Vazgeçsinler kız çocuklarını öldürmekten,
Kendi elleriyle tanrı yapıp yemekten,
Sınıf ayrımı yapıp insanları köleleştirmekten.

Ebü''l-Kasım geldi dünyaya,
Söyleyin dağlara:
En güzel sularını onun için akıtsınlar,
En güzel otları onun için yetiştirsinler,
Sonra düz olup ona yol versinler.

Muhammedü''l-Emin geldi dünyaya,
Söyleyin ağaçlara:
Ona en güzel meyvelerinden versinler,
Hep yanında olup ona gölge olsunlar,
Yaslanacağı zaman arkasında dursunlar.

Allah''ın elçisi geldi dünyaya,
Söyleyin gökyüzüne:
Onu güneşin sıcağından korusun,
Yağmurlarını yağdırsın yollarına,
Maviliğini eksiltmesin gözlerinden.

Son peygamber geldi dünyaya,
Söyleyin toprağa:
Bastığı her yerde gül bitiversin,
En güzel yolları uğruna feda etsin,
Ayaklarına hiçbir taş değdirmesin.

Allah''ın sevgilisi geldi dünyaya,
Söyleyin kalplere:
Peygamber sevgisini hiç eksiltmesin,
Onun aşkıyla yanıp tutuşsun,
İsmini her bir hücresine ilmek ilmek işlesin.

Resulullah geldi dünyaya,
Söyleyin tüm evrene:
Her bir nefesi için mevsimleri değiştirsin,
Her adımı için yıllar bitip başlasın,
Her "Allah" deyişi için çağlar açılıp kapansın.

Habibullah geldi dünyaya,
Dinleyin tüm âlemler:
Asırlar önce bir nur indi bu gece,
Hem de dünya denilen bu gezegene.
Cahillik kol gezerken önceden,
Şimdi iyilik eksik olmuyor içimizden.
Çok zulüm gördü evet ama
Hepsi bir işaret sana, bize ve bana.
Onun gösterdiği yoldan durmadan ilerle,
Hayatının her yerinde aynı sevgi ile...

Hazreti Muhammed (s.a.v.) geldi dünyaya,
Söyleyin şu Yakup''a:
Bu yolu seviyordu ve hep sevsin,
Bu yolun doğruluğunu gördü ve hep görsün.
Küçüklüğünde bu aşkla büyüdü,
Yaşlandığında da bu aşkla ölsün...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Mutlu Bir Sabah',
    'mutlu-bir-sabah',
    'Ne eriştim benden uzak olan refaha
Ne de beni hiç bulmayan feraha.
Oturdum çimenlere, baktım yukarıya;
Orada da ne eriştim hüzünlü bir geceye
Ne de her şeyden arınabileceğim mutlu bir sabaha.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Mutlu Sanıyordum Kendimi',
    'mutlu-saniyordum-kendimi',
    'Mutlu sanıyordum kendimi,
Zaten kaybetmişim benliğimi
Ve şimdi görünce seni,
Buldum kaybettiğim kendimi.

Benden çok uzaktasın,
Ama yanımda hissediyorum seni.
Sanki hep yanı başımdasın,
Bütün her şeyimle hissediyorum seni.

Artık her bir günümü
Durmadan seni düşünerek geçiririm.
Seninle güldürürüm yüzümü,
Seninle gözyaşımı dökerim.

Söz tutamadım şu ana kadar,
Ama sana yemin ederim:
Her bir gülüşünü,
Her bir cümleni,
Her bir bakışını
Hiçbir zaman terk etmeyeceğim.
Yollarına gönlümü,
Gözlerine ise ömrümü vereceğim.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'O Da Özledi',
    'o-da-ozledi',
    'Bir günüm daha geçiyor
Senin yanından uzakta.
Kalbim her saniyesini senle geçiriyor,
O da çok özledi seni sonuçta.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Oyun',
    'oyun',
    'Kıyamam sana,
Ne olur bükme boynunu.
Gel tutun bana,
Yıkalım şeytanların oyununu.

Gerçeğim ol, hayal kurdurtma bana,
Maalesef biliyorum huyunu.
Bir haberim de var sana:
Kaybettim sana karşı koyduğum oyunu.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Özledim',
    'ozledim',
    'Özledim;
O güzel gözleri,
"Seni seviyorum." diyen sözleri,
Mutlu olduğumuz o günleri,
"İyi ki varsın." demelerini...
Bütün her şeyimizi özledim,
İçinde sen olan her şeyi özledim.
Gözlerini, bana sevgi dolu bakışlarını,
Bitmeyeceğine söz verdiğimiz aşkımızı,
Kurduğumuz hayalleri, "her şeyim" demeni,
Beni hiç bırakmayıp çok sevmeni...
Seni özledim hepsinden önce,
Öyle özledim ki hep ağlarım aklıma gelince.
Aslında hep aklımdasın, bu yüzden durmam,
Ağlarım, bir ton gözyaşı dökerim ama susmam.
Hayaller kurarım devam ederken ağlamalar,
Bu sefer gözlerim durur, içim kan ağlar.
Benim tek isteğim sana kavuşmak
Ve yanına gelip sana sımsıkı sarılmak.
Sen şimdi "Olmaz." dedin, ben de bekliyorum;
Demekten bıkmayacağım tek şey:
Seni çok seviyorum...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Saçlarını Gördüm',
    'saclarini-gordum',
    'Bugün gördüm yine seni,
Elim ayağıma dolandı.
Aklım başka diyarlarda gibiydi,
Ama kalbim seninle olandı.

Bugün gördüm gözlerini,
Özlemişim kayboluşumu.
Hatırlattı bana acı sözlerini,
Hatırlattı bana yok oluşumu.

Bugün gördüm saçlarını,
Esintisi sardı gönlümü.
Fırtınaydı, aldı yıllarımı,
Aldı elimden sana adadığım ömrümü.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Saflığım',
    'safligim',
    'Aşkla yanarken yine de üşümek mi?
Bu bir tek benim başıma gelebilir galiba.
Zaten çekmediğim dert mi kaldı?
Ölsem, gözüm arkada kalmaz galiba.

Ben seni herkesten çok sevmedim mi?
Aşkım sana ağır geldi galiba.
Her şeye rağmen hâlâ sevmek mi?
Bu da benim saflığım galiba.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Sebepsiz',
    'sebepsiz',
    'Evet, bu gece de ağlıyorum,
Her zamanki gibi bir başımayım.
Evet, bu gece de üzülüyorum,
Her zamanki gibi anılarla bir başımayım.

Ama bugün sebebim yok,
Neden ağladığımı bilmiyorum.
Neden üzüldüğüme dair hiçbir fikrim yok,
Sanki zorla ayakta duruyorum.

Gözümde yaş kalmadı,
Gözlerim ağrıyor.
Kimi sevsem yüzüme bakmadı,
Yüreğim çok acıyor.

Yalnızlık çok kötü bir şey,
Sevdiğim olsa yanımda belki
Beni en azından mutlu ederdi.
Artık ölümdür mutlu edecek tek şey.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Sevgilim',
    'sevgilim',
    'Birçok yolum kapandı,
Ama en güzel yol çıktı karşıma.
Yolları zorlu ve yamandı,
Yine de devam ettim yoluma.

Kim bilir daha kaç dert gelip
Daha kaç tanesi gidecek?
Sadece seni gören gözlerim
Yine seni görmeye devam edecek.
Sadece seni duyan kulaklarım
Yine seni duymaya devam edecek.
Sadece ismini zikreden dudaklarım
Hiç durmaksızın senin ismini haykıracak.
Sadece seni düşünen aklım
Senden başkasını düşünemeyecek.

Ve senin aşkınla dolu olan yüreğim;
Saçlarım ağarana kadar,
Gözlerim kapanana kadar,
Kulaklarım duymayana kadar,
Ellerim tutmayana kadar
Ve senin yoluna adadığım ömrüm
Son bulana kadar
Ne olursa olsun seni sevmeye devam edecek.

Sensiz günlerim bomboş,
Her gün ihtiyaç duyuyorum sana.
Sana "sevdiğim" demek çok hoş,
Ama artık "sevgilim" demek istiyorum sana.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Son Gülüm',
    'son-gulum',
    'Kalbimde açan son gülüm de soldu,
Gül bahçeme ondan sonra uğrayan olmadı zaten.
Bu aşk benim için sondu,
Onun gibi kimseyi sevemem zaten.

Hâlâ onunla birlikte olmak,
Onunla yaşlanmak istiyorum.
Yeniden gözlerine içten bakmayı,
Gülüşümün sebebi olmasını istiyorum.

Galiba bu şiirlerimi hiç görmeyecek,
Onu ne kadar çok sevdiğimi hiç bilmeyecek.
Yine de bilmesi lazım galiba:
Bu beden toprağa girene kadar
Senin aşkın her zaman kalbimde sürecek.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Sonsuz Haykırış',
    'sonsuz-haykiris',
    'Umursamazsın sen beni ama
Anlatayım sana ne geldi başıma.

Dertlerimle ölecek yaşa gelmiştim,
Oysaki yeni girdim on altı yaşıma.

Düşünmeden edemiyordum, harbiden sevdim,
Yolmaktan saç mı kaldı başıma?

Öylesine değişmiştim ki
Artık dokunmaz oldum aşıma.

Sakinliğimden eser yok artık,
Kızgınlığımı merak ediyorsan bak kaşıma.

Her şeyim ters gitmeye başladı,
Çok üzülüyorum şu şansıma.

Bir daha düşmek istemiyorum yoluna,
O yüzden güzel gözlerinle benle bakışma.

Önceden can atardım seni görmek için,
Şimdi ise sakın çıkma karşıma.

Bu dönemde sensizlik çok ağlattı beni,
Ama değmezmişsin bir damla gözyaşıma.

Bilmiyorum, hâlâ anlıyor musun beni?
Aldırma sen benim bu sonsuz haykırışıma.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Şu Kalbim Utansın',
    'su-kalbim-utansin',
    'Gözlerindeki ışıltıyı söndürürse
Şu yüreğim utansın.
Saçının her teline can vermezse
Şu ömrüm utansın.
Senin güzelliğini fark etmezse
Şu gözlerim utansın.
Ellerim ellerinden giderse
Şu tenim utansın.
Unutursa sevdiğini
Şu aklım utansın.
Seni tüm benliğiyle sevmezse
Şu kalbim utansın.
Bunların hepsini yaparsa
Şu Yakup utansın.

Böyle utanmalara, sıkılmalara
Söyle, ne gerek var?
Çünkü bende;
Dağları delen Ferhat''ın,
Çölleri geçen Mecnun''un,
Aşkından kül olan Kerem''in
Deli gibi yüreği var.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Tabut',
    'tabut',
    'Bu aşkla en büyük acıyı gördüm,
Yaşım belki on sekiz ama
Bu acıyla elli dördüm.
Seni herkese övdüm,
Beni bırakıp gittiğinden beri de
Hem kendime hem de sana sövdüm.
Elektriği kesilmiş ışık gibi söndüm,
Uçsuz bucaksız bir çöldüm.
O çölde hayatta kalmaya çalışıyorum ama
Aslında ben çoktan öldüm.
Sen benden gittiğinden beri
Her gün kendimi dövdüm,
Seni kötüleyenlere hep sırtımı döndüm.
Tabutuma el atmanıza gerek yok,
Ben zaten kendimi önceden gömdüm...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Umut',
    'umut',
    'Bekliyorum seni, gözlerim yollarda,
Bir gün bana gelmen umuduyla.
Her günüm geçiyor balkon ve camlarda,
Bir an seni görmek umuduyla.

Lütfen deme bana "Unut beni.",
Bırak da aşkınla öleyim.
Bu dünyaya zaten ağlayarak geldim,
Aşkınla gülerek gideyim.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Unut',
    'unut',
    'Ağır basıyor sensizlik,
Kimse yokmuş gibi hissediyorum.
Senin hayatın günlük güneşlik,
Ben ise en uzun geceyi yaşıyorum.

Anlatamıyorum kimseye,
Herkes beni daha farklı biliyor.
Artık en ufak bir şeye
Gözlerim yaşla doluyor.

Kafam karmakarışık
Ve çok fazla korkuyorum.
İçimi dökmeyi severim,
Ama yalnız kalmak istemiyorum.

Önceden kime anlatsam derdimi
Bir adım uzaklaşırdı benden.
Artık anlatamıyorum kendimi,
Kimseye bahsedemez oldum senden.

Herkes "UNUT!" diyor bana,
Bilmiyor ki sana dair bir düşüncemi.
Henüz gözlerinden bahsetmedim onlara,
İçimde yanıp tutuşan o büyük özlemi.

Yaktım bütün düşüncelerimi,
Yıllarca kalbimde uyutmuşum.
Sildim bütün her şeyimi,
Ama bir tek seni unutmuşum.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Unutuyorum Galiba Yüzünü',
    'unutuyorum-galiba-yuzunu',
    'Unutuyorum galiba yüzünü,
Bakmaya doyamadığım gözlerini,
Kulak kesildiğim sözlerini,
Sana dair her şeyi.

Değdi mi yaptığına?
Hiç üzmem demiştin oysa,
Yaşayamam derdin o yoksa;
Krallar gibi yaşadın.

Nişanın varmış bir de,
Unuttun mu kır düğünümüzü,
Aybars''ımızı, Aybala''mızı?
Ne de çabuk vazgeçmişsin.

Evlenecekmişsin hemen,
Kalbindeki imzama ne oldu?
Ömürlük vadesi mi doldu?
Su üstündeymiş imzam...

Yaşattığın duruma bak bir;
Yokluğunu atlatamamışken,
Sensizliğe alışamamışken
Nişan haberin yıktı beni.

Gülmeye çalışıyorum herkese,
Erkeğim ya hani, güçlülük şart!
Gel, bir de omuzlarımdaki yükü tart,
Güç mü kalmış, iyi bak.

Sahte gülüşler yordu beni,
Ağlamak istiyorum bağırarak.
Gözyaşlarım sel olsun akarak,
Onu da tek senin yanında yapabiliyordum.

Beni en iyi sen bilirdin;
Yaşadığım şanssızlığı, sorunları,
Üstüme üstüme gelen insanları...
Düşün gidişinin bana yaptıklarını.

Her şeyi aldın gittin benden:
Sevincimi, kızgınlığımı,
Suskunluğumu ve şaşkınlığımı...
Hüzünlerim de gitti seninle.

Şimdi ne yaparsın kim bilir,
Nişan hazırlığıdır herhâlde.
Kimlerin geleceği yazar listede,
Nişanına davetli olmak da varmış.

Evlilik hazırlığı peki,
Gelinlik seçme telaşı içindesin.
Başkasının hayallerini süslemişsin,
Hayallerim yıkıldı, süslerim de yandı.

Gidene de alana da mutluluklar,
Kalan olarak yalnızlığıma yenildim.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'Yaktım Gemileri',
    'yaktim-gemileri',
    'Benim için hep hüzün, kahır,
Üstüne yazılmış kaç bin satır.
Dertlerden gözüme uyku girmiyor,
Sen yine de beni koynunda yatır.

Bir çift göze tutuldum derinden,
Tüm dengemi oynattı yerinden.
Ne bir zalim eder ne de bir masum
Seni gönlümdeki en güzel yerinden.

Hep derdim: "Beni seveni seveceğim."
O yüzden senden hiç vazgeçmeyeceğim.
Bilmem ki bu ömür kaç yıl sürer,
Yine de her anımı seninle geçireceğim.

Yaktım gemileri, sana koşuyorum,
Takılıp düşmemek için dualar ediyorum.
Bunca şey yanında huzurlu olduğum içindir;
İçimi huzurlu kılanı, seni çok seviyorum.',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  ),
  (
    'İlk Oldu',
    'ilk-oldu',
    'İlk kez sevildiğimi hissettim,
İlk kez birisi yanımda huzurluydu.
Gözlerime bakarken içten mutluydu,
Üstüne bir de güzel huylu.

Derdimle dertlenen oldu ilk defa,
Yan yanayken sürüyor zevkisefa.
Pislikler dolu şeyler yırttım kaç defa
Ve şimdi senle dolu çok güzel bir sayfa.

İlk oldu; birinin elini tuttum,
Kokusunu içime çekip orada tuttum.
Sarılırken gönlümü uyuttum,
Yanında görünsem de hayattan soyuttum.

İlk oldu; birinden çiçek aldım,
Orada her şeyin farkına vardım.
Kurak, uçsuz bucaksız bir diyardım,
Çiçek ile diyarımı bir orman sayardım.

Bir gülüş idi zincirleri kıran,
Her seferinde beni ortadan ikiye ayıran.
Böyle güzel bir gülüşe nazaran
Benimki gülüş mü, Yüce Yaradan?

İlk defa birisine bakarken dünyaya kör,
Diğer herkesin dediklerine sağır oluyorum.
Evet, her zaman bir yanda kahır,
Ne mutlu bana ki onu da senle yaşıyorum.

Kim bilir kaç ay geçer bu gidişle?
İlk ayımız geçti kötüsüyle güzeliyle.
"Allah''ım, her ayımızı senemizi iyi eyle...
Yaşıyorum hayatı insanların en özeliyle."

Bir ay sanki hiç geçmeyen bir sene,
Herkes der: "Yakup, ne olacak, bir dene."
Ama bilmezler şu dünyaya gelsem yine,
Durmam asla, yine Fatıma derdim yine...',
    (SELECT id FROM public.profiller WHERE rol = 'admin' LIMIT 1),
    '02.17',
    'benim',
    '02.17',
    'yayinda'
  )
ON CONFLICT (slug) DO NOTHING;
