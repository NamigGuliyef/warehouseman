# Warehouseman.az — NestJS Backend Arxitektura Planı

Bu sənəd `backend/` qovluğunda **NestJS + MongoDB (Mongoose)** əsasında qurulacaq backend tətbiqinin tam texniki strukturunu, paketlərini, modullarını, rol sistemini, media optimizasiyasını və API ünvanlarını müəyyən edir.

---

## 1. Texnologiyalar və Yüklənəcək NPM Paketləri

### Əsas paketlər (Tələblər)
| Paket | Təyinatı |
|---|---|
| `mongoose`, `@nestjs/mongoose` | MongoDB bağlantısı və Schema/Model idarəsi |
| `@nestjs/jwt` | JWT token yaratma və yoxlama |
| `bcrypt`, `@types/bcrypt` | Şifrələrin təhlükəsiz hash-lənməsi |
| `class-validator`, `class-transformer` | DTO giriş məlumatlarının avtomatik yoxlanması və çevrilməsi |
| `@nestjs/config`, `joi` | `.env` dəyişənlərinin oxunması və start zamanı Joi ilə yoxlanması |
| `helmet` | HTTP təhlükəsizlik başlıqları (XSS, clickjacking və s.) |
| `@nestjs/throttler` | Rate limiting (brute-force və spam qoruması) |
| `sharp` | Yüklənən şəkillərin ölçüsünün azaldılması və WebP formatına çevrilməsi |

### Əlavə zəruri paketlər (Tövsiyə)
| Paket | Təyinatı |
|---|---|
| `@nestjs/swagger` | DTO-ların Swagger dokumentasiyası (`/api/docs`) |
| `@nestjs/passport`, `passport`, `passport-jwt`, `@types/passport-jwt` | JWT Auth Guard strategiyası |
| `multer`, `@types/multer` | Şəkil, MP4 video və PDF/DOCX CV fayllarının yüklənməsi |
| `@nestjs/serve-static` | `uploads/` qovluğundakı faylların birbaşa URL ilə yayımı |
| `@nestjs/schedule` | Avtomatik vakansiya yeniləmə və müddəti bitmiş elanların deaktiv edilməsi (Cron) |
| `@google/genai` | Ana səhifədəki AI Assistent üçün Gemini API inteqrasiyası |

```bash
npm i @nestjs/mongoose mongoose @nestjs/jwt @nestjs/passport passport passport-jwt \
  bcrypt class-validator class-transformer @nestjs/config joi helmet @nestjs/throttler \
  sharp @nestjs/swagger @nestjs/serve-static @nestjs/schedule multer @google/genai

npm i -D @types/bcrypt @types/passport-jwt @types/multer
```

---

## 1.1. Mühit Dəyişənləri (`.env`) və Joi Yoxlaması

- `MONGODB_URI` — MongoDB Atlas bağlantısı (`anbarvar_az` bazası)
- `JWT_SECRET_KEY` — JWT imzalama açarı
- `JWT_EXPIRES_IN` — Token ömrü (`4h`)
- `PORT` — Backend portu (`8095`)
- `GEMINI_API_KEY` — Ana səhifədəki AI Anbar Köməkçisi üçün Gemini API açarı

> Qeyd: Real açarlar `backend/.env` faylına yerləşdirilib və `backend/.gitignore` ilə git-dən qorunub. Şablon kimi `backend/.env.example` saxlanılıb.

---

## 2. Qovluq və Fayl Strukturu

Bütün modullar eyni vahid standartla qurulur (`schema/` və `dto/` alt qovluqları ilə):

