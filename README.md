# Little Botanists

A virtual garden for young learners. The React frontend offers four 3D trails, automatic plant narration, an illustrated gallery, and short quizzes. The FastAPI backend uses PostgreSQL.

## Run locally

Create an empty PostgreSQL database and import the sample data with `psql --set ON_ERROR_STOP=1 --dbname little_botanists --file db/seed.sql`. The sample contains gardens, plants, and quiz questions. Create a fresh account in the app.

Use Python 3.12 for the backend. From `backend`, install dependencies with `pip install -r requirements.txt`, copy `.env.example` to `.env`, set `DB_URI` and a fresh `JWT_SECRET`, and run `python -m uvicorn src.main:app --host 127.0.0.1 --port 8000`.

Use Node 24 for the frontend. From `frontend`, run `npm ci --legacy-peer-deps` and `npm run dev`. Open the Vite URL printed in the terminal.

## Build the frontend

Run `npm run build` from `frontend` and publish `dist`. Set `VITE_API_BASE_URL` to the deployed HTTPS API URL. Configure a rewrite from `/*` to `/index.html` so opening a garden link directly works.

The four built-in trails include their optimized models in the default build. To serve the models and media from Supabase Storage, upload the asset files with their object paths intact and set `VITE_ASSET_BASE_URL` to the public bucket or folder URL before building. For example:

```env
VITE_ASSET_BASE_URL=https://YOUR-PROJECT.supabase.co/storage/v1/object/public/garden-assets
```

The bucket paths are `models/<plant>/trail.glb` and `media/<filename>`. Asset attribution is included alongside the models where supplied. Keep storage write credentials and database credentials on the server or in your local environment.

