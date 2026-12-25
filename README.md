<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/transparent/butasoft-horizontal-color-on-dark.svg">
    <img src="brand/transparent/butasoft-horizontal-color-on-light.svg" alt="ButaSoft" width="320">
  </picture>
</p>

<p align="center">Mürəkkəb proqram təminatı, ilmə-ilmə.</p>

<p align="center"><a href="https://github.com/theglzd/ButaSoft/actions/workflows/checks.yml"><img src="https://github.com/theglzd/ButaSoft/actions/workflows/checks.yml/badge.svg?branch=main" alt="Yoxlamanın vəziyyəti"></a></p>

Bu repo ButaSoft şirkətinin saytını və idarə panelini saxlayır. Sayt dörd dildədir (Azərbaycan, ingilis, rus, türk), məzmunu `/admin` panelindən dəyişdirilir.

![ButaSoft ana səhifəsi: solda başlıq, sağda toxunmuş buta naxışı](docs/images/home.webp)

![Layihələr səhifəsi: yük daşımaları və klinika qəbulu üçün nümunə ekranlar](docs/images/projects.webp)

Şəkillərdəki layihələr nümunə konsepsiyalardır, real müştəri işləri deyil.

## İmkanlar

**Sayt**
- Hər dilin öz ünvanları və SEO məlumatları, sitemap və hreflang
- Səhifələr serverdə hazırlanır, axtarış sistemləri tam mətni görür
- Tünd və işıqlı rejim, telefondan böyük ekrana qədər uyğunlaşma
- Klaviatura ilə idarəetmə və azaldılmış hərəkət rejimi

**İdarə paneli**
- Layihələr, xidmətlər, məqalələr, rəylər, komanda, menyu və səhifə mətnləri
- Qaralama və dərc, media kitabxanası, əlaqə formundan gələn müraciətlər
- Super Admin, Admin və Editor rolları

## Texnologiyalar

| Hissə | İstifadə olunur |
| --- | --- |
| Sayt və panel | React, TypeScript, Vite, React Router, i18next, Motion |
| Server | Node.js, Express, JWT |
| Baza | MongoDB, Mongoose |

## Lokal quraşdırma

Lazımdır: Node.js 22 və ya yenisi, işləyən MongoDB 6 və ya yenisi.

```bash
git clone https://github.com/theglzd/ButaSoft.git
```

```bash
cd ButaSoft && npm install
```

```bash
cp .env.example .env
```

`.env` faylında `JWT_ACCESS_SECRET` dəyərini doldurun. Təsadüfi dəyər yaratmaq üçün:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

İlkin məzmunu yükləyin. Bu əmr yalnız boş bölmələri doldurur, mövcud məlumatın üzərinə yazmır:

```bash
npm run seed
```

İlk Super Admin hesabını yaradın. Ad, e-poçt və parol terminalda soruşulur, kodda standart hesab yoxdur:

```bash
npm run admin:create
```

```bash
npm run dev
```

Sayt `http://localhost:4000`, idarə paneli `http://localhost:4000/admin` ünvanında açılır.

## Əmrlər

| Əmr | Nə edir |
| --- | --- |
| `npm run dev` | Sayt, API və admin paneli bir portda, dəyişiklikləri dərhal göstərir |
| `npm run build` | Buraxılış versiyasını hazırlayır |
| `npm start` | Hazırlanmış versiyanı işə salır |
| `npm test` | API testləri. `butasoft_test` bazasını yaradıb silir |
| `npm run typecheck` | TypeScript yoxlaması |
| `npm run seed` | Boş bölmələrə ilkin məzmun yazır |
| `npm run admin:create` | İlk Super Admin hesabını yaradır |
| `npm run brand` | `brand/` qovluğundakı logo dəstini yenidən yaradır |

GitHub-da hər dəyişiklikdə tip yoxlaması, testlər və build avtomatik işləyir, sonra sayt açılıb dörd dildə yoxlanır. Serverə yerləşdirmə avtomatik deyil.

## Quruluş

| Qovluq | Məzmun |
| --- | --- |
| `client/` | Sayt və admin paneli |
| `server/` | API, giriş sistemi, serverdə səhifə hazırlanması, ilkin məzmun |
| `shared/` | Dillər və ünvanlar: hər iki tərəf eyni siyahını istifadə edir |
| `brand/` | Sosial şəbəkələr üçün logolar və [istifadə qaydaları](brand/README.md) |
| `docs/` | Sənədlər |

## Sənədlər

- [Serverə yerləşdirmə](docs/DEPLOYMENT.md)
- [API təsviri](docs/API.md)
- [Məzmunun idarə olunması](docs/CONTENT.md)
- [Yaradıcı istiqamət](docs/CREATIVE_DIRECTION.md)

## Açılışdan əvvəl

- [ ] Admin panelində **Sayt məlumatları**: e-poçt, telefon, ünvan, hüquqi ad, sosial şəbəkələr
- [ ] Dörd nümunə layihəni real layihələrlə əvəz edin
- [ ] Məxfilik siyasətini hüquqşünasa yoxladın
- [ ] "Layihə bitəndə sizdə nə qalır" bölməsindəki öhdəliklərin (mənbə kodu, sənədlər, testlər) müqavilələrinizə uyğun olduğunu təsdiqləyin

## Lisenziya

© 2026 ButaSoft. Bütün hüquqlar qorunur. Repo hamıya açıqdır, amma kodun, dizaynın və loqoların istifadəsi üçün ButaSoft-un yazılı icazəsi lazımdır. Ətraflı: [LICENSE](LICENSE).