```text
backend/
├── .env.example
├── package.json
├── tsconfig.json
├── uploads/                         # Optimallaşdırılmış şəkillər, videolar və CV-lər
│   ├── avatars/
│   ├── logos/
│   ├── courses/
│   ├── blogs/
│   ├── videos/
│   └── cvs/
└── src/
    ├── main.ts                      # Helmet, CORS, Global ValidationPipe, Swagger (/api/docs)
    ├── app.module.ts                # ConfigModule (Joi), MongooseModule, ThrottlerModule, Modullar
    ├── config/
    │   └── env.validation.ts        # Joi .env yoxlama sxemi
    ├── common/
    │   ├── decorators/
    │   │   ├── public.decorator.ts      # @Public() — token tələb etməyən route-lar
    │   │   ├── roles.decorator.ts       # @Roles(Role.ADMIN)
    │   │   └── current-user.decorator.ts # @CurrentUser()
    │   ├── enums/
    │   │   └── role.enum.ts             # USER, ADMIN
    │   ├── guards/
    │   │   ├── jwt-auth.guard.ts        # Global JWT yoxlaması
    │   │   └── roles.guard.ts           # Rol yoxlaması (RBAC)
    │   ├── dto/
    │   │   ├── pagination-query.dto.ts  # ?page=1&limit=20&search=...
    │   │   └── toggle-status.dto.ts     # { isActive: boolean }
    │   └── filters/
    │       └── http-exception.filter.ts # Vahid xəta cavabı formatı
    └── modules/
        ├── auth/
        │   ├── auth.module.ts
        │   ├── auth.controller.ts
        │   ├── auth.service.ts
        │   ├── strategies/jwt.strategy.ts
        │   └── dto/
        │       ├── login.dto.ts
        │       └── register.dto.ts
        │
        ├── users/
        │   ├── users.module.ts
        │   ├── users.controller.ts
        │   ├── users.service.ts
        │   ├── schema/user.schema.ts
        │   └── dto/
        │       ├── create-user.dto.ts
        │       └── update-user.dto.ts
        │
        ├── vacancies/
        │   ├── vacancies.module.ts
        │   ├── vacancies.controller.ts
        │   ├── vacancies.service.ts
        │   ├── schema/
        │   │   ├── vacancy.schema.ts              # Daxili + scrape vakansiyalar
        │   │   └── vacancy-application.schema.ts  # Daxili elan müraciətləri
        │   └── dto/
        │       ├── create-vacancy.dto.ts
        │       ├── update-vacancy.dto.ts
        │       └── apply-vacancy.dto.ts
        │
        ├── cvs/
        │   ├── cvs.module.ts
        │   ├── cvs.controller.ts
        │   ├── cvs.service.ts
        │   ├── schema/cv.schema.ts
        │   └── dto/
        │       ├── create-cv.dto.ts
        │       └── update-cv.dto.ts
        │
        ├── courses/
        │   ├── courses.module.ts
        │   ├── courses.controller.ts
        │   ├── courses.service.ts
        │   ├── schema/
        │   │   ├── course.schema.ts
        │   │   └── course-application.schema.ts
        │   └── dto/
        │       ├── create-course.dto.ts
        │       ├── update-course.dto.ts
        │       └── apply-course.dto.ts
        │
        ├── blogs/
        │   ├── blogs.module.ts
        │   ├── blogs.controller.ts
        │   ├── blogs.service.ts
        │   ├── schema/blog.schema.ts
        │   └── dto/
        │       ├── create-blog.dto.ts
        │       └── update-blog.dto.ts
        │
        ├── quizzes/
        │   ├── quizzes.module.ts
        │   ├── quizzes.controller.ts
        │   ├── quizzes.service.ts
        │   ├── schema/
        │   │   ├── quiz.schema.ts           # Test + suallar (hər sualın xpPoints-i var)
        │   │   └── quiz-attempt.schema.ts   # İstifadəçi test nəticələri + XP
        │   └── dto/
        │       ├── create-quiz.dto.ts
        │       ├── update-quiz.dto.ts
        │       └── submit-attempt.dto.ts
        │
        ├── xp-config/
        │   ├── xp-config.module.ts
        │   ├── xp-config.controller.ts
        │   ├── xp-config.service.ts
        │   ├── schema/xp-config.schema.ts   # Səviyyələr & Nailiyyətlər
        │   └── dto/update-xp-config.dto.ts
        │
        ├── payments/
        │   ├── payments.module.ts
        │   ├── payments.controller.ts
        │   ├── payments.service.ts
        │   ├── schema/payment.schema.ts
        │   └── dto/create-payment.dto.ts
        │
        ├── settings/
        │   ├── settings.module.ts
        │   ├── settings.controller.ts
        │   ├── settings.service.ts
        │   ├── schema/site-settings.schema.ts # Ana səhifə bölmələri, Navbar, Əlaqə, Haqqımızda
        │   └── dto/update-settings.dto.ts
        │
        ├── uploads/
        │   ├── uploads.module.ts
        │   ├── uploads.controller.ts
        │   └── uploads.service.ts           # Sharp şəkil optimizasiyası + video/CV fayl yaddaşı
        │
        └── ai-assistant/
            ├── ai-assistant.module.ts
            ├── ai-assistant.controller.ts   # @Public() POST /ai-assistant/chat (Throttler qorumalı)
            ├── ai-assistant.service.ts      # Gemini API + "Anbar Meneceri" sistem təlimatı
            └── dto/
                └── chat-message.dto.ts      # Swagger DTO: message + optional history
```

