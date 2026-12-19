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
| 409 | duplicate (email already used) |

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

**Admin login (one login, no second step):** `POST /auth/admin/login` with `{ email, password }`. It is public: no token needed.
- The account must have `role: "admin"` in the database. A correct password on a `"user"` account gets 403 `Admins only`.
- It returns the same `{ user, accessToken, refreshToken }` as `/auth/login`.
- 👑 endpoints accept any valid access token whose `role` is `"admin"` (the role is signed into the token from the database).
  So a refreshed admin token stays an admin token. Everyone else gets 403 `Admins only`.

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
| POST | `/auth/admin/login` | 🔓 | `{ email, password }` (admin accounts only) | 200 `data: { user, accessToken, refreshToken }` |

- **Register rules:**
  - `name`: required, max 50 characters.
  - `email`: required, valid email; saved lowercase.
  - `password`: 8 to 100 characters.
  - Extra fields (like `role`) are ignored.
- **Login:** wrong email or password both give 401 `Invalid email or password`.
- **Admin login:** same 400 / 401 rules as login, plus 403 `Admins only` for a correct password on a non-admin account.

`user` object (password is never returned):
```json
{ "_id": "6b06711b74e390cb4936c673", "name": "Ravi Kumar", "email": "ravi.kumar@example.com", "role": "admin", "createdAt": "...", "updatedAt": "...", "__v": 0 }
```

