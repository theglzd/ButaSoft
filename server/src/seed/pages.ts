import type { Lang, PageKey } from '@butasoft/shared';

const privacy: Record<Lang, string> = {
  az: `<p>Bu səhifə saytın hansı məlumatı topladığını və ondan necə istifadə etdiyini izah edir.</p><h2>Topladığımız məlumat</h2><p>Əlaqə formasını göndərdikdə ad, e-poçt, layihə təsviri və istəyə bağlı olaraq şirkət, xidmət və büdcə məlumatını saxlayırıq. Razılıq verdiyiniz vaxt da qeyd olunur.</p><p>Saytın təhlükəsizliyi və statistikası üçün hər ziyarətin IP ünvanı, vaxtı, açılan səhifə, təxmini ölkə, cihaz və brauzer növü, həmçinin hansı saytdan gəldiyiniz qeyd olunur. Bu qeydləri yalnız saytın baş administratoru görür və onlar 14 gündən sonra silinir. Sonra yalnız IP ünvanı olmayan ümumi saylar qalır. Ölkə öz serverimizdə müəyyən edilir, IP ünvanınız bunun üçün başqa şirkətə göndərilmir.</p><h2>Məqsəd</h2><p>Əlaqə formasındakı məlumat yalnız müraciətinizə cavab vermək üçün, ziyarət qeydləri isə yalnız təhlükəsizlik və statistika üçün istifadə olunur. Heç biri reklam siyahılarına əlavə edilmir və satılmır.</p><h2>Kukilər</h2><p>Sayt yalnız dil seçiminizi yadda saxlamaq üçün bir kuki və rəng rejimi üçün brauzer yaddaşından istifadə edir. Analitika və reklam kukiləri yoxdur.</p><h2>Hüquqlarınız</h2><p>Məlumatınızın surətini, düzəldilməsini və ya silinməsini istəyə bilərsiniz. Bunun üçün əlaqə formasından yazın.</p>`,
  en: `<p>This page explains what information the site collects and how it is used.</p><h2>What we collect</h2><p>When you send the contact form we store your name, email and project description and, if you provide them, your company, service and budget. The time you gave consent is recorded too.</p><p>For security and statistics we record the IP address, time, page opened, approximate country, device and browser type of each visit, and the site you came from. Only the site’s main administrator can see these records, and they are deleted after 14 days. After that only totals without IP addresses remain. The country is worked out on our own server; your IP address is not sent to another company for this.</p><h2>Purpose</h2><p>Contact form information is used only to answer your enquiry, and visit records only for security and statistics. Neither is added to marketing lists and it is not sold.</p><h2>Cookies</h2><p>The site uses one cookie to remember your language and browser storage to remember the colour theme. There are no analytics or advertising cookies.</p><h2>Your rights</h2><p>You can ask for a copy of your information, or for it to be corrected or deleted. Write to us through the contact form.</p>`,
  ru: `<p>На этой странице описано, какие данные собирает сайт и как они используются.</p><h2>Что мы собираем</h2><p>При отправке формы мы сохраняем имя, эл. почту и описание проекта, а также компанию, услугу и бюджет, если вы их указали. Записывается и время, когда вы дали согласие.</p><p>Для безопасности и статистики мы записываем IP-адрес, время, открытую страницу, примерную страну, тип устройства и браузера, а также сайт, с которого вы пришли. Эти записи видит только главный администратор сайта, и через 14 дней они удаляются. После этого остаются только общие числа без IP-адресов. Страна определяется на нашем сервере, для этого ваш IP-адрес не передаётся другим компаниям.</p><h2>Цель</h2><p>Данные формы используются только для ответа на ваше обращение, а записи о посещениях только для безопасности и статистики. Они не попадают в рекламные рассылки и не продаются.</p><h2>Файлы cookie</h2><p>Сайт использует один файл cookie, чтобы запомнить язык, и хранилище браузера, чтобы запомнить цветовую тему. Аналитических и рекламных файлов cookie нет.</p><h2>Ваши права</h2><p>Вы можете запросить копию своих данных, их исправление или удаление. Напишите нам через форму связи.</p>`,
  tr: `<p>Bu sayfa, sitenin hangi bilgileri topladığını ve nasıl kullandığını açıklar.</p><h2>Topladığımız bilgiler</h2><p>İletişim formunu gönderdiğinizde adınızı, e-postanızı ve proje açıklamanızı, belirtirseniz şirket, hizmet ve bütçe bilgilerinizi saklarız. Onay verdiğiniz zaman da kaydedilir.</p><p>Güvenlik ve istatistik için her ziyaretin IP adresini, zamanını, açılan sayfayı, yaklaşık ülkeyi, cihaz ve tarayıcı türünü ve hangi siteden geldiğinizi kaydederiz. Bu kayıtları yalnızca sitenin baş yöneticisi görür ve 14 gün sonra silinirler. Sonrasında yalnızca IP adresi içermeyen toplamlar kalır. Ülke kendi sunucumuzda belirlenir, IP adresiniz bunun için başka bir şirkete gönderilmez.</p><h2>Amaç</h2><p>İletişim formundaki bilgiler yalnızca başvurunuza yanıt vermek için, ziyaret kayıtları ise yalnızca güvenlik ve istatistik için kullanılır. Hiçbiri reklam listelerine eklenmez ve satılmaz.</p><h2>Çerezler</h2><p>Site, dil seçiminizi hatırlamak için tek bir çerez, renk teması için de tarayıcı deposu kullanır. Analitik ya da reklam çerezi yoktur.</p><h2>Haklarınız</h2><p>Bilgilerinizin bir kopyasını, düzeltilmesini veya silinmesini isteyebilirsiniz. Bunun için iletişim formundan yazın.</p>`,
};