---

## 3. Kod Yazılış Prinsipləri

1. **DTO + Swagger:** Bütün DTO-larda `@ApiProperty()` / `@ApiPropertyOptional()` dekoratorları və `class-validator` qaydaları (`@IsString()`, `@IsEmail()`, `@IsOptional()` və s.) olacaq. `Update*Dto` faylları `@nestjs/swagger`-in `PartialType(Create*Dto)` funksiyası ilə qısa və təkrarolunmaz yazılacaq.
2. **Sadə və Təmiz Service Məntiqi:**
   - Lazımsız və dərin dublikat yoxlamalar yazılmayacaq — giriş validasiyasını qlobal `ValidationPipe({ whitelist: true, transform: true })` həll edəcək.
   - Service-də yalnız vacib yoxlamalar saxlanacaq: məsələn `findById` tapılmadıqda `NotFoundException`, eyni e-poçtla qeydiyyatda `ConflictException`, şifrə uyğunsuzluğunda `UnauthorizedException`.
3. **Soft Toggle (Silinmə yoxdur):**
   - Bütün əsas schema-larda `isActive: { type: Boolean, default: true, index: true }` sahəsi olacaq.
   - Heç bir resurs bazadan fiziki silinməyəcək (`DELETE` əvəzinə `PATCH /:id/status` ilə `isActive: true / false`).
   - Saytın ictimai GET sorğuları yalnız `isActive: true` olanları qaytarır; Admin sorğuları hamısını göstərir.
4. **Şəkillər üçün `sharp` Optimizasiyası:**
   - Yüklənən bütün şəkillər yaddaşa düşməzdən əvvəl `sharp` ilə emal olunub `.webp` formatında saxlanacaq:
     - **Avatarlar:** `300×300`, `fit: 'cover'`, `webp({ quality: 80 })`
     - **Şirkət loqoları:** `400×400`, `fit: 'inside'`, `webp({ quality: 85 })`
     - **Kurs / Bloq üzlükləri:** `1200×675`, `fit: 'cover'`, `webp({ quality: 82 })`
   - Video (`.mp4`, max 50MB) və CV faylları (`.pdf`, `.doc`, `.docx`, max 5MB) `multer` diskStorage ilə saxlanacaq.

---

## 4. Rol Sistemi (RBAC) və Yönlənmələr

| Rol | Açıqlama | İcazələr |
|---|---|---|
| **Public (`@Public()`)** | Qeydiyyatsız ziyarətçi | Aktiv vakansiyalar, kurslar, bloqlar, CV bazası (aktiv), test siyahısı, kursa müraciət, daxili vakansiyaya müraciət, giriş/qeydiyyat |
| **`USER`** | Qeydiyyatlı istifadəçi | Öz profilini yeniləmək, öz CV-lərini və elanlarını yaratmaq/görmək, test nəticəsi göndərmək, öz ödəniş tarixçəsini görmək |
| **`ADMIN`** | Platforma administratoru | `/admin-panel/dashboard` statistikası, bütün modullarda yaratma/redaktə/aktiv-deaktiv, CV və elan moderasiyası, XP səviyyələri & nailiyyətlər, sayt CMS ayarları |

**Guard sırası:**
1. `JwtAuthGuard` (Global) — `@Public()` olmayan bütün endpoint-lərdə `Authorization: Bearer <token>` yoxlayır və `req.user` obyektini doldurur.
2. `RolesGuard` (Global) — `@Roles(...)` qeyd edilmiş endpoint-lərdə `req.user.role` uyğunluğunu yoxlayır.

---

## 5. API Ünvanları (Prefix: `/api/v1`)

### Auth (`/api/v1/auth`)
| Method | Endpoint | İcazə | Təsvir |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Yeni istifadəçi qeydiyyatı (`bcrypt` hash + JWT) |
| `POST` | `/auth/login` | Public | Giriş (USER və ya ADMIN — JWT qaytarır) |
| `GET` | `/auth/me` | USER / ADMIN | Cari istifadəçi məlumatı |

