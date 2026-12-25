# ButaSoft logo dəsti

![Dəstin icmalı](overview.png)

Bütün fayllar `npm run brand` əmri ilə `client/public/brand` qovluğundakı əsas SVG-lərdən yaradılır. Faylları əl ilə dəyişməyin.

## Hansı faylı harada istifadə etməli

| Məqsəd | Qovluq | Fayl |
| --- | --- | --- |
| Profil şəkli: Instagram, Facebook, LinkedIn, X, YouTube, TikTok, WhatsApp, Telegram | `profile/` | `butasoft-profile-ink-1080.png` |
| Çap və ya böyük ekran üçün profil şəkli | `profile/` | `-2160.png` və ya `.svg` |
| Tünd şəkil və ya video üzərinə logo | `transparent/` | `butasoft-horizontal-color-on-dark.png` |
| Açıq şəkil üzərinə logo | `transparent/` | `butasoft-horizontal-color-on-light.png` |
| Rəngli və ya qarışıq fon üzərinə logo | `transparent/` | `-white.png` və ya `-black.png` |
| Postun küncündə hazır logo | `overlay/` | `butasoft-post-4x5-…`, `square-1x1-…`, `story-9x16-…` |
| Səhifə örtüyü | `cover/` | LinkedIn, Facebook, X və YouTube üçün ayrıca fayl |

`overlay/` faylları şəffafdır və postla eyni nisbətdədir. Onları şəklin üzərinə tam ölçüdə qoymaq kifayətdir, logo öz yerində olacaq.

## Qaydalar

- **Əsas profil şəkli `ink` variantıdır.** Bütün şəbəkələrdə eyni variantı istifadə edin ki, hesablar bir baxışda tanınsın.
- **Boş sahə:** logonun ətrafında ən azı ortadakı rombun eni qədər boşluq saxlayın.
- **Ən kiçik ölçü:** üfüqi logo 90 px, simvol 16 px enində.
- Logonu dartmayın, əyməyin, kölgə və ya kontur əlavə etməyin.
- Rəngli logonu qırmızı fona qoymayın, ucu itir. Orada `profile/…-kermes` və ya `black` variantından istifadə edin.

## Rənglər

| Ad | Kod |
| --- | --- |
| Mürəkkəb | `#0B0C14` |
| Sümük | `#EFE9DD` |
| Qırmız | `#FF4B3E` |
| İndiqo | `#1B2150` |
