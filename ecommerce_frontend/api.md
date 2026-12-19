# E-commerce API: frontend handoff

Backend: NestJS 12 + MongoDB (Mongoose), in `C:\Users\SEC\OneDrive\Desktop\backend\ecommerce-api`.
Base URL (dev): `http://localhost:3000` (set by `PORT`, default 3000). Start it with `npm run start:dev`.

> **CORS:** only `http://localhost:5173` (the Vite dev server) is allowed, set in `src/main.ts` with
> `app.enableCors({ origin: 'http://localhost:5173' })`. If the frontend runs on another port or domain, change it there.

---

## Response shape

Success:
```json
{ "success": true, "statusCode": 200, "data": ..., "message": "..." }
```
`message` appears only on create, update and delete.

Error (Nest default):
```json
{ "message": "User not found", "error": "Not Found", "statusCode": 404 }
```
Validation errors (400) send `message` as an **array**:
```json
{ "message": ["email: email must be a valid email", "password: password must be at least 8 characters"], "error": "Bad Request", "statusCode": 400 }
```

| Status | Meaning |
|---|---|
| 400 | invalid body, param or query |
| 401 | not logged in, or bad or expired token (`Please login first`, `Invalid or expired token`, `Invalid refresh token`, `Invalid email or password`) |
| 403 | logged in but not allowed (`You are not allowed to do this`) |
| 404 | not found |
| 409 | duplicate (email already used, product sku already used) |

---

## Auth flow (JWT, access + refresh)

| Token | Lifetime | Sent how | Payload |
|---|---|---|---|
| `accessToken` | **15 min** | header `Authorization: Bearer <accessToken>` | `{ userId, role }` |
| `refreshToken` | **7 days** | in the JSON body, only to `/auth/refresh` and `/auth/logout` | `{ userId, tokenId }` |

1. **Register or login** returns `{ user, accessToken, refreshToken }`. Store both tokens (for example in `localStorage`).
2. Send `accessToken` on every private request.
3. When a private request returns **401**, call `POST /auth/refresh` with the refresh token. Then **replace both** stored tokens
   with the new pair, and retry the request once.
   - Each refresh token works **only once**. Reusing an old one returns 401.
   - If refresh itself returns 401, the user must log in again (clear the tokens).
4. **Logout**: `POST /auth/logout` with the refresh token, then delete both tokens on the frontend.
   The access token keeps working until its 15 min run out, so deleting it on the frontend is what logs the user out in the UI.

Roles: `"user"` (default for everyone who registers) or `"admin"`. Admin can only be set directly in MongoDB.
The role is in `data.user.role` after login. A role change takes effect after the next login or refresh.

---

## Endpoints

🔓 = public, 🔒 = needs `Authorization: Bearer <accessToken>`, 👑 = admin only, 👤 = owner or admin

### Auth: `/auth`

| Method | Path | Access | Body | Success |
|---|---|---|---|---|
| POST | `/auth/register` | 🔓 | `{ name, email, password }` | 201 `data: { user, accessToken, refreshToken }` |
| POST | `/auth/login` | 🔓 | `{ email, password }` | 200 `data: { user, accessToken, refreshToken }` |
| POST | `/auth/refresh` | 🔓 | `{ refreshToken }` | 200 `data: { accessToken, refreshToken }` |
| POST | `/auth/logout` | 🔓 | `{ refreshToken }` | 200 (no `data`) |

- **Register rules:**
  - `name`: required, max 50 characters.
  - `email`: required, valid email; saved lowercase.
  - `password`: 8 to 100 characters.
  - Extra fields (like `role`) are ignored.
- **Login:** wrong email or password both give 401 `Invalid email or password`.

`user` object (password is never returned):
```json
{ "_id": "6b06711b74e390cb4936c673", "name": "Ravi Kumar", "email": "ravi.kumar@example.com", "role": "admin", "createdAt": "...", "updatedAt": "...", "__v": 0 }
```