### Users (`/api/v1/users`)
| Method | Endpoint | İcazə | Təsvir |
|---|---|---|---|
| `PATCH` | `/users/me` | USER / ADMIN | Öz profilini redaktə et |
| `GET` | `/users` | ADMIN | Bütün istifadəçilərin siyahısı |
| `PATCH` | `/users/:id/status` | ADMIN | İstifadəçini Aktiv / Deaktiv et |

### Vacancies (`/api/v1/vacancies`)
| Method | Endpoint | İcazə | Təsvir |
|---|---|---|---|
| `GET` | `/vacancies` | Public | Aktiv vakansiyalar (daxili + scrape, tarixə görə sıralı) |
| `GET` | `/vacancies/admin` | ADMIN | Bütün daxili elanlar (aktiv + deaktiv + yoxlanışda) |
| `GET` | `/vacancies/:id` | Public | Daxili elanın detalları |
| `POST` | `/vacancies` | USER / ADMIN | Yeni daxili elan yarat (`/elan-yarat`) |
| `PATCH` | `/vacancies/:id` | ADMIN | Elanı redaktə et / moderasiya statusu dəyiş |
| `PATCH` | `/vacancies/:id/status` | ADMIN | Elanı Aktiv / Deaktiv et |
| `POST` | `/vacancies/:id/apply` | Public | Daxili vakansiyaya müraciət göndər |
| `GET` | `/vacancies/:id/applications` | ADMIN | Elana gələn müraciətləri gör |

### CVs (`/api/v1/cvs`)
| Method | Endpoint | İcazə | Təsvir |
|---|---|---|---|
| `GET` | `/cvs` | Public | Aktiv və təsdiqlənmiş CV bazası (`?position=&search=`) |
| `GET` | `/cvs/my` | USER / ADMIN | İstifadəçinin öz yaratdığı CV-lər |
| `GET` | `/cvs/admin` | ADMIN | Bütün CV-lər |
| `POST` | `/cvs` | USER / ADMIN | Yeni CV yarat (`/cv-yarat`) |
| `PATCH` | `/cvs/:id` | ADMIN | CV moderasiya statusunu yenilə |
| `PATCH` | `/cvs/:id/status` | ADMIN | CV-ni Aktiv / Deaktiv et |

### Courses (`/api/v1/courses`)
| Method | Endpoint | İcazə | Təsvir |
|---|---|---|---|
| `GET` | `/courses` | Public | Aktiv kursların siyahısı |
| `GET` | `/courses/admin` | ADMIN | Bütün kurslar |
| `GET` | `/courses/:slug` | Public | Kursun detalları |
| `POST` | `/courses` | ADMIN | Yeni kurs əlavə et |
| `PATCH` | `/courses/:id` | ADMIN | Kursu redaktə et |
| `PATCH` | `/courses/:id/status` | ADMIN | Kursu Aktiv / Deaktiv et |
| `POST` | `/courses/:slug/apply` | Public | Kursa qeydiyyat müraciəti |
| `GET` | `/courses/applications/all` | ADMIN | Bütün kurs müraciətləri |
| `PATCH` | `/courses/applications/:id` | ADMIN | Müraciət statusu (*Yeni / Əlaqə saxlanıldı / Ödənildi*) və Aktiv/Deaktiv |

### Blogs (`/api/v1/blogs`)
| Method | Endpoint | İcazə | Təsvir |
|---|---|---|---|
| `GET` | `/blogs` | Public | Aktiv bloqlar (`?category=&search=`) |
| `GET` | `/blogs/admin` | ADMIN | Bütün bloqlar |
| `GET` | `/blogs/:slug` | Public | Bloq detalı (`views` +1) |
| `POST` | `/blogs` | ADMIN | Yeni bloq yarat |
| `PATCH` | `/blogs/:id` | ADMIN | Bloqu redaktə et |
| `PATCH` | `/blogs/:id/status` | ADMIN | Bloqu Aktiv / Deaktiv et |

