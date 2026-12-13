# Roller ve izinler — `src/lib/api/roles.ts` (hazır, bağlı)

| Uç nokta | İstek | Cevap |
|---|---|---|
| `GET /roles` | — | `{ data: [role] }` |
| `GET /roles/:key` | — | `{ data: role }` |
| `POST /roles` | `{ role: { name, description, assignable, permissions } }` | `{ data: role }` |
| `PATCH /roles/:key` | aynı | `{ data: role }` |
| `GET /permissions` | — | `{ data: [{ key, label, category }] }` |

**`role`**: `{ key, name, description, assignable, system, home_path, permissions: string[] }`.
Yetki: `diger.rol`. `admin` rolünün `diger.rol` izni kaldırılamaz (kilitli). İzin anahtarlarının tam listesi ve rol
varsayılanları: `src/app/admin/rol-yonetimi/data.ts`.
