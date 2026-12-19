# Little Botanists

Little Botanists is a browser-based 3D garden for young learners. Children can follow a trail, walk up to a plant, and hear a short narration about what they’re seeing. Observation prompts invite them to compare leaves, flowers, and other features before trying a quiz.

**[Explore the live garden](https://adityakr1108.github.io/Little-Botanists/)**

Create an account on the live site, pick a garden, and turn on sound for automatic narration. Use the on-screen controls or the arrow keys to move, and drag to look around.

## What you can explore

| Garden | What to look for |
| --- | --- |
| Antioxidant Garden | Compare cactus spines, broad leaves, and flower heads. |
| Aromatic Garden | Visit a lotus pond and look closely at orchids, jasmine, and lavender. |
| Ancient Garden | Follow a woodland trail and compare pine needles with broad leaves. |
| Therapeutic Herbs | Explore raised greenhouse beds and compare thick aloe leaves with narrow rosemary leaves. |

- **22 optimized 3D plant models** appear across four differently themed gardens.
- **Plant discovery cards** show a common name, a scientific name, and an observation prompt. With sound enabled, the browser reads the description aloud when you approach.
- **An illustrated gallery and short quizzes** give learners another way to review what they found.

## How it’s built

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, and Three.js on GitHub Pages |
| API | FastAPI on Render, with JWT authentication |
| Database | Supabase PostgreSQL for plant data, quiz content, and accounts |
| Models and media | GLB models and image files served from Supabase Storage |

## Run locally

You’ll need Python 3.12, Node.js 24, and PostgreSQL. The examples below use PowerShell and start in the repository root.

### 1. Load the sample database

Create an empty PostgreSQL database and load the sample gardens, plants, and questions. Change `postgres` if you use a different local role.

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

Edit `backend/.env` and set `DB_URI` to your PostgreSQL connection string and `JWT_SECRET` to a fresh random value. Then start the API from the `backend` directory.

```powershell
.\.venv\Scripts\python.exe -m uvicorn src.main:app --host 127.0.0.1 --port 8000
```

Open [the local API docs](http://127.0.0.1:8000/docs) to inspect the routes. `GET /` is public. Garden data routes such as `GET /garden/all` require a bearer token from signing in.

### 3. Run the frontend

Open a second terminal in the repository root.

```powershell
Set-Location frontend
npm ci --legacy-peer-deps
Copy-Item .env.example .env
npm run dev
```

Open the URL printed by Vite and create a local account. By default, the frontend calls `http://localhost:8000` and uses the bundled garden assets.

## Deployment

- **Backend on Render.** Set the root directory to `backend`, use Python 3.12, build with `pip install -r requirements.txt`, and start with `uvicorn src.main:app --host 0.0.0.0 --port $PORT`. Store `DB_URI` and `JWT_SECRET` in Render’s environment settings. Set the health check to `/`.
- **Frontend on GitHub Pages.** Set the repository variable `VITE_API_BASE_URL` to the Render service’s HTTPS URL. Select **GitHub Actions** as the Pages source and run the [Pages workflow](.github/workflows/deploy-pages.yml). It builds for the repository’s Pages path and uses hash routing so direct garden links work.
- **Assets on Supabase Storage.** The Pages workflow uses the public `garden-assets` bucket. Keep paths in the form `models/<plant>/trail.glb` and `media/<filename>`. To use your own bucket, update `VITE_ASSET_BASE_URL` in the workflow. The frontend only needs public read URLs.

## Credits

Built by Aditya Kumar. Model attribution files are included alongside the assets where provided in [`frontend/public/models`](frontend/public/models).



### Optional Redis cache

Set REDIS_URL in the Render backend environment to cache public garden and plant-gallery reads for five minutes. Use the provider’s rediss:// URL if it requires TLS. The API reads from PostgreSQL if Redis is absent or unavailable. Quiz and account requests use PostgreSQL.


### Resend quiz and welcome emails

Verify a Resend sending domain and set these environment variables on the Render backend:

- `BOTANISTS_RESEND_API_KEY` — a Resend key with Sending access.
- `BOTANISTS_RESEND_FROM` — a verified sender, such as `Little Botanists <botanists@mail.example.com>`.
- `BOTANISTS_PUBLIC_URL` — your public Cloudflare Pages HTTPS origin with no path. Quiz emails link to its learner dashboard.

When all three values are valid, the backend uses Resend for welcome and quiz-result emails. Without the complete Resend setup it can use the Google Apps Script settings below. Create a new test account, complete a new signed-in quiz attempt, and check both messages under **Emails** in Resend.

### Optional Gmail notifications

Use a separate [Google Apps Script project](https://script.google.com/home/projects/create) for Little Botanists and paste [the relay](docs/little-botanists-email.gs) into Code.gs. Set BOTANISTS_PUBLIC_URL to your public storefront URL and BOTANISTS_RELAY_SECRET to a randomly generated 32-byte secret encoded as hex. Deploy as a web app that executes as **Me** and is accessible by **Anyone**, then authorize MailApp. The signed request check limits who can send email through the web app.

In Render, set BOTANISTS_GOOGLE_SCRIPT_URL to the deployed HTTPS URL ending in /exec and BOTANISTS_GOOGLE_SCRIPT_SECRET to the same secret. Deploy the backend and create a new test account, then complete a trail quiz. The Gmail account that deploys the script sends both messages. The backend logs failed sends and does not retry them automatically. Google applies account-level Apps Script email quotas.
