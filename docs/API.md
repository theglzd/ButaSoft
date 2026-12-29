# API

Baza ünvanı: `/api/v1`. Uğurlu cavab `{ "success": true, "data": …, "meta": … }`, xəta isə `{ "success": false, "error": { "code", "message", "fields" } }` formasındadır. `meta` yalnız səhifələnən siyahılarda olur.

## Açıq ünvanlar

Hamısı `GET` sorğusudur və `?lang=az|en|ru|tr` qəbul edir. Yalnız dərc olunmuş və həmin dilə tam tərcümə edilmiş məzmun qaytarılır.

| Ünvan | Məqsəd |
| --- | --- |
| `/public/bootstrap` | Menyu, sayt məlumatları və dəyişdirilmiş mətnlər |
| `/public/services`, `/public/services/:slug` | Xidmətlər |
| `/public/projects`, `/public/projects/:slug` | Layihələr |
| `/public/project-categories` | Layihə kateqoriyaları |
| `/public/posts`, `/public/posts/:slug` | Məqalələr |
| `/public/post-categories` | Məqalə kateqoriyaları |
| `/public/testimonials`, `/public/team` | Rəylər və komanda |
| `/public/pages/:key` | Səhifənin SEO məlumatı və mətni |

Digər açıq ünvanlar:

| Ünvan | Məqsəd |
| --- | --- |
| `POST /public/contact` | Əlaqə formu. Saatda 6 sorğu |
| `POST /public/visits` | İstəyə bağlı `path` və `referrer`. Ziyarəti qeyd edir, saytda olanların və son 1, 7, 30, 365 günün sayını qaytarır. Ziyarətçi gündə bir dəfə sayılır |
| `GET /health` | Server və bazanın vəziyyəti |

## Giriş

| Ünvan | Məqsəd |
| --- | --- |
| `POST /auth/login` | `email`, `password`. Giriş tokeni cavabda, yeniləmə tokeni `httpOnly` cookie-də qaytarılır |
| `POST /auth/refresh` | Yeni giriş tokeni. Hər yeniləmə tokeni bir dəfə işləyir |
| `POST /auth/logout` | Sessiyanı bağlayır |
| `POST /auth/password` | Parolu dəyişir və digər cihazlardan çıxarır |

Giriş tokeni 15 dəqiqə etibarlıdır və `Authorization: Bearer …` başlığında göndərilir. 15 dəqiqədə 10 uğursuz cəhddən sonra giriş müvəqqəti bağlanır.

## Admin ünvanları

Hamısı `/admin` altındadır, giriş və müvafiq icazə tələb edir.

`projects`, `services`, `posts`, `project-categories`, `post-categories`, `testimonials`, `team` və `navigation` üçün eyni qayda işləyir:

| Sorğu | İcazə |
| --- | --- |
| `GET /admin/{bölmə}` və `GET /admin/{bölmə}/:id` | `{bölmə}:read` |
| `POST /admin/{bölmə}`, `PATCH /admin/{bölmə}/:id` | `{bölmə}:write` |
| `DELETE /admin/{bölmə}/:id` | `{bölmə}:delete` |

Hər iki kateqoriya bölməsinin icazəsi `categories` adlanır. Dərc etmək və dərc olunmuş məzmunu dəyişmək üçün əlavə olaraq `content:publish` lazımdır.

`GET /admin/visits?days=7|30|84` ziyarət statistikasını bütün panel istifadəçilərinə, `GET /admin/visits/log` isə IP ünvanlı jurnalı yalnız Super Admin-ə qaytarır. Jurnaldakı qeydlər 14 gündən sonra silinir.

Digər bölmələr: `dashboard`, `media`, `messages`, `settings`, `pages`, `translations`, `users`, `roles`.

## Rollar

| Rol | İmkanlar |
| --- | --- |
| Super Admin | Hər şey. Məhdudlaşdırıla bilməz |
| Admin | Məzmun, müraciətlər, sayt məlumatları və istifadəçilər. Rolların icazələrini yalnız görür |
| Editor | Qaralama hazırlayır, dərc edə və silə bilmir |

Admin və Editor rollarının icazələrini Super Admin **Rollar** bölməsində dəyişir. Cədvəl ilkin vəziyyəti göstərir.