### Quizzes & XP (`/api/v1/quizzes`, `/api/v1/xp-config`)
| Method | Endpoint | İcazə | Təsvir |
|---|---|---|---|
| `GET` | `/quizzes` | Public | Aktiv testlər |
| `GET` | `/quizzes/admin` | ADMIN | Bütün testlər |
| `POST` | `/quizzes` | ADMIN | Yeni test + suallar (hər sualın `xpPoints`-i ilə) yarat |
| `PATCH` | `/quizzes/:id` | ADMIN | Testi və sualları redaktə et |
| `PATCH` | `/quizzes/:id/status` | ADMIN | Testi Aktiv / Deaktiv et |
| `POST` | `/quizzes/:id/attempts` | USER / ADMIN | Test cavablarını göndər, xal & XP hesabla |
| `GET` | `/quizzes/attempts/my` | USER / ADMIN | İstifadəçinin öz test nəticələri |
| `GET` | `/quizzes/leaderboard` | Public | Canlı XP reytinqi |
| `GET` | `/xp-config` | Public | Aktiv XP səviyyələri və nailiyyətlər |
| `PATCH` | `/xp-config` | ADMIN | XP səviyyələri və nailiyyətləri yenilə |

### Payments, Settings, Uploads & Dashboard
| Method | Endpoint | İcazə | Təsvir |
|---|---|---|---|
| `GET` | `/payments/my` | USER / ADMIN | İstifadəçinin öz ödəniş tarixçəsi |
| `GET` | `/payments` | ADMIN | Bütün ödənişlər + ümumi dövriyyə |
| `POST` | `/payments` | USER / ADMIN | Yeni ödəniş qeydi (gələcəkdə Kapital Bank callback) |
| `GET` | `/settings` | Public | Sayt CMS ayarları (Ana səhifə, Navbar, Əlaqə, Haqqımızda) |
| `PATCH` | `/settings` | ADMIN | Sayt CMS ayarlarını yenilə |
| `POST` | `/uploads/image` | USER / ADMIN | Şəkil yüklə (`sharp` ilə WebP + resize, `?folder=avatars\|logos\|courses\|blogs`) |
| `POST` | `/uploads/video` | ADMIN | Kurs videosu yüklə (MP4) |
| `POST` | `/uploads/cv-file` | Public | Vakansiya müraciəti üçün PDF/DOCX yüklə |
| `POST` | `/ai-assistant/chat` | Public (Throttled) | Ana səhifədəki AI Anbar Meneceri köməkçisi (Gemini API — yalnız anbar, logistika, WMS, 1C, EOQ/ROP/FIFO/FEFO və anbar hesablamaları) |
| `GET` | `/admin/dashboard` | ADMIN | Dashboard KPI statistikası (ümumi saylar, aktiv/deaktiv nisbəti, gəlir) |

---

## 6. Əlavə Tövsiyələr (Keyfiyyət və Gələcək Hazırlıq)


1. **MongoDB İndeksləri:** `email` (unique), `slug` (unique), `isActive`, `createdAt` sahələrinə indeks qoyulsun ki, axtarış və tarixə görə sıralama sürətli işləsin.
2. **Pagination:** `GET /vacancies`, `GET /cvs`, `GET /blogs` endpoint-ləri standart `{ data, total, page, limit }` formatında cavab versin.
3. **Cron Job (`@nestjs/schedule`):** Gündə 1 dəfə müddəti (`expiresAt`) bitmiş daxili vakansiyaları avtomatik `isActive: false` etsin (silmədən!).
4. **Frontend İnteqrasiyası:** Mövcud `src/services/api.ts` faylındakı `apiClient` (`http://localhost:8095/api/v1`) ilə 100% uyğun olacaq; `Authorization: Bearer <token>` interceptor əlavə edildikdən sonra frontend-dəki `localStorage` servisləri addım-addım real API-yə keçiriləcək.

---

## 7. Mərhələli İcra Planı

1. **Mərhələ 1 (Əsas Skelet):** `backend/` NestJS layihəsinin yaradılması, `.env` + `Joi`, `MongooseModule`, `Helmet`, `Throttler`, `Swagger`, `JwtAuthGuard` + `RolesGuard`, `UploadsModule` (`sharp`).
2. **Mərhələ 2 (Auth & Users):** `auth` və `users` modulları + ilk Admin seed.
3. **Mərhələ 3 (Karyera & Təhsil):** `vacancies` (+ müraciətlər), `cvs`, `courses` (+ müraciətlər).
4. **Mərhələ 4 (Məzmun & XP):** `blogs`, `quizzes` (+ attempts & leaderboard), `xp-config`.
5. **Mərhələ 5 (Ödəniş, CMS & Dashboard):** `payments`, `settings`, `/admin/dashboard` + Frontend bağlantısı.
