# پچ (Patch)

سایت ثبت‌نام پچ — کاربر با شماره موبایل ثبت‌نام می‌کند، اطلاعاتش را وارد می‌کند و تیم پچ
برای انتخاب مربی با او تماس می‌گیرد.

Vite + React + TypeScript. No CSS framework, no state library, no form library.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # node --test, no test deps
npm run build
```

## Run on a server (Docker)

```bash
docker build -t patch .
docker run -d --name patch --restart unless-stopped -p 80:80 patch
```

That's it — the image is a multi-stage build (node builds, nginx serves). `nginx.conf`
handles both things production needs: the SPA fallback and the `/api` → `api.patchapp.ir`
proxy (see [CORS](#cors) below).

Updating after a code change:

```bash
git pull && docker build -t patch . && docker rm -f patch
docker run -d --name patch --restart unless-stopped -p 80:80 patch
```

For HTTPS, put the container behind a reverse proxy on the host (Caddy, or nginx +
certbot) and map it to `-p 127.0.0.1:8080:80` instead of port 80.

## API

Backend: `https://api.patchapp.ir`. All calls live in `src/api.ts` — nothing else uses `fetch`.

Auth: `/otp/verify` is expected to return `{ accessToken, refreshToken }`. On any 401, `req()`
POSTs `{ refreshToken }` to `/auth/refresh` once, stores the result, and replays the original
request. If the refresh fails, both tokens are cleared and the user is sent back to `/login`.

Confirmed against the backend:

- `phoneNumber` is the field for `/otp/request`.
- Profile body is `{ firstName, lastName, gender, residenceCityId, username }` — **no birth
  date and no skill level**; the API has nowhere to put them.
- `residenceCityId` is a **UUID**, so province/city ids are never parsed as numbers.
- Errors come back as `{ details: [{ loc, type }], errorCode, errorMessage, extraInfo }`;
  `serverMessage()` in `src/utils.js` unwraps it.

Still unconfirmed: the accepted `gender` values (`GENDERS` in `src/api.ts` guesses
`MALE`/`FEMALE`), the `/otp/verify` and `/auth/refresh` response field names, and any
`username` rules beyond the 3–30 `[A-Za-z0-9_]` the form enforces.

## CORS

The API sends no `Access-Control-Allow-Origin`, so the browser cannot call it directly.
`vite.config.ts` proxies `/api` → `api.patchapp.ir` in dev.

**Production needs the same.** Either add the site's origin to the backend's CORS config, or
serve both from one domain:

```nginx
location /api/ { proxy_pass https://api.patchapp.ir; proxy_set_header Host api.patchapp.ir; }
location /     { root /var/www/patch; try_files $uri /index.html; }
```

The `try_files … /index.html` part is required — it's an SPA, so `/login` and `/about` must
fall back to `index.html` or a page refresh 404s.

## TODO

- Real contact details in `src/pages/Contact.tsx` (phone, email, address, socials are placeholders).
