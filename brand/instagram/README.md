# Instagram: 6 günlük dəst

Hər gün fərqli formatdadır. Şəkillər 1080 × 1350, reel 1080 × 1920 ölçüsündədir.

| Gün | Format | Fayl |
| --- | --- | --- |
| 1 | Reel, 9 saniyə | `1-reel.mp4`, üz qabığı `1-reel-ortuk.png` |
| 2 | Karusel, 7 şəkil | `2-karusel-1.png` … `2-karusel-7.png` |
| 3 | Zarafat | `3-hansi-fayl.png` |
| 4 | Nümunə konsepsiya | `4-numune-konsepsiya.png` |
| 5 | Tapmaca | `5-tapmaca.png` |
| 6 | Faydalı siyahı | `6-dord-sual.png` |

## Gün 1: reel

Reel səssizdir, musiqini Instagram-da əlavə edin.

```text
Xalça bir ilmədən başlayır. Proqram da.

Əvvəl bir ilmə, sonra bir sıra, sonra naxış. Kənardan yalnız naxış görünür, amma onu saxlayan altdakı qatlardır.

Biz ButaSoft-uq. Veb tətbiqlər, mobil tətbiqlər və biznes üçün fərdi sistemlər hazırlayırıq.

Sizin sistemin ilk ilməsi nə olardı? Şərhdə yazın.

#ButaSoft #proqramlaşdırma #texnologiya #Azərbaycan #dizayn
```

Alternativ mətn: Rəngli ilmələrdən sıra-sıra toxunan buta naxışı qatlara ayrılır və yenidən birləşir.

## Gün 2: karusel

```text
Restoranda siz yalnız zalı görürsünüz. Tətbiqdə də belədir.

Düymə, rəng, menyu üst qatdır. Altında resept, təchizatçılar, anbar və binanın özü var. Biri axsayanda müştəri bunu zalda hiss edir.

Sürüşdürün, beş qatı bir-bir göstəririk.

Sizdə ən çox hansı qat əziyyət verir: zal, resept, təchizatçı, anbar, yoxsa bina?

#ButaSoft #proqramtəminatı #mobiltətbiq #biznes #texnologiya
```

Alternativ mətn: Tətbiqin beş qatı restoranla müqayisə olunur: interfeys zal, məntiq resept, inteqrasiya təchizatçılar, məlumat anbar, infrastruktur binadır.

## Gün 3: zarafat

```text
"Sonuncunu göndərmişdim də."
"Hansı sonuncunu?"

Hesabat altı faylda yaşayırsa, düzgün rəqəmi heç kim bilmir. Problem komandada deyil, hamının eyni yerə baxmamasındadır.

Sizdə rekord hansıdır: _son, _yekun, yoxsa _SON_SON_2? Ən dəhşətli fayl adını şərhdə yazın.

Bu faylı göndərən iş yoldaşınızı işarələyin 🙂

#ButaSoft #ofishəyatı #excel #biznes #avtomatlaşdırma
```

Alternativ mətn: Adları bir-birinə oxşayan altı hesabat faylının siyahısı. Sonuncunun adı hesabat_BUNU_AÇ_v7.xlsx-dir.

## Gün 4: nümunə konsepsiya

Bu, real müştəri işi deyil. "Nümunə konsepsiya" qeydini şəkildə və mətndə saxlayın.

```text
Həkimə yazılmaq üçün neçə dəfə zəng etmisiniz?

Bu konsepsiyada pasiyent boş vaxtı özü seçir. Gələ bilməyəndə "Vaxtı burax" düyməsinə basır və həmin saat başqası üçün açılır.

Bu, nümunə konsepsiyadır, müştəri layihəsi deyil. Fikri göstərmək üçün hazırladıq.

Siz bura nə əlavə edərdiniz?

#ButaSoft #UXdizayn #mobiltətbiq #klinika #konsepsiya
```

Alternativ mətn: Həkim növbəsi tətbiqinin iki ekranı. Birində vaxt seçilir, digərində saat 14:30 üçün növbə təsdiqlənir.

## Gün 5: tapmaca

```text
42 buta. Biri başqa tərəfə baxır.

Tapdınızsa, cavabı belə yazın: neçənci sıra, soldan neçənci. Məsələn: 2-ci sıra, 6-cı.

Neçə saniyə çəkdi? Düzünü yazın 🙂

Cavabı sabah şərhdə paylaşacağıq.

#ButaSoft #tapmaca #buta #diqqət #dizayn
```

**Cavab (ertəsi gün şərhdə yazın):** 5-ci sıra, soldan 3-cü.

Alternativ mətn: Qırmızı fonda yeddi sütun və altı sırada düzülmüş 42 buta. Onlardan biri güzgü əksidir.

## Gün 6: faydalı siyahı

```text
Proqram sifariş edirsinizsə, qiymətdən əvvəl bu dörd sualı verin:

1. Mənbə kodu kimin adına olacaq?
2. İşin gedişini necə görəcəyəm?
3. Hər dəyişiklik necə yoxlanılır?
4. Başqa komanda davam edə bilərmi?

Cavabları müqavilədə yazılı istəyin. Bu sualları bizə də verin.

Yadda saxlayın, lazım olacaq. Sifariş verməyə hazırlaşan tanışınıza göndərin.

#ButaSoft #biznes #sahibkarlıq #proqramtəminatı #startap
```

Alternativ mətn: Proqram sifariş etməzdən əvvəl veriləcək dörd sualın siyahısı.

## Yenidən yaratmaq

Mətn və dizayn `scripts/instagram/posts.html` faylındadır. Skript yalnız macOS-da işləyir və Xcode alətləri tələb edir.

```bash
npm run instagram
```

Reel-i də yenidən çəkmək üçün:

```bash
npm run instagram -- video
```