### Products: `/product`

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/product` | 🔓 | all products, each with a `reviews` array |
| GET | `/product/:id` | 🔓 | one product with `reviews`; 404 if missing, 400 if bad id |
| GET | `/product/category/:category?skip=0&limit=8` | 🔓 | a category name, letters and spaces, any case, URL-encoded, e.g. `smartphones`, `home%20decoration`; the name is looked up once and products are matched by the category's id. Optional `skip` / `limit` (paging rules below) |
| GET | `/product/search?search=apple&skip=0&limit=8` | 🔓 | matches title, brand, category name, tags, case-insensitive. `search` is any text, max 50, matched as plain text (characters like `+ ( . *` have no special meaning). Optional `skip` / `limit` (paging rules below). **No `reviews`** |
| GET | `/product/select?select=title,price` | 🔓 | returns only those fields (`_id` only if listed). **No `reviews`** |
| GET | `/product/:id/bought-together?limit=4` | 🔓 | the other products most often ordered in the same order as this one (rules below); 404 `Product not found` if missing, 400 if bad id or bad `limit` |
| POST | `/product` | 🔒👑 | create (body below); the server makes the `sku`; 400 `Category does not exist` if `category` is not the `_id` of a category in `/category` |
| PUT | `/product/:id` | 🔒👑 | update any subset of the create fields except `sku`, with the same rules, except `stock` may be 0 (sold out); a new `category` must be the `_id` of a category in `/category` |
| DELETE | `/product/:id` | 🔒👑 | also deletes that product's reviews |

Paging (`/product/category/:category` and `/product/search`):
- Both are optional. **Without `limit` the whole list comes back, exactly as before** (no `total` / `hasMore`, in stored order); `skip` alone is ignored.
- `skip`: whole number, 0 or more, default 0. `limit`: whole number from 1 to 24. Anything else (`limit=0`, `limit=100`, `skip=-1`, `limit=abc`, `limit=2.5`) is a 400.
- With `limit`, products are sorted newest first (`createdAt` desc, then `_id` desc as a tie-breaker), so consecutive chunks never overlap or skip a product. Each product has the same fields as the full list.
- The response adds `total` (all matching products) and `hasMore` (`skip + data.length < total`). Load the next chunk with `skip` + `limit` until `hasMore` is `false`.
- An unknown category gives `data: []`, plus `total: 0` and `hasMore: false` when `limit` is sent.

```json
// GET /product/search?search=e&skip=8&limit=8
{ "success": true, "statusCode": 200, "data": [ /* 8 products */ ], "total": 25, "hasMore": true }
```

Frequently bought together (`GET /product/:id/bought-together`):
- Looks at every order that contains the product, except `cancelled` ones (placed, shipped and delivered all count).
- Counts the other products in those orders: `orders` = how many of those orders have it, then `quantity` = how many were bought in total. Sorted by `orders`, then `quantity` (highest first).
- The product itself never appears. Products deleted since, or with `stock` 0, are left out.
- `limit`: optional whole number from 1 to 4, default 4.
- Real orders only: if nobody ordered the product with anything else, `data` is `[]` (no fallback to other products).
- Each product has the same fields as `/product/category/:category` (`category` as `{ _id, name }`, approved `reviews`), so it renders with the usual product card.

```json
{
  "success": true,
  "statusCode": 200,
  "data": [
    {
      "_id": "6b05d490b436268a6dc67c6a",
      "title": "MacBook Air M3",
      "category": { "_id": "6b0878ce154fcdaf715113d3", "name": "Laptops" },
      "price": 1099,
      "discount": 8,
      "stock": 24,
      "images": ["https://..."],
      "reviews": [ ... ]
      // and every other product field , as in /product/category/:category
    }
  ]
}
```

Product fields (create body):
```json
{
  "title": "iPhone 15",              // required, trimmed, 2 to 120 characters
  "category": "6b0878ce154fcdaf715113d2", // required, the _id of a category
  "price": 799,                      // required, 0.01 to 1000000, at most 2 decimals
  "description": "...",              // required, trimmed, 10 to 2000 characters
  "images": ["https://..."],         // required, 1 to 10 https URLs
  "tags": ["apple", "phone"],        // up to 10, each trimmed, 1 to 30 characters
  "discount": 5,                     // percent, 0 to 90, at most 2 decimals
  "stock": 20,                       // required, integer, 1 to 100000 on create (0 to 100000 on update)
  "rating": 4.5,                     // 0 to 5, at most 1 decimal
  "weight": 0.17,                    // in kg, 0.001 to 1000, at most 3 decimals
  "brand": "Apple",                  // trimmed, max 60
  "dimensions": { "width": "7cm", "height": "14cm", "depth": "0.8cm" },   // each a number with mm, cm or m
  "returnPolicy": "...",             // the three info texts: trimmed, max 120
  "warrantyInformation": "...",
  "shippingInformation": "..."
}
```
Unknown fields (`createdAt`, `_id`, `sku` ...) in the body are dropped, not saved.

`sku` is made by the server on create and never changes: CATEGORY 3 letters - BRAND 3 letters (`GEN` with no brand) -
first TITLE word 4 letters - a 3 digit number, e.g. `fragrances` + `Chanel` + `Coco Noir` → `FRA-CHA-COCO-001`.
Older products keep their hand-made SKUs (`APL-IP15-128`).

Every product response sends `category` as `{ "_id": "...", "name": "Smartphones" }` (or `null` if that category was deleted).

Fields `select` accepts: `_id, category, title, rating, weight, price, discount, description, tags, stock, brand, sku,
dimensions, returnPolicy, images, warrantyInformation, shippingInformation, createdAt, updatedAt`.

### Categories: `/category`

| Method | Path | Access | Body / notes |
|---|---|---|---|
| GET | `/category` | 🔓 | all categories sorted by name, each with `productCount` |
| GET | `/category/trending` | 🔓 | the 6 most ordered categories (home page Popular Picks), rules below |
| GET | `/category/:id` | 🔓 | one category; 404 if missing, 400 if bad id |
| POST | `/category` | 🔒👑 | `{ name, image, coverImage?, description? }`; 201; 409 if the name is already used (any case) |
| PUT | `/category/:id` | 🔒👑 | `{ name?, image?, coverImage?, description? }`; 409 if the new name is used; its products follow automatically (they hold the id) |
| DELETE | `/category/:id` | 🔒👑 | 409 `Category still has products` if any product points to it |

- **Fields:**
  - `name`: required, letters and spaces only, 2 to 50, unique whatever the case (`Beauty` and `beauty` are the same), e.g. `Home Decoration`.
  - `image`: required, one https image URL (the small category icon).
  - `coverImage`: optional, one https image URL, the wide picture for the home page Popular Picks row. `""` clears it.
  - `description`: optional, trimmed, max 300 characters. `""` clears it.
  - Both new fields come back as `""` when not set.
- **Link to products:** a product stores its category's `_id` (`product.category === category._id`), so renaming a category
  never touches products. The shop routes (`/product/category/:category`, `/special/:category`) still use the lowercase name in
  the URL, URL-encoded; the backend turns it into the id.
- Unknown fields in the body are dropped, not saved. There is no `slug` any more.

```json
{ "_id": "...", "name": "Home Decoration", "image": "https://...", "coverImage": "https://...", "description": "Lamps, vases and more.", "productCount": 6, "createdAt": "...", "updatedAt": "...", "__v": 0 }
```

**`GET /category/trending`** (public):
- Counts, per category, how many orders have at least one of its products. One order counts once per category,
  whatever the quantity. Cancelled orders do not count. Ties go to the bigger total quantity ordered.
- Products or categories that were deleted are left out.
- If fewer than 6 categories were ever ordered, the rest is filled with the categories that have the most products
  (`orderCount: 0`), never repeating one already chosen.
- No order or user ids are sent back.

```json
{
  "success": true,
  "statusCode": 200,
  "data": [
    { "_id": "...", "name": "Beauty", "image": "https://...", "coverImage": "https://...", "description": "Skin care and make up.", "orderCount": 3 },
    { "_id": "...", "name": "Home Decoration", "image": "https://...", "coverImage": "", "description": "", "orderCount": 0 }
  ]
}
```

### Reviews: `/review`

| Method | Path | Access | Body |
|---|---|---|---|
| GET | `/review` | 🔒👑 | every review, any status |
| GET | `/review/:id` | 🔒👑 | |
| POST | `/review` | 🔒 | `{ productId, rating, comment? }`. The writer is saved from the token as `user`, and `reviewerName` / `reviewerEmail` are copied from that account (values in the body are ignored); the review starts as `pending` |
| PUT | `/review/:id/status` | 🔒👑 | `{ status: 'approved' \| 'rejected' }` |
| PUT | `/review/:id` | 🔒👤 | `{ rating?, comment? }`. An edit by the owner sets `status` back to `pending` |
| DELETE | `/review/:id` | 🔒👤 | |

- **Fields:**
  - `rating`: an integer from 1 to 5.
  - `comment`: optional, trimmed, max 500.
  - `productId`: a 24-character Mongo id; 404 if the product doesn't exist.
  - `status`: `pending` (default), `approved` or `rejected`. The `reviews` array on `/product` responses holds only approved reviews; old reviews with no `status` count as approved.
  - `verified`: `true` when the writer has bought the product, `false` otherwise (default). "Bought" means the writer has at least one order with `status: 'delivered'` whose `items` contain this product; placed, shipped and cancelled orders don't count. It is set by the server on `POST /review` and checked again on every `PUT /review/:id` (against the writer's orders, also when an admin edits), so a review becomes verified on its next edit after the order is delivered. Clients can't set it: `verified` in a POST or PUT body is dropped, and `PUT /review/:id/status` doesn't change it. Every review response includes it (`/review`, `/review/:id` and the `reviews` on `/product`); old reviews without it read as `false`.
- **Owner rule:** only the writer (`review.user === loggedInUserId`) or an admin can edit or delete. Old reviews with no `user` can only be changed by an admin.

### Cart: `/cart`

Every route is 🔒 and works on the logged in user's own cart (one cart per user, kept in the `carts` collection).

| Method | Path | Body |
|---|---|---|
| GET | `/cart` | |
| POST | `/cart/items` | `{ productId, quantity? }` (default 1). A product already in the cart gets its quantity raised |
| PUT | `/cart/items/:productId` | `{ quantity }` (an integer of at least 1). 404 if the product is not in the cart |
| DELETE | `/cart/items/:productId` | |
| DELETE | `/cart` | empties the cart |

- **Every cart route answers with the whole cart** as `data`, built from each product's current values:
  ```json
  [{ "productId": "...", "title": "iPhone 15", "category": "smartphones", "image": "https://...", "price": 719.1, "stock": 50, "quantity": 3 }]
  ```
  `image` is the product's first image. `price` is the price after the product's `discount` percent (799 with 10% off is 719.1). A product deleted by an admin drops out of the cart.
- **Stock:** adding or setting more than `stock` is a 400 (`Only 40 of Samsung Galaxy S24 left in stock`, or `... is out of stock`).

### Wishlist: `/wishlist`

Every route is 🔒 (401 without a token) and works on the logged in user's own wishlist, taken from the token, never from the URL or body. One wishlist per user, kept in the `wishlists` collection. There are no admin routes.

| Method | Path | Body |
|---|---|---|
| GET | `/wishlist` | |
| POST | `/wishlist` | `{ productId }` (a 24-hex id, no other fields). 201 `added to wishlist` |
| DELETE | `/wishlist/:productId` | 200 `removed from wishlist` |

- **Adding:** 404 `Product not found` for an unknown product, 400 for a bad id. The first add creates the wishlist.
  - Adding a product that is already saved changes nothing (no duplicate, it keeps its place).
  - At most **100 products**: one more gives 400 `Your wishlist is full`. Re-adding a product that is already saved still works when the list is full.
- **Removing** a product that is not in the wishlist is not an error: 200 with the unchanged list.
- **Every route answers with the whole wishlist** as `data`, newest added first. Each product has exactly the shape the product list endpoints (`GET /product`) return, with `category: { _id, name }` and the approved `reviews`, so the product cards can render it:
  ```json
  { "success": true, "statusCode": 201, "message": "added to wishlist", "data": [{ "_id": "...", "title": "iPhone 15", "price": 799, "discount": 10, "category": { "_id": "...", "name": "Smartphones" }, "images": ["https://..."], "stock": 49, "reviews": [], "...": "every other product field" }] }
  ```
- A product deleted by an admin drops out of the wishlist (it is removed from the stored list the next time the wishlist is read).

### Orders: `/order`

| Method | Path | Access | Body |
|---|---|---|---|
| POST | `/order` | 🔒 | `{ address: { phone, address, landmark?, city, state, pincode }, paymentMethod: 'card' \| 'upi' \| 'cod', deliveryOption?: 'free' \| 'fast', buyNow?: { productId, quantity }, items?: [{ productId, quantity }] }` |
| GET | `/order` | 🔒 | the logged in user's orders, newest first |
| GET | `/order/all` | 🔒👑 | every order, newest first, with `user: { _id, name, email }` |
| GET | `/order/stats/today` | 🔒👑 | today's revenue for the admin dashboard (rules below) |
| GET | `/order/:id` | 🔒👤 | |
| PUT | `/order/:id/status` | 🔒👑 | `{ status: 'placed' \| 'shipped' \| 'delivered' \| 'cancelled' }` |
| PUT | `/order/:id/cancel` | 🔒👤 | cancels an order that is still `placed` |

Today's revenue (`GET /order/stats/today`, admin only: 401 without a token, 403 for a normal user):
- **Today is the India day** (Asia/Kolkata, UTC+5:30), 00:00 to 24:00 IST, not the UTC day. `createdAt` is stored in UTC, so an order at 01:00 IST (19:30 UTC the day before) counts for that IST day.
- Counts every order that is **not `cancelled`**: `placed`, `shipped` and `delivered`, cash on delivery included.
- `revenue` = the sum of `total` (which already includes the delivery fee), rounded to 2 decimals. `yesterdayRevenue` is the same for the previous IST day.
- No orders gives zeros, not an error.

```json
{ "success": true, "statusCode": 200, "data": { "date": "2026-12-02", "revenue": 3012.76, "orders": 8, "yesterdayRevenue": 0 } }
```
- `date` is today's IST date as `YYYY-MM-DD`; `orders` is the number of today's counted orders.

- **Placing an order** (`POST /order`):
  - Prices come from the server, never from the body. Each item costs the product's price after its `discount` percent, rounded to 2 decimals (799 with 10% off is 719.1).
  - What is ordered:
    - `buyNow: { productId, quantity }`: only that product. The cart is left as it was.
    - `items: [{ productId, quantity }]`: the products chosen at checkout (1 to 50, no product twice). Only these products are taken out of the cart; the rest stay.
    - neither: the user's whole cart, then the cart is emptied.
    - Sending both `buyNow` and `items` is 400.
  - `productId` is a 24 character id and `quantity` a whole number from 1. An unknown product is 400 `Product not found`; more than the stock is 400 (`Only 3 of ... left in stock`).
  - `paymentMethod` is required and one of `card`, `upi`, `cod` (cash on delivery). Card and UPI details stay in the browser; the backend stores only the method.
  - `deliveryOption` is optional, `free` (the default) or `fast`; anything else is 400. The server sets the fee and the date from `src/common/utils/deliveryOptions.ts`:

    | deliveryOption | deliveryFee | expectedDelivery |
    |---|---|---|
    | `free` | ₹0 | order date + 4 days |
    | `fast` | ₹30 | order date + 2 days |

    A `deliveryFee`, `subtotal`, `total` or `expectedDelivery` sent in the body is dropped, so a client can't change the price.
  - `phone` is a 10 digit Indian mobile number (`/^[6-9]\d{9}$/`), `pincode` is 6 digits not starting with 0.
  - The address has no `name`: the server copies the signed in account's name into `address.name`, so the courier label always has a recipient. A `name` sent in the body is dropped.
  - `city` 2 to 50 (letters, spaces, `.` and `-`), `address` 10 to 250 (house or flat number, building, street and area); all trimmed.
  - `state` is required and must be one of the 28 states or 8 union territories, written in full (`Tamil Nadu`, `Delhi`); the list is in `src/common/utils/indianStates.ts`.
  - `landmark` is optional, up to 100 characters; it is saved as `''` when left out.
  - The address is copied onto the order, it is not a link to a saved address, so a placed order always keeps where it was sent.
  - Stock goes down for every item, only when enough is left; if one item is short, nothing is taken and the answer is 400 (`Only 2 of ... left in stock`).
  - With neither list, an empty cart is 400 `Your cart is empty`.
- **Order fields:** `items: [{ product, title, image, price, quantity }]` (copied at order time, so an old order keeps what was paid),
  `address: { name, phone, address, landmark, city, state, pincode }` (orders placed before `state` and `landmark` have neither), `paymentMethod` (orders placed before this field have none), `deliveryOption` (`free` \| `fast`), `deliveryFee` (₹, 0 for free), `subtotal` (sum of `price * quantity`, where `price` is the discounted price at order time, rounded to 2 decimals), `total` (`subtotal + deliveryFee`), `expectedDelivery` (ISO date), `status` (default `placed`), `createdAt`.
  Orders placed before delivery options read as `deliveryOption: 'free'`, `deliveryFee: 0` and have no `subtotal` or `expectedDelivery` (their `total` is the items only). They may still carry the old unused `shipping: 'free'` field.
- **Status rules:**
  - Cancelling (by the owner while `placed`, or by an admin with `status: 'cancelled'`) puts the stock back.
  - An order only moves forward: `placed` → `shipped` → `delivered`, and `placed` or `shipped` → `cancelled`. Anything else is 400 (`A delivered order can not be changed to placed`); `delivered` and `cancelled` are final. The owner can't cancel once it is `shipped` (400 `Only a placed order can be cancelled`).

### Saved addresses: `/address`

Every route is 🔒 and works only on the logged in user's own addresses (kept in the `addresses` collection).

| Method | Path | Body |
|---|---|---|
| GET | `/address` | |
| POST | `/address` | `{ label?: 'home' \| 'work' \| 'other', phone, address, landmark?, city, state, pincode }` (`label` defaults to `home`) |
| PUT | `/address/:id` | the same fields, all optional; at least one is required (400 `Send at least one field to update`) |
| PUT | `/address/:id/default` | makes this address the default |
| DELETE | `/address/:id` | |

- **Field rules** are the same as the order address (they share `src/common/schema/addressFields.ts`): `phone` 10 digit Indian mobile, `address` 10 to 250, `landmark` up to 100 (saved as `''` when left out), `city` 2 to 50 letters, `state` one of the 36 states and UTs, `pincode` 6 digits not starting with 0. Unknown fields are 400.
- **Every route answers with the user's whole list** as `data`, default first, then newest:
  ```json
  [{ "_id": "...", "user": "...", "label": "home", "phone": "9876543210", "address": "12 MG Road, Indiranagar", "landmark": "", "city": "Bengaluru", "state": "Karnataka", "pincode": "560038", "isDefault": true, "createdAt": "...", "updatedAt": "..." }]
  ```
  Messages: `address saved` (201), `address updated`, `default address changed`, `address deleted`.
- **Limit:** up to 5 addresses per user; the 6th is 400 `You can save up to 5 addresses`.
- **Default:** the first address is made the default. `PUT /address/:id/default` clears every other default, so there is only ever one. Deleting the default makes the newest remaining address the default.
- **Ownership:** an id that doesn't exist or belongs to someone else is 404 `Address not found` (never 403, so it doesn't reveal that the id exists).
- **Orders are not linked:** `POST /order` still takes the address in its body, and the order keeps its own copy. Editing or deleting a saved address never changes a placed order. The frontend fills the order address from a saved one.

### Notifications: `/notification`

Admin only: every route is 🔒👑 (401 without a token, 403 for a non-admin token). All admins share **one feed** and one read / unread state: when one admin reads a notification, it is read for every admin.

| Method | Path | Query / body | Answer |
|---|---|---|---|
| GET | `/notification` | `?skip=` (default 0) `&limit=` (default 20, 1 to 50) | the feed, newest first |
| GET | `/notification/unread-count` | | `data: { unread }` |
| PATCH | `/notification/read-all` | | `data: { updated }`, `all notifications marked as read` |
| PATCH | `/notification/:id/read` | | the notification, `notification marked as read` |

- **Created automatically**, never through the API:
  - when anyone places an order, admins included: `"Arjun Reddy placed an order of ₹1,438.20 (2 items)"` (the order total, item count = quantities added up);
  - when anyone writes a review, admins included: `"Arjun Reddy reviewed iPhone 15 (5★)"`.

  Cancellations and status changes create nothing. A notification that fails to save is logged on the server and never fails the order or review.
- **Each notification:**
  ```json
  { "_id": "...", "type": "order", "message": "Arjun Reddy placed an order of ₹1,438.20 (2 items)", "order": "<order id>", "user": "<buyer id>", "read": false, "createdAt": "...", "updatedAt": "..." }
  ```
  `type` is `order` (with `order`) or `review` (with `review`). `message` is saved as text when the event happens, so it still reads the same after the product or user is deleted or renamed.
- **The feed** answers with the counts beside the list:
  ```json
  { "success": true, "statusCode": 200, "data": [ ... ], "total": 42, "unread": 5, "hasMore": true }
  ```
  `total` counts every notification, `unread` the unread ones, `hasMore` is true while `skip + data.length < total`. The next page is `?skip=<items loaded so far>`.
- **Errors:**
  - 400: a bad `skip` / `limit` (not a whole number, `skip` below 0, `limit` outside 1 to 50), or a bad id on `/:id/read`. Other query fields are ignored.
  - 401: no or expired token. 403: not an admin.
  - 404: `Notification not found` on `/:id/read`.
- Reading an already read notification is fine (200). `read-all` when nothing is unread answers `updated: 0`.

### Users: `/user`

| Method | Path | Access | Body |
|---|---|---|---|
| GET | `/user` | 🔒👑 | |
| GET | `/user/:id` | 🔒👤 | |
| PUT | `/user/me` | 🔒 | `{ name }` |
| PUT | `/user/me/password` | 🔒 | `{ newPassword, confirmPassword }` |
| PUT | `/user/:id` | 🔒👤 | `{ name?, email?, password? }` (password is hashed; 409 if email taken) |
| DELETE | `/user/:id` | 🔒👤 | |

There is no `POST /user`: sign-up is `POST /auth/register`. A user can't change their own `role`.

User fields (register and update): `name` trimmed, 3 to 50, letters, digits and spaces; `email` trimmed, lowercase,
`name@domain.tld`, max 254, unique; `password` 8 to 100 with at least one letter and one number.

#### Self-service: `/user/me`

Both routes work on the logged in user, taken from the token (no id in the URL). Other fields in the body are dropped.

**`PUT /user/me`** changes the name only.
- Body: `{ "name": "Arjun Reddy" }`. `name` is required, trimmed, 3 to 50, letters, digits and spaces.
- 200:
  ```json
  { "success": true, "statusCode": 200, "message": "Username updated", "data": { "name": "Arjun Reddy", "email": "arjun.reddy@example.com" } }
  ```
- Errors: 400 bad or missing `name`; 401 no or expired token; 404 `User not found` (the account was deleted).

**`PUT /user/me/password`** changes the password and signs out every other device.
- Body: `{ "newPassword": "...", "confirmPassword": "..." }`. Both required, the current password is not asked for. `newPassword` 8 to 100 with at least one letter and one number; `confirmPassword` must equal it.
- 200 with a **fresh token pair** for this device:
  ```json
  { "success": true, "statusCode": 200, "message": "Password updated", "data": { "accessToken": "...", "refreshToken": "..." } }
  ```
  Every refresh token the user had, this device's included, is revoked, so the frontend must save this new pair in place of the old one. Other devices are logged out the next time their access token needs a refresh (at most 15 minutes, the access token's lifetime).
- Errors:
  - 400: a field missing or breaking a rule, `Passwords do not match`, or `New password must be different from the current one`.
  - 401: no or expired token.
  - 404: `User not found`.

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
  - It verifies the access token and sets `req.user = { userId, role }`. It does not check the role.
  - `src/common/guards/admin.guard.ts` (`AdminGuard`) protects the 👑 routes on its own (no `JwtAuthGuard` needed). It verifies
    the access token, sets `req.user`, and needs `role: "admin"` in it.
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
