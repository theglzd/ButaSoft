# Serverə yerləşdirmə

Tətbiq bir Node.js prosesidir: saytı, API-ni və admin panelini birlikdə verir. Aşağıdakı nümunə Ubuntu serveri, Nginx və systemd üçündür. Nümunədəki `butasoft.example` ünvanını öz domeninizlə əvəz edin.

> Bu addımlar kodla uyğunlaşdırılıb, amma real serverdə hələ sınanmayıb.

## 1. Tələblər

- Node.js 22 və ya yenisi
- MongoDB 6 və ya yenisi, istifadəçi adı və parolla qorunan
- Nginx və TLS sertifikatı

## 2. Kod və asılılıqlar

```bash
git clone https://github.com/theglzd/ButaSoft.git /srv/butasoft
```

```bash
cd /srv/butasoft && npm ci && npm run build
```

`seed` və `admin:create` əmrləri inkişaf asılılıqlarından istifadə edir, ona görə `npm ci` əmrini `--omit=dev` olmadan işlədin.

## 3. Mühit dəyişənləri

`.env.example` faylını `.env` kimi köçürüb doldurun və oxunmasını məhdudlaşdırın (`chmod 600 .env`).

| Dəyişən | Məcburi | İzah |
| --- | --- | --- |
| `NODE_ENV` | bəli | `production` |
| `PORT` | xeyr | Standart: 4000 |
| `MONGODB_URI` | bəli | Bazanın ünvanı |
| `SITE_URL` | bəli | `https://` ilə tam domen, sonda `/` olmadan. Canonical, sitemap və hreflang bundan qurulur |
| `JWT_ACCESS_SECRET` | bəli | Ən azı 32 simvol. Hər mühit üçün ayrıca yaradın |
| `TRUST_PROXY` | Nginx arxasında bəli | Bir Nginx üçün `1`. Səhv dəyər sorğu limitlərini pozur |
| `UPLOAD_DIR` | xeyr | Yüklənən fayllar. Mütləq yol yazmaq daha etibarlıdır |
| `SMTP_URL`, `MAIL_FROM` | xeyr | Yeni müraciətlər haqqında e-poçt bildirişi |

Dəyişən səhv olsa, server işə düşmür və hansının səhv olduğunu yazır.

## 4. İlk işə salma

```bash
npm run seed
```

```bash
npm run admin:create
```

## 5. systemd

`/etc/systemd/system/butasoft.service`:

```ini
[Unit]
Description=ButaSoft
After=network.target

[Service]
User=butasoft
WorkingDirectory=/srv/butasoft
Environment=NODE_ENV=production
ExecStart=/usr/bin/node server/dist/server.js
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

`butasoft` istifadəçisinin yükləmə qovluğuna yazma icazəsi olmalıdır.

## 6. Nginx

```nginx
server {
  listen 443 ssl http2;
  server_name butasoft.example;
  # ssl_certificate və ssl_certificate_key

  client_max_body_size 45m;   # MAX_VIDEO_MB dəyərindən böyük olmalıdır

  location / {
    proxy_pass http://127.0.0.1:4000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
server {
  listen 80;
  server_name butasoft.example;
  return 301 https://$host$request_uri;
}
```

Səhifələr yaddaşda saxlanılır və məzmun dəyişəndə təmizlənir. Bir neçə Node prosesi işlətsəniz, digər proseslərdə köhnə səhifə 5 dəqiqəyədək qala bilər.

## 7. Yoxlama

```bash
curl https://butasoft.example/api/v1/health
```

Cavabda `"database":"up"` olmalıdır. Sonra Google Search Console-da `https://butasoft.example/sitemap.xml` ünvanını əlavə edin.

## Yeniləmə

```bash
git pull && npm ci && npm run build && sudo systemctl restart butasoft
```

## Ehtiyat nüsxə

İki şey saxlanılmalıdır: baza və yüklənən fayllar.

```bash
mongodump --uri="mongodb://BAZANIN_UNVANI/butasoft" --archive=butasoft-$(date +%F).gz --gzip
```

```bash
tar czf uploads-$(date +%F).tgz server/uploads
```

`UPLOAD_DIR` dəyərini dəyişmisinizsə, ikinci əmrdə həmin qovluğu yazın. Nüsxəni başqa serverdə saxlayın və bərpanı vaxtaşırı sınayın.
