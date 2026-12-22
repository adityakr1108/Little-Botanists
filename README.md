# Little Botanists

Little Botanists is a browser-based 3D garden for young learners. Follow a trail, walk up to a plant, and hear a short narration about what you’re seeing. The plant gallery and observation prompts help learners compare leaves, flowers, and other features.

[Explore the live garden](https://littlegarden.adityakr1108.tech/) · [Plant gallery](https://littlegarden.adityakr1108.tech/gallery) · [GitHub Pages edition](https://adityakr1108.github.io/Little-Botanists/)

## What you can explore

| Garden | What to look for |
| --- | --- |
| Antioxidant Garden | Compare cactus spines, broad leaves, and flower heads. |
| Aromatic Garden | Visit a lotus pond and look closely at orchids, jasmine, and lavender. |
| Ancient Garden | Follow a woodland trail and compare pine needles with broad leaves. |
| Therapeutic Herbs | Explore raised greenhouse beds and compare thick aloe leaves with ginger leaves. |

Each trail has ten distinct plant stops. Guests can open the gardens and browse the illustrated gallery. The 3D viewer loads when you enter a garden. Use the arrow keys or on-screen controls to move, drag to look around, and turn on sound for narration. Sign in to take quizzes and see scores by garden in **My progress**.

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, and Three.js on Cloudflare Pages and GitHub Pages |
| API | FastAPI on Render with JWT authentication |
| Database | Supabase PostgreSQL for plants, accounts, and quiz attempts |
| Public cache | Optional Redis over TCP with a five-minute lifetime |
| Models and media | Supabase Storage for hosted models and media, with gallery photos bundled in the site |
| Email | Resend for welcome and quiz-result emails, with an optional Apps Script relay |

## Run locally

You’ll need Python 3.12, Node.js 24, and PostgreSQL. The examples use PowerShell and start in the repository root.

### 1. Load the sample database

Create an empty database and load the sample gardens, plants, and questions. Change `postgres` if you use a different local role.

```powershell
createdb -U postgres little_botanists
psql -U postgres --set ON_ERROR_STOP=1 --dbname little_botanists --file db/seed.sql
```

### 2. Run the API

```powershell
Set-Location backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and set `DB_URI` to your PostgreSQL connection string and `JWT_SECRET` to a fresh random value. Then run:

```powershell
.\.venv\Scripts\python.exe -m uvicorn src.main:app --host 127.0.0.1 --port 8000
```

The [local API docs](http://127.0.0.1:8000/docs) list the routes. `GET /` is the public health check.

### 3. Run the frontend

In a second terminal in the repository root:

```powershell
Set-Location frontend
npm ci --legacy-peer-deps
Copy-Item .env.example .env
npm run dev
```

The local frontend defaults to `http://localhost:8000` for the API. Leave `VITE_ASSET_BASE_URL` empty to use the bundled local assets. Run email unit tests from `backend` with `python -m unittest discover -s tests -v`.

## Deploy the backend on Render

| Setting | Value |
| --- | --- |
| Repository and branch | `adityakr1108/Little-Botanists` on `main` |
| Service type and runtime | Web Service with Python 3.12 |
| Root directory | `backend` |
| Build command | `pip install -r requirements.txt` |
| Start command | `uvicorn src.main:app --host 0.0.0.0 --port $PORT` |
| Health check | `/` |

In **Render → Environment**, configure:

| Variable | Value |
| --- | --- |
| `DB_URI` | Supabase PostgreSQL connection string. Use the **Session pooler** on port `5432` when the direct endpoint is unavailable from your network. |
| `JWT_SECRET` | A unique random secret for account tokens |
| `REDIS_URL` | Optional Redis TCP URL, such as the Upstash `rediss://...` value. Public catalog reads are cached for five minutes and fall back to PostgreSQL when Redis is unavailable. |
| `PORT` | Render supplies the assigned port |

For a fresh installation, import [db/seed.sql](db/seed.sql) into your empty Supabase PostgreSQL database before deploying the API. Keep the database URL, Redis credentials, JWT secret, and mail keys on Render. [Supabase connection guide](https://supabase.com/docs/guides/database/connecting-to-postgres) · [Render environment variables](https://render.com/docs/configure-environment-variables)

New learner sessions last 24 hours. When Render has `REDIS_URL` set, the backend stores a token fingerprint in the Little Botanists Redis database with a 24-hour TTL. Sign-out removes the session and password reset revokes prior sessions through the account's session version. During a temporary verification failure, the site keeps the browser session and retries. Existing sessions retain their original expiration.

## Deploy the frontend

### Cloudflare Pages

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | React (Vite) |
| Root directory | `frontend` |
| Node.js | Set `NODE_VERSION` to `24` |
| `SKIP_DEPENDENCY_INSTALL` | `1` because the build command installs dependencies explicitly |
| Build command | `npm ci --legacy-peer-deps --include=dev && npm run build` |
| Build output directory | `dist` |
| `VITE_API_BASE_URL` | `https://little-botanists-api.onrender.com` |
| `VITE_ASSET_BASE_URL` | `https://msxyopzoujriapunpngi.supabase.co/storage/v1/object/public/garden-assets`, or the URL of your equivalent public asset bucket |

Set the variables in the production Pages project's **Settings → Variables and Secrets**. The asset bucket uses `models/<plant>/trail.glb` and `media/<filename>`. With an external asset base, Vite skips bulk copying the `public` folder and emits `robots.txt` and `sitemap.xml` separately. The gallery photos and favicon are imported from `frontend/src/assets` and included in both deployments. [Cloudflare Pages build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/)

### GitHub Pages

In GitHub, select **Settings → Pages → GitHub Actions**. Set the repository Actions variable `VITE_API_BASE_URL` to `https://little-botanists-api.onrender.com`. The [Pages workflow](.github/workflows/deploy-pages.yml) runs on frontend changes to `main` or manually. It supplies `PAGES_BASE_PATH`, configures the public asset bucket, and builds in `github-pages` mode with hash routing. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

### Custom domain

`adityakr1108.tech` uses the Cloudflare nameservers `aron.ns.cloudflare.com` and `javon.ns.cloudflare.com`. Once the zone is **Active**, attach `littlegarden.adityakr1108.tech` under **Workers & Pages → Little Botanists → Custom domains**. Cloudflare Pages creates the DNS record when the zone and project are in the same account. [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)

### Redis plant gallery snapshot

In the production Cloudflare Pages project's **Settings → Variables and Secrets**, set `UPSTASH_REDIS_REST_URL` to the Upstash HTTPS REST endpoint and add `UPSTASH_REDIS_REST_TOKEN` as an encrypted secret with read and write access. Set the same `VITE_API_BASE_URL` documented above for the Pages Function to use at runtime. Set `REDIS_URL` on the Little Botanists Render service to the TCP connection string for the **same Little Botanists database** used by Cloudflare. The backend advances the gallery revision after a plant is committed through the API and uses that revision for its short-lived plant page cache. [Upstash REST credentials](https://upstash.com/docs/redis/features/restapi)

Deploy Pages and open `/plant-gallery-data` once while Render is available to fill `little-botanists:public:v1:gallery`. Cloudflare caches a current gallery at the edge for up to five minutes. After the edge entry expires, a revision change triggers a background refresh on the next visit. A six-hour timed refresh picks up changes made outside the API. If Render is unavailable, Cloudflare can still serve the last successful Redis snapshot. If Redis is unavailable, the gallery tries the live API and can still show bundled featured plants.

Use `X-Catalog-Cache` to verify the request path. `origin` indicates an initial fill, `redis` a Redis read, `edge` a Cloudflare cache hit, and `stale` a last-known snapshot while a refresh is pending.

GitHub Pages uses the same public Cloudflare cache endpoint. Set the GitHub Actions variable `VITE_GALLERY_CACHE_URL` only if you move it to another hostname. Quiz submissions and account operations still run through Render.

## Quiz emails, welcome emails, and Gmail forwarding

Verify `mail.adityakr1108.tech` in **Resend → Domains**. This deployment uses **Tokyo**. In the Cloudflare root zone, add the exact sending records from Resend, including the DKIM TXT and the SPF TXT and MX return-path records. Use **Auto configure** if offered. The same verified sending domain serves both Little Botanists and The Market Walk. [Resend domain verification](https://resend.com/docs/dashboard/domains/introduction)

Use a separate Little Botanists key with **Sending access** scoped to this domain. Set these variables on the Render backend:

| Variable | Value |
| --- | --- |
| `BOTANISTS_RESEND_API_KEY` | Little Botanists sending key from Resend |
| `BOTANISTS_RESEND_FROM` | `Little Botanists <botanists@mail.adityakr1108.tech>` |
| `BOTANISTS_PUBLIC_URL` | `https://littlegarden.adityakr1108.tech`, with no path |

Complete Resend settings enable welcome and quiz-result messages. Results link to **My progress** at `/progress`. Replies use `support@adityakr1108.tech`. In **Cloudflare → Email Service → Email Routing**, onboard the root domain if needed, verify your destination Gmail, and set a rule that forwards the support alias to it. Keep Cloudflare’s root routing MX and Resend’s sending-subdomain MX on their respective hostnames. [Cloudflare Email Routing](https://developers.cloudflare.com/email-service/get-started/route-emails/)

### Google sign-in

In Google Auth Platform, use an External web client. Add `https://littlegarden.adityakr1108.tech` and, for GitHub Pages, `https://adityakr1108.github.io` as authorized JavaScript origins. Leave redirect URIs empty for the popup flow. The canonical production site and API have a default public client ID. GitHub Pages uses the GitHub Actions repository variable. To override the default, set the same public Google Client ID as `BOTANISTS_GOOGLE_CLIENT_ID` on Render and `VITE_GOOGLE_CLIENT_ID` in Cloudflare Pages and GitHub Actions. Deploy the backend and frontend. [Google Identity Services setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)

New Google users can sign in immediately. A mobile number is required when creating an account through the email form. Existing Little Botanists users sign in first and can link a Google account with the same email from **My progress**. Direct signup uses Gmail or Google Workspace accounts. Users with other Google account email addresses can register through the email form and link Google from their signed-in account.

### Password recovery

Little Botanists sends password reset links through Resend using the same three Render variables above. Set `BOTANISTS_PUBLIC_URL` to the canonical Cloudflare Pages origin. The links open the Cloudflare site even when the request came from the GitHub Pages edition. Deploy the backend and frontends, then use **Forgot password?** on the sign-in screen. The backend creates the `password_resets` table during startup using its existing database setup.

### Optional Apps Script fallback

If the Resend settings are incomplete, the backend can use [the Apps Script relay](docs/little-botanists-email.gs). In **Apps Script → Project Settings → Script properties**, set `BOTANISTS_PUBLIC_URL` to the public frontend origin and `BOTANISTS_RELAY_SECRET` to a randomly generated 32-byte secret encoded as hex. Deploy a web app that executes as **Me** and is accessible to **Anyone**, then authorize MailApp. In Render, set `BOTANISTS_GOOGLE_SCRIPT_URL` to the HTTPS deployment URL ending in `/exec` and `BOTANISTS_GOOGLE_SCRIPT_SECRET` to the same shared secret.

## Verify a deployment

1. Open [Render health](https://little-botanists-api.onrender.com/) and check that the API reports it is running.
2. On the [live custom domain](https://littlegarden.adityakr1108.tech/), browse the gallery and enter a garden as a guest. Direct garden and gallery links should load.
3. Register a test account, submit a new quiz attempt, and confirm that the result appears under **My progress**. Check the welcome and quiz emails under **Resend → Emails**.
4. Verify that the email Reply-To points to `support@adityakr1108.tech`. Test forwarding from a different account than the Gmail inbox receiving the message. Review **Cloudflare Email Routing → Activity log**.

## Credits

Built by Aditya Kumar. Model attribution is included with the assets where provided in [frontend/public/models](frontend/public/models). Licensed plant photos have photographer and license links in their gallery detail views.