export const pages: Record<PageKey, Record<Lang, [title: string, description: string]>> = {
  home: {
    az: ['ButaSoft: veb sayt, mobil tətbiq və proqram təminatı hazırlanması', 'ButaSoft Azərbaycanda veb sayt, mobil tətbiq və korporativ proqram təminatı hazırlayır. Layihənizi yazın, müraciətinizi mühəndis oxusun.'],
    en: ['ButaSoft: web, mobile and custom software development', 'ButaSoft is a software company in Azerbaijan building websites, mobile apps and enterprise systems. Describe your project and an engineer will read it.'],
    ru: ['ButaSoft: разработка сайтов, приложений и ПО на заказ', 'ButaSoft разрабатывает в Азербайджане сайты, мобильные приложения и корпоративные системы. Опишите проект, и ваше обращение прочитает инженер.'],
    tr: ['ButaSoft: web sitesi, mobil uygulama ve özel yazılım geliştirme', 'ButaSoft, Azerbaycan’da web sitesi, mobil uygulama ve kurumsal yazılım geliştirir. Projenizi anlatın, mesajınızı bir mühendis okusun.'],
  },
  services: {
    az: ['Proqram təminatı və sayt xidmətləri', 'Fərdi proqram təminatı, veb və mobil tətbiqlər, SaaS, dizayn, inteqrasiya, bulud və texniki konsaltinq.'],
    en: ['Software development services', 'Custom software, web and mobile applications, SaaS, design, integration, cloud and technical consulting.'],
    ru: ['Услуги по разработке ПО и сайтов', 'Разработка на заказ, веб- и мобильные приложения, SaaS, дизайн, интеграции, облако и технический консалтинг.'],
    tr: ['Yazılım ve web geliştirme hizmetleri', 'Özel yazılım, web ve mobil uygulamalar, SaaS, tasarım, entegrasyon, bulut ve teknik danışmanlık.'],
  },
  projects: {
    az: ['Layihələr', 'Problemi necə təhlil etdiyimizi və həlli necə qurduğumuzu göstərən işlər.'],
    en: ['Projects', 'Work that shows how we analyse a problem and construct the solution.'],
    ru: ['Проекты', 'Работы, которые показывают, как мы анализируем задачу и строим решение.'],
    tr: ['Projeler', 'Bir sorunu nasıl çözümlediğimizi ve çözümü nasıl kurduğumuzu gösteren işler.'],
  },
  about: {
    az: ['Haqqımızda', 'ButaSoft-un yanaşması, dəyərləri və mühəndislik mədəniyyəti.'],
    en: ['About', 'ButaSoft’s approach, values and engineering culture.'],
    ru: ['О компании', 'Подход, ценности и инженерная культура ButaSoft.'],
    tr: ['Hakkımızda', 'ButaSoft’un yaklaşımı, değerleri ve mühendislik kültürü.'],
  },
  insights: {
    az: ['Məqalələr', 'Proqram təminatı, məhsul və dizayn haqqında praktik yazılar.'],
    en: ['Insights', 'Practical writing on software, product and design.'],
    ru: ['Статьи', 'Практические материалы о разработке, продукте и дизайне.'],
    tr: ['Yazılar', 'Yazılım, ürün ve tasarım üzerine pratik yazılar.'],
  },
  contact: {
    az: ['Əlaqə', 'Layihənizi təsvir edin. Müraciətinizi mühəndis oxuyacaq.'],
    en: ['Contact', 'Describe your project. An engineer will read it.'],
    ru: ['Контакты', 'Опишите свой проект. Ваше обращение прочитает инженер.'],
    tr: ['İletişim', 'Projenizi anlatın. Mesajınızı bir mühendis okuyacak.'],
  },
  privacy: {
    az: ['Məxfilik siyasəti', 'Saytın hansı məlumatı topladığı və ondan necə istifadə etdiyi.'],
    en: ['Privacy policy', 'What information the site collects and how it is used.'],
    ru: ['Политика конфиденциальности', 'Какие данные собирает сайт и как они используются.'],
    tr: ['Gizlilik politikası', 'Sitenin hangi bilgileri topladığı ve nasıl kullandığı.'],
  },
};
export const privacyBody = privacy;

