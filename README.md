# ButaSoft

ButaSoft şirkətinin saytı və idarə paneli. Sayt dörd dildədir (Azərbaycan, ingilis, rus, türk), bütün məzmun `/admin` panelindən dəyişdirilir və MongoDB-də saxlanılır.

**Texnologiyalar:** React, Vite, TypeScript, Express, MongoDB. Next.js istifadə olunmur: səhifələri Express özü serverdə hazırlayır ki, axtarış sistemləri tam mətni görsün.

## Lokal quraşdırma

Lazımdır: Node.js 22 və ya yenisi, işləyən MongoDB 6 və ya yenisi.

```bash
npm install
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