### Products: `/product`

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/product` | 🔓 | all products, each with a `reviews` array |
| GET | `/product/:id` | 🔓 | one product with `reviews`; 404 if missing, 400 if bad id |
| GET | `/product/category/:category` | 🔓 | a category name, letters and spaces, any case, URL-encoded, e.g. `smartphones`, `home%20decoration` |
| GET | `/product/search?search=apple` | 🔓 | matches title, brand, category, tags (letters, digits and spaces, max 50). **No `reviews`** |
| GET | `/product/select?select=title,price` | 🔓 | returns only those fields (`_id` only if listed). **No `reviews`** |
| POST | `/product` | 🔒👑 | create (body below); 409 if `sku` is already used |
| PUT | `/product/:id` | 🔒👑 | update any subset of the create fields except `sku` |
| DELETE | `/product/:id` | 🔒👑 | also deletes that product's reviews |

Product fields (create body):
```json
{
  "title": "iPhone 15",              // required
  "category": "smartphones",         // required, saved lowercase
  "price": 799,                      // required, > 0
  "description": "...",              // required
  "sku": "APL-IP15-128",             // required, unique
  "images": ["https://..."],         // required, array of URLs
  "tags": ["apple", "phone"],
  "discount": 5,
  "stock": 20,
  "brand": "Apple",
  "dimensions": { "width": "7cm", "height": "14cm", "depth": "0.8cm" },
  "returnPolicy": "...",
  "warrantyInformation": "...",
  "shippingInformation": "..."
}
```
Fields `select` accepts: `_id, category, title, rating, price, discount, description, tags, stock, brand, sku,
dimensions, returnPolicy, images, warrantyInformation, shippingInformation, createdAt, updatedAt`.

### Reviews: `/review`

| Method | Path | Access | Body |
|---|---|---|---|
| GET | `/review` | 🔒👑 | every review, any status |
| GET | `/review/:id` | 🔒👑 | |
| POST | `/review` | 🔒 | `{ productId, rating, comment?, reviewerName, reviewerEmail }`. The writer is saved from the token as `user`; the review starts as `pending` |
| PUT | `/review/:id/status` | 🔒👑 | `{ status: 'approved' \| 'rejected' }` |
| PUT | `/review/:id` | 🔒👤 | `{ rating?, comment? }`. An edit by the owner sets `status` back to `pending` |
| DELETE | `/review/:id` | 🔒👤 | |

- **Fields:**
  - `rating`: an integer from 1 to 5.
  - `productId`: a 24-character Mongo id; 404 if the product doesn't exist.
  - `status`: `pending` (default), `approved` or `rejected`. The `reviews` array on `/product` responses holds only approved reviews; old reviews with no `status` count as approved.
- **Owner rule:** only the writer (`review.user === loggedInUserId`) or an admin can edit or delete. Old reviews with no `user` can only be changed by an admin.

### Users: `/user`

| Method | Path | Access | Body |
|---|---|---|---|
| GET | `/user` | 🔒👑 | |
| GET | `/user/:id` | 🔒👤 | |
| PUT | `/user/:id` | 🔒👤 | `{ name?, email?, password? }` (password is hashed; 409 if email taken) |
| DELETE | `/user/:id` | 🔒👤 | |

There is no `POST /user`: sign-up is `POST /auth/register`. A user can't change their own `role`.

---

## Test accounts (dev database)

| Email | Password | Role |
|---|---|---|
| ravi.kumar@example.com | `ravi@1234` | **admin** |
| priya.sharma@example.com | `priya@1234` | user |
| arjun.reddy@example.com | `arjun@1234` | user |

(`ravi@example.com` exists but can't log in: its password was saved in an old format. Re-register it or reset it.)

---

## Backend notes (for whoever edits the backend)

- **Validation:** yup schemas passed as `@Body({ schema })`, `@Param('id', { schema })` and `@Query(..., { schema })`,
  run by the global `StandardSchemaValidationPipe` in `app.module.ts`.
- **Auth:** `src/common/guards/jwt-auth.guard.ts` (`JwtAuthGuard`) is added **per route** with `@UseGuards(JwtAuthGuard)`
  (no global guard).
  - It verifies the access token and sets `req.user = { userId, role }`.
  - `@Roles('admin')` (`src/common/decorators/roles.decorator.ts`, takes **one** role string) only works together with `@UseGuards(JwtAuthGuard)`.
  - `checkOwner(req.user, ownerId)` in `src/common/utils/checkOwner.ts`: admin can do anything, others only their own things.
- **Passwords:** `bcryptjs` (`bcrypt.hash(pw, 10)`, `bcrypt.compare`).
- **Refresh tokens:** only a sha256 hash is stored in the `refreshtokens` collection (`tokenHash`, `user`, `expiresAt`, `revokedAt`).
  - A TTL index on `expiresAt` deletes old ones.
  - `refresh()` marks the old token used (`revokedAt`) and issues a new pair.
- **Secrets in `.env`:** `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (optional `MONGODB_DB_NAME`, default `ecommerce`).
- **Code style the user wants:** beginner-friendly, bare minimum, follow their existing style:
  - services return `{ success, statusCode, data, message }`
  - models are injected as `any`
  - ESM imports end in `.js`