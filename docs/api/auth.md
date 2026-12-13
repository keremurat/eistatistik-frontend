# Kimlik doğrulama — `src/lib/api/auth.ts` (hazır, bağlı)

| Uç nokta | İstek | Cevap |
|---|---|---|
| `GET /auth/csrf` | — | `{ data: { csrf_token } }` |
| `POST /auth/register` | `{ user: { first_name, last_name, email, password, password_confirmation, consents: { membership_terms, kvkk_notice } } }` | `{ data: { user: { id, email }, next_step: "confirmation_required" } }` |
| `PATCH /auth/confirmation` | `{ confirmation_token }` | `{ data: { status: "confirmed" } }` |
| `POST /auth/login` | `{ user: { email, password, remember_me } }` | `{ data: { user, csrf_token } }` |
| `GET /auth/me` | — | `{ data: { user } }` (oturum yoksa 401) |
| `DELETE /auth/logout` | — | 204 |

**`user`**: `{ id, email, role, role_name, home_path, permissions: string[], first_name, last_name }`.
`role` ∈ `musteri | analizor | asistan | editor | admin`. `home_path` rolün anasayfası (`/dashboard`, `/analizor`,
`/asistan`, `/editor`, `/admin`). Ad alanları profil menüsünde görünür; yoksa e-postanın baş kısmı kullanılır.

Şifre sıfırlama ekranları (`/sifre-sifirlama`) için uç noktalar: `POST /auth/password` `{ email }` (bağlantı gönderir),
`PATCH /auth/password` `{ reset_token, password, password_confirmation }`.