export const navigation: { page: PageKey; location: 'header' | 'footer'; label: Record<Lang, string> }[] = [
  { page: 'services', location: 'header', label: { az: 'Xidmətlər', en: 'Services', ru: 'Услуги', tr: 'Hizmetler' } },
  { page: 'projects', location: 'header', label: { az: 'Layihələr', en: 'Projects', ru: 'Проекты', tr: 'Projeler' } },
  { page: 'about', location: 'header', label: { az: 'Haqqımızda', en: 'About', ru: 'О компании', tr: 'Hakkımızda' } },
  { page: 'insights', location: 'header', label: { az: 'Məqalələr', en: 'Insights', ru: 'Статьи', tr: 'Yazılar' } },
  { page: 'services', location: 'footer', label: { az: 'Xidmətlər', en: 'Services', ru: 'Услуги', tr: 'Hizmetler' } },
  { page: 'projects', location: 'footer', label: { az: 'Layihələr', en: 'Projects', ru: 'Проекты', tr: 'Projeler' } },
  { page: 'about', location: 'footer', label: { az: 'Haqqımızda', en: 'About', ru: 'О компании', tr: 'Hakkımızda' } },
  { page: 'insights', location: 'footer', label: { az: 'Məqalələr', en: 'Insights', ru: 'Статьи', tr: 'Yazılar' } },
  { page: 'contact', location: 'footer', label: { az: 'Əlaqə', en: 'Contact', ru: 'Контакты', tr: 'İletişim' } },
  { page: 'privacy', location: 'footer', label: { az: 'Məxfilik', en: 'Privacy', ru: 'Конфиденциальность', tr: 'Gizlilik' } },
];
