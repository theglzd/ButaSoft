import type { Lang } from '@butasoft/shared';

export const postCategories: Record<string, Record<Lang, string>> = {
  engineering: { az: 'Mühəndislik', en: 'Engineering', ru: 'Разработка', tr: 'Mühendislik' },
  product: { az: 'Məhsul', en: 'Product', ru: 'Продукт', tr: 'Ürün' },
  brand: { az: 'Brend', en: 'Brand', ru: 'Бренд', tr: 'Marka' },
};

export const posts: { category: string; featured?: boolean; copy: Record<Lang, { title: string; excerpt: string; body: string }> }[] = [
  {
    category: 'brand', featured: true,
    copy: {
      az: {
        title: 'Xalça ekrandan əvvəlki piksel şəbəkəsidir',
        excerpt: 'Loqomuzun niyə buta olduğu və toxuculuğun proqram təminatı haqqında bizə nə öyrətdiyi barədə.',
        body: `<p>Xalça toxuyan usta şəkil çəkmir. O, sətir-sətir düyün vurur və hər düyünün bir rəngi olur. Naxış yalnız kifayət qədər sətir toplandıqdan sonra görünür. Ekran da eyni prinsiplə işləyir: ayrıca piksel heç nə demir, şəbəkə isə hər şeyi göstərə bilər.</p>
<h2>Çeşni: toxunmazdan əvvəlki plan</h2><p>Mürəkkəb naxış yaddaşla toxunmur. Onun damalı kağızda çəkilmiş planı olur, buna çeşni deyilir. Hər dama bir ilməyə uyğundur. Çeşni iki şeyi mümkün edir: bir neçə toxucu eyni xalça üzərində işləyə bilir və səhv bir sətirdən uzağa getmir.</p><p>Bu, yaxşı texniki tapşırığın tərifidir. O, bütün cavabları vermir, amma hər kəsə hansı hissə üzərində işlədiyini və həmin hissənin nə vaxt hazır sayıldığını göstərir.</p>
<h2>Niyə buta</h2><p>Buta regionun ən tanınan naxışlarından biridir. Biz onu bəzək kimi yox, konstruksiya kimi götürdük: dörd çeyrək qövs və bir kvadrat. Alınan forma həm buta, həm də latın əlifbasındakı “b” hərfidir. Ortadakı kvadrat bir ilmədir.</p>
<h2>Bu, işimizə necə təsir edir</h2><ul><li>Hər hissə ayrıca yoxlanıla bilməlidir.</li><li>Plan komandanın hamısı üçün oxunaqlı olmalıdır.</li><li>Səhv tapıldığı sətirdə düzəldilməlidir, xalça bitəndə yox.</li></ul>`,
      },
      en: {
        title: 'A carpet is a pixel grid older than screens',
        excerpt: 'Why our mark is a buta, and what weaving taught us about software.',
        body: `<p>A weaver does not draw a picture. They tie knots row by row, and each knot has one colour. The pattern appears only once enough rows have built up. A screen works on the same principle: a single pixel says nothing, while the grid can show anything.</p>
<h2>Çeşni: the plan before the weaving</h2><p>A complex pattern is not woven from memory. It has a plan drawn on squared paper, called a <em>çeşni</em>, where each square stands for one knot. The çeşni makes two things possible: several weavers can work on the same carpet, and a mistake does not travel further than a row.</p><p>That is a good definition of a technical specification. It does not hold every answer, but it tells each person which part they are working on and when that part counts as finished.</p>
<h2>Why the buta</h2><p>The buta is one of the most recognisable motifs of the region. We treated it as a construction rather than an ornament: four quarter-arcs and one square. The resulting shape is a buta and also the letter “b”. The square in the middle is a single knot.</p>
<h2>How this shapes our work</h2><ul><li>Every part must be testable on its own.</li><li>The plan must be readable by the whole team.</li><li>A mistake is fixed in the row where it is found, not once the carpet is done.</li></ul>`,
      },
      ru: {
        title: 'Ковёр — это пиксельная сетка, которая старше экранов',
        excerpt: 'Почему наш знак — бута и чему ткачество научило нас в разработке.',
        body: `<p>Ткач не рисует картину. Он ряд за рядом вяжет узлы, и у каждого узла один цвет. Узор проступает, только когда рядов накопится достаточно. Экран устроен так же: отдельный пиксель ничего не значит, а сетка может показать что угодно.</p>
<h2>Чешни: план до начала работы</h2><p>Сложный узор не ткут по памяти. У него есть план на клетчатой бумаге, который называется «чешни»: каждая клетка соответствует одному узлу. Такой план даёт две возможности: над одним ковром могут работать несколько ткачей, а ошибка не уходит дальше одного ряда.</p><p>Это хорошее определение технического задания. В нём нет всех ответов, но каждому понятно, над какой частью он работает и когда она считается готовой.</p>
<h2>Почему бута</h2><p>Бута — один из самых узнаваемых мотивов региона. Мы взяли её не как украшение, а как конструкцию: четыре четверти окружности и один квадрат. Получилась форма, которая читается и как бута, и как латинская буква «b». Квадрат в центре — это один узел.</p>
<h2>Как это влияет на нашу работу</h2><ul><li>Каждую часть должно быть можно проверить отдельно.</li><li>План должен быть понятен всей команде.</li><li>Ошибку исправляют в том ряду, где нашли, а не когда ковёр готов.</li></ul>`,
      },
      tr: {
        title: 'Halı, ekrandan eski bir piksel ızgarasıdır',
        excerpt: 'İşaretimizin neden buta olduğu ve dokumacılığın bize yazılım hakkında ne öğrettiği üzerine.',
        body: `<p>Halı dokuyan usta resim çizmez. Sıra sıra düğüm atar ve her düğümün tek bir rengi vardır. Desen ancak yeterince sıra biriktiğinde ortaya çıkar. Ekran da aynı ilkeyle çalışır: tek bir piksel hiçbir şey söylemez, ızgara ise her şeyi gösterebilir.</p>
<h2>Çeşni: dokumadan önceki plan</h2><p>Karmaşık desen ezberden dokunmaz. Kareli kâğıda çizilmiş bir planı vardır; Azerbaycan’da buna çeşni denir. Her kare bir ilmeğe karşılık gelir. Çeşni iki şeyi mümkün kılar: birkaç dokumacı aynı halıda çalışabilir ve hata bir sıradan öteye gitmez.</p><p>İyi bir teknik şartnamenin tanımı da budur. Tüm yanıtları içermez, ama herkese hangi parça üzerinde çalıştığını ve o parçanın ne zaman bitmiş sayılacağını gösterir.</p>
<h2>Neden buta</h2><p>Buta, bölgenin en tanınan motiflerinden biridir. Onu süs olarak değil, yapı olarak ele aldık: dört çeyrek yay ve bir kare. Ortaya çıkan biçim hem buta hem de “b” harfidir. Ortadaki kare tek bir ilmektir.</p>
<h2>Bu, işimizi nasıl etkiliyor</h2><ul><li>Her parça ayrı ayrı test edilebilmelidir.</li><li>Plan tüm ekip için okunaklı olmalıdır.</li><li>Hata, halı bittiğinde değil, bulunduğu sırada düzeltilmelidir.</li></ul>`,
      },
    },
  },
  {
    category: 'product',
    copy: {
      az: {
        title: 'Hazır həll almaq, yoxsa sıfırdan yazmaq?',
        excerpt: 'Qərarı asanlaşdıran beş sual və fərdi proqramın lazım olmadığı hallar.',
        body: `<p>Proqram təminatı hazırlayan şirkətdən bunu eşitmək qəribə gələ bilər, amma çox vaxt düzgün cavab hazır həlldir. Fərdi sistem yalnız fərqiniz proqramın içində olduqda özünü doğruldur.</p>
<h2>Beş sual</h2><ol><li><strong>Bu proses sizi rəqiblərdən fərqləndirirmi?</strong> Mühasibat adətən fərqləndirmir. Sifarişi necə qəbul etdiyiniz fərqləndirə bilər.</li><li><strong>Hazır proqramda nə qədər yan yol var?</strong> Paralel cədvəllər çoxalırsa, proqram artıq prosesi idarə etmir.</li><li><strong>Məlumatınızı çıxara bilirsinizmi?</strong> Tam ixrac yoxdursa, abunəlik qiyməti həqiqi qiymət deyil.</li><li><strong>Üç ildən sonra xərc nə qədər olacaq?</strong> İstifadəçi başına ödəniş komanda böyüdükcə artır, fərdi sistemin isə dəstək xərci olur.</li><li><strong>Sistemə kim sahib çıxacaq?</strong> Daxildə məsul şəxs yoxdursa, hər iki seçim uğursuz ola bilər.</li></ol>
<h2>Aralıq yol</h2><p>Seçim ikisindən biri olmaq məcburiyyətində deyil. Mühasibat və poçt kimi standart hissələri hazır götürüb, yalnız sizi fərqləndirən hissəni qurmaq və onları API ilə bağlamaq olar. Büdcə də ən dəyərli yerə yönəlir.</p>`,
      },
      en: {
        title: 'Buy off the shelf or build from scratch?',
        excerpt: 'Five questions that make the decision easier, and when you do not need custom software.',
        body: `<p>It may sound odd coming from a software company, but often the right answer is an existing product. A custom system pays off only when what makes you different lives inside the software.</p>
<h2>Five questions</h2><ol><li><strong>Does this process set you apart from competitors?</strong> Accounting usually does not. The way you take orders might.</li><li><strong>How many workarounds does the packaged product need?</strong> If side spreadsheets keep multiplying, the software no longer runs the process.</li><li><strong>Can you get your data out?</strong> Without a full export, the subscription fee is not the real price.</li><li><strong>What will it cost in three years?</strong> Per-user fees grow with the team; a custom system has maintenance costs.</li><li><strong>Who will own it?</strong> Without someone responsible inside the company, either option can fail.</li></ol>
<h2>The middle way</h2><p>It does not have to be one or the other. Take standard parts such as accounting and email off the shelf, build only the part that sets you apart, and connect them through APIs. The budget then goes where it matters most.</p>`,
      },
      ru: {
        title: 'Купить готовое или разработать с нуля?',
        excerpt: 'Пять вопросов, которые упрощают решение, и случаи, когда заказная разработка не нужна.',
        body: `<p>Странно слышать это от разработчиков, но часто правильный ответ — готовый продукт. Собственная система окупается, только если ваше отличие заключено в самой программе.</p>
<h2>Пять вопросов</h2><ol><li><strong>Отличает ли вас этот процесс от конкурентов?</strong> Бухгалтерия обычно нет. А то, как вы принимаете заказы, вполне может.</li><li><strong>Сколько обходных путей требует готовая программа?</strong> Если параллельных таблиц всё больше, программа уже не управляет процессом.</li><li><strong>Можете ли вы забрать свои данные?</strong> Без полной выгрузки цена подписки не равна настоящей цене.</li><li><strong>Сколько это будет стоить через три года?</strong> Плата за пользователя растёт вместе с командой, а у своей системы есть расходы на поддержку.</li><li><strong>Кто будет отвечать за систему?</strong> Если внутри компании такого человека нет, неудачей может закончиться любой вариант.</li></ol>
<h2>Средний путь</h2><p>Выбирать одно из двух не обязательно. Стандартные части, такие как бухгалтерия и почта, можно взять готовыми, разработать только то, что вас отличает, и связать всё через API. Тогда бюджет идёт туда, где он ценнее всего.</p>`,
      },
      tr: {
        title: 'Hazır çözüm almak mı, sıfırdan yazmak mı?',
        excerpt: 'Kararı kolaylaştıran beş soru ve özel yazılıma gerek olmayan durumlar.',
        body: `<p>Bunu bir yazılım şirketinden duymak garip gelebilir, ama çoğu zaman doğru yanıt hazır bir üründür. Özel sistem, yalnızca farkınız yazılımın içindeyse karşılığını verir.</p>
<h2>Beş soru</h2><ol><li><strong>Bu süreç sizi rakiplerinizden ayırıyor mu?</strong> Muhasebe genellikle ayırmaz. Siparişi alma biçiminiz ayırabilir.</li><li><strong>Hazır yazılımda ne kadar dolambaçlı yol var?</strong> Yan tablolar çoğalıyorsa süreci artık yazılım yönetmiyordur.</li><li><strong>Verinizi dışarı alabiliyor musunuz?</strong> Tam dışa aktarma yoksa abonelik ücreti gerçek fiyat değildir.</li><li><strong>Üç yıl sonra maliyeti ne olacak?</strong> Kullanıcı başına ücret ekip büyüdükçe artar, özel sistemin ise bakım maliyeti vardır.</li><li><strong>Sistemi kim sahiplenecek?</strong> Şirket içinde bir sorumlu yoksa iki seçenek de başarısız olabilir.</li></ol>
<h2>Orta yol</h2><p>İkisinden birini seçmek zorunda değilsiniz. Muhasebe ve e-posta gibi standart parçaları hazır alıp yalnızca sizi farklı kılan parçayı geliştirebilir, bunları API ile bağlayabilirsiniz. Bütçe de en değerli yere gider.</p>`,
      },
    },
  },
  {
    category: 'engineering',
    copy: {
      az: {
        title: 'Böyük layihəni yoxlanıla bilən hissələrə bölmək',
        excerpt: 'Hər iki həftədən bir işləyən nəticə görmək üçün layihəni necə kəsmək lazımdır.',
        body: `<p>Layihələr adətən kod yazmaq çətin olduğuna görə ləngimir. Onlar “demək olar ki, hazırdır” vəziyyətində ilişib qalır, çünki hissələr ayrıca yoxlanıla bilmir.</p>
<h2>Qatla yox, ssenari ilə bölün</h2><p>Geniş yayılmış səhv əvvəlcə bütün verilənlər bazasını, sonra bütün API-ni, ən sonda isə interfeysi hazırlamaqdır. Bu halda ilk istifadə oluna bilən nəticə layihənin sonunda görünür. Bunun əvəzinə bir ssenarini başdan sona qurun: istifadəçi daxil olur, bir sifariş yaradır və onu görür.</p>
<h2>Hazır olmağın tərifi</h2><p>Hər hissə üçün işə başlamazdan əvvəl bir cümlə yazın: “Bu hissə hazırdır, əgər…”. Cümləni bitirə bilmirsinizsə, hissə hələ çox böyükdür.</p>
<ul><li>Nəticəni texniki olmayan insan yoxlaya bilir.</li><li>Hissə digərləri gözlənilmədən buraxıla bilir.</li><li>Səhv çıxarsa, geri qaytarmaq mümkündür.</li></ul>
<h2>Ən riskli hissə birinci</h2><p>Sadə işlərdən başlamaq xoşdur, amma riski sona saxlayır. Naməlum inteqrasiya, qeyri-adi hesablama və ya böyük məlumat həcmi varsa, onu birinci sınayın. Pis xəbər erkən gələndə ucuz başa gəlir.</p>`,
      },
      en: {
        title: 'Splitting a large project into parts you can check',
        excerpt: 'How to cut a project so there is a working result to look at every two weeks.',
        body: `<p>Projects rarely stall because writing code is hard. They get stuck at “almost done” because the parts cannot be checked on their own.</p>
<h2>Cut by scenario, not by layer</h2><p>A common mistake is to build the whole database first, then the whole API, and the interface last. The first usable result then appears at the very end. Build one scenario from start to finish instead: a user signs in, creates one order and sees it.</p>
<h2>A definition of done</h2><p>Before starting a part, write one sentence: “This part is done when…”. If you cannot finish the sentence, the part is still too big.</p>
<ul><li>Someone without a technical background can check the result.</li><li>The part can ship without waiting for the others.</li><li>If something goes wrong, it can be rolled back.</li></ul>
<h2>Riskiest part first</h2><p>Starting with the easy work feels good but leaves the risk for last. If there is an unfamiliar integration, an unusual calculation or a large volume of data, try that first. Bad news is cheap when it comes early.</p>`,
      },
      ru: {
        title: 'Как разделить большой проект на проверяемые части',
        excerpt: 'Как нарезать проект, чтобы каждые две недели видеть работающий результат.',
        body: `<p>Проекты редко тормозят из-за того, что трудно писать код. Они застревают в состоянии «почти готово», потому что части нельзя проверить по отдельности.</p>
<h2>Делите по сценариям, а не по слоям</h2><p>Частая ошибка — сделать сначала всю базу данных, потом весь API и только в конце интерфейс. Тогда первый пригодный результат появляется в самом конце проекта. Вместо этого постройте один сценарий целиком: пользователь входит, создаёт один заказ и видит его.</p>
<h2>Определение готовности</h2><p>Перед началом работы над частью напишите одно предложение: «Эта часть готова, если…». Если закончить его не получается, часть ещё слишком большая.</p>
<ul><li>Результат может проверить человек без технической подготовки.</li><li>Часть можно выпустить, не дожидаясь остальных.</li><li>Если возникнет ошибка, изменение можно откатить.</li></ul>
<h2>Сначала самое рискованное</h2><p>Начинать с простого приятно, но риск остаётся на конец. Если есть незнакомая интеграция, необычный расчёт или большой объём данных, проверьте это первым. Плохая новость обходится дёшево, когда приходит рано.</p>`,
      },
      tr: {
        title: 'Büyük projeyi kontrol edilebilir parçalara bölmek',
        excerpt: 'Her iki haftada bir çalışan sonuç görmek için proje nasıl bölünmeli?',
        body: `<p>Projeler genellikle kod yazmak zor olduğu için gecikmez. “Neredeyse hazır” durumunda takılıp kalırlar, çünkü parçalar ayrı ayrı kontrol edilemez.</p>
<h2>Katmana göre değil, senaryoya göre bölün</h2><p>Yaygın hata önce tüm veritabanını, sonra tüm API’yi, en son arayüzü hazırlamaktır. Bu durumda kullanılabilir ilk sonuç projenin sonunda ortaya çıkar. Bunun yerine tek bir senaryoyu baştan sona kurun: kullanıcı giriş yapar, bir sipariş oluşturur ve onu görür.</p>
<h2>Bitti tanımı</h2><p>Her parçaya başlamadan önce tek bir cümle yazın: “Bu parça şu durumda bitmiştir…”. Cümleyi tamamlayamıyorsanız parça hâlâ çok büyüktür.</p>
<ul><li>Sonucu teknik olmayan biri kontrol edebilir.</li><li>Parça diğerlerini beklemeden yayınlanabilir.</li><li>Sorun çıkarsa geri alınabilir.</li></ul>
<h2>Önce en riskli parça</h2><p>Kolay işlerden başlamak keyiflidir ama riski sona bırakır. Bilinmeyen bir entegrasyon, alışılmadık bir hesaplama ya da büyük veri hacmi varsa önce onu deneyin. Kötü haber erken geldiğinde ucuza mal olur.</p>`,
      },
    },
  },
  {
    category: 'product',
    copy: {
      az: {
        title: 'Veb sayt necə hazırlanır və qiyməti nədən asılıdır?',
        excerpt: 'Sayt hazırlanmasının mərhələləri, müddətə və qiymətə təsir edən amillər, sifarişdən əvvəl veriləcək suallar.',
        body: `<p>“Sayt neçəyədir?” sualına dəqiq cavab vermək üçün əvvəlcə saytın nə etməli olduğunu bilmək lazımdır. Beş səhifəlik tanıtım saytı ilə sifariş qəbul edən kataloq xaricdən oxşaya bilər, amma onların işi fərqlidir.</p>
<h2>Sayt hansı mərhələlərlə hazırlanır</h2><ol><li><strong>Məqsəd.</strong> Ziyarətçi saytda nə etməlidir: zəng, müraciət, yoxsa sifariş?</li><li><strong>Struktur.</strong> Hansı səhifələr lazımdır və hər birində nə yazılacaq.</li><li><strong>Dizayn.</strong> Əvvəl telefon, sonra kompüter ekranı üçün.</li><li><strong>Proqramlaşdırma.</strong> Səhifələr, idarə paneli, formalar.</li><li><strong>Yoxlama və yayım.</strong> Sürət, mobil görünüş, domen, HTTPS, axtarış sistemlərinə əlavə.</li></ol>
<h2>Qiymətə nə təsir edir</h2><ul><li>Unikal səhifə növlərinin sayı. Eyni şablonla qurulan 50 məhsul səhifəsi 5 fərqli səhifədən ucuz ola bilər.</li><li>Fərdi dizayn, yoxsa hazır şablon.</li><li>Dillərin sayı və mətnləri kimin yazması.</li><li>Ödəniş, anbar və ya CRM ilə inteqrasiya.</li><li>Yayımdan sonrakı dəstək.</li></ul>
<h2>Müddət niyə uzanır</h2><p>Gecikmənin tez-tez rast gəlinən səbəbi kod yox, məzmundur: mətnlər, şəkillər və təsdiqlər. Onları əvvəlcədən hazırlasanız, iş xeyli sürətlənər.</p>
<h2>Sifarişdən əvvəl soruşun</h2><ul><li>Kod və domen kimin adına olacaq?</li><li>Mətnləri özüm dəyişə biləcəyəm?</li><li>Hər səhifənin öz başlığı və təsviri olacaq?</li><li>Yayımdan sonra səhvləri kim düzəldəcək?</li></ul>
<p>Bu suallara yazılı cavab almaq təklifləri düzgün müqayisə etməyə kömək edir. Bizim yanaşmamız haqqında <a href="/az/xidmetler/veb-sayt-hazirlanmasi">veb sayt hazırlanması</a> səhifəsində oxuya bilərsiniz.</p>`,
      },
      en: {
        title: 'How is a website built, and what decides the price?',
        excerpt: 'The stages of website development, what affects time and cost, and the questions to ask before you order.',
        body: `<p>Nobody can answer “how much is a website?” before knowing what the site has to do. A five-page company site and a catalogue that takes orders may look alike from the outside, but the work behind them is different.</p>
<h2>The stages</h2><ol><li><strong>Goal.</strong> What should a visitor do: call, write or order?</li><li><strong>Structure.</strong> Which pages are needed and what each one says.</li><li><strong>Design.</strong> For the phone first, then for larger screens.</li><li><strong>Development.</strong> Pages, admin panel, forms.</li><li><strong>Checks and launch.</strong> Speed, mobile layout, domain, HTTPS and search engines.</li></ol>
<h2>What affects the price</h2><ul><li>The number of different page types. Fifty product pages built on one template can cost less than five unique pages.</li><li>Custom design or a ready-made template.</li><li>How many languages there are, and who writes the texts.</li><li>Integration with payments, stock or a CRM.</li><li>Support after launch.</li></ul>
<h2>Why projects take longer</h2><p>A common cause of delay is not code but content: texts, images and approvals. Preparing them early speeds up the work considerably.</p>
<h2>Ask before you order</h2><ul><li>Who will own the code and the domain?</li><li>Can I change the texts myself?</li><li>Will every page have its own title and description?</li><li>Who fixes errors after launch?</li></ul>
<p>Written answers make offers easier to compare. You can read about our approach on the <a href="/en/services/website-development">website development</a> page.</p>`,
      },
      ru: {
        title: 'Как создаётся сайт и от чего зависит цена?',
        excerpt: 'Этапы разработки сайта, что влияет на сроки и стоимость и какие вопросы задать до заказа.',
        body: `<p>На вопрос «сколько стоит сайт?» нельзя ответить точно, пока неизвестно, что он должен делать. Сайт компании на пять страниц и каталог с приёмом заказов внешне могут быть похожи, но работа за ними стоит разная.</p>
<h2>Этапы разработки</h2><ol><li><strong>Цель.</strong> Что должен сделать посетитель: позвонить, написать или заказать?</li><li><strong>Структура.</strong> Какие страницы нужны и что будет на каждой.</li><li><strong>Дизайн.</strong> Сначала для телефона, затем для больших экранов.</li><li><strong>Программирование.</strong> Страницы, панель управления, формы.</li><li><strong>Проверка и запуск.</strong> Скорость, мобильная версия, домен, HTTPS, поисковые системы.</li></ol>
<h2>Что влияет на цену</h2><ul><li>Количество разных типов страниц. Пятьдесят карточек товара по одному шаблону могут стоить меньше, чем пять уникальных страниц.</li><li>Индивидуальный дизайн или готовый шаблон.</li><li>Число языков и то, кто пишет тексты.</li><li>Интеграция с оплатой, складом или CRM.</li><li>Поддержка после запуска.</li></ul>
<h2>Почему сроки растягиваются</h2><p>Частая причина задержек не код, а содержание: тексты, изображения и согласования. Если подготовить их заранее, работа пойдёт заметно быстрее.</p>
<h2>Что спросить до заказа</h2><ul><li>Кому будут принадлежать код и домен?</li><li>Смогу ли я сам менять тексты?</li><li>Будут ли у каждой страницы свои заголовок и описание?</li><li>Кто исправляет ошибки после запуска?</li></ul>
<p>Письменные ответы помогают честно сравнить предложения. О нашем подходе можно прочитать на странице <a href="/ru/services/razrabotka-saytov">«Разработка сайтов»</a>.</p>`,
      },
      tr: {
        title: 'Web sitesi nasıl yapılır, fiyatı neye bağlıdır?',
        excerpt: 'Web sitesi yapımının aşamaları, süreyi ve fiyatı etkileyen etkenler ve sipariş öncesi sorulacak sorular.',
        body: `<p>Sitenin ne yapacağı bilinmeden “web sitesi ne kadar?” sorusuna kesin yanıt verilemez. Beş sayfalık bir tanıtım sitesi ile sipariş alan bir katalog dışarıdan benzeyebilir, ama arkalarındaki iş farklıdır.</p>
<h2>Aşamalar</h2><ol><li><strong>Amaç.</strong> Ziyaretçi ne yapmalı: aramak mı, yazmak mı, sipariş vermek mi?</li><li><strong>Yapı.</strong> Hangi sayfalar gerekli ve her birinde ne yazacak.</li><li><strong>Tasarım.</strong> Önce telefon, sonra büyük ekranlar için.</li><li><strong>Geliştirme.</strong> Sayfalar, yönetim paneli, formlar.</li><li><strong>Kontrol ve yayın.</strong> Hız, mobil görünüm, alan adı, HTTPS ve arama motorları.</li></ol>
<h2>Fiyatı ne etkiler</h2><ul><li>Farklı sayfa türlerinin sayısı. Tek şablonla kurulan 50 ürün sayfası, 5 özgün sayfadan ucuz olabilir.</li><li>Özel tasarım ya da hazır şablon.</li><li>Dil sayısı ve metinleri kimin yazacağı.</li><li>Ödeme, stok veya CRM entegrasyonu.</li><li>Yayından sonraki destek.</li></ul>
<h2>Süre neden uzar</h2><p>Gecikmenin sık görülen nedeni kod değil, içeriktir: metinler, görseller ve onaylar. Bunları önceden hazırlamak işi belirgin biçimde hızlandırır.</p>
<h2>Siparişten önce sorun</h2><ul><li>Kod ve alan adı kime ait olacak?</li><li>Metinleri kendim değiştirebilecek miyim?</li><li>Her sayfanın kendi başlığı ve açıklaması olacak mı?</li><li>Yayından sonra hataları kim düzeltecek?</li></ul>
<p>Yazılı yanıtlar teklifleri karşılaştırmayı kolaylaştırır. Yaklaşımımızı <a href="/tr/hizmetler/web-sitesi-gelistirme">web sitesi geliştirme</a> sayfasında okuyabilirsiniz.</p>`,
      },
    },
  },
];
