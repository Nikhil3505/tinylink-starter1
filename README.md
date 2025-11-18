🧩 TinyLink — URL Shortener (Next.js + PostgreSQL)

TinyLink is a full-stack URL shortener similar to Bit.ly.
It allows users to create short links, manage them, view statistics, and track clicks.
Built using Next.js (Pages Router), TailwindCSS, and PostgreSQL (Neon).

🚀 Features Implemented
✅ Core Functionality

Create shortened URLs

Optional custom shortcode (6–8 alphanumeric characters)

Auto-generated code if not provided

Global uniqueness check (returns 409 on duplicate)

Redirect using /:code with:

302 redirect

Click counter update

Last-click timestamp update

Delete any link

After deletion, the code returns 404

Dashboard showing:

Shortcode

Target URL

Total clicks

Last clicked time

Delete action

Stats page → /code/:code

Health check → /healthz

🌐 Frontend (Next.js + TailwindCSS)

Clean and responsive UI

Create link form with validation messages

Disable button during loading

Error/success states

Links table with:

Truncated URLs

Copy short link button

Delete button

Redirect page logic

Stats page UI for a single link

🛠 Backend API (Next.js API Routes)
Method	Route	Description
POST	/api/links	Create a new short link
GET	/api/links	List all links
GET	/api/links/[code]	Get stats for one code
DELETE	/api/links/[code]	Delete a link
GET	/healthz	Health check
🗄 Database Schema (PostgreSQL)
CREATE TABLE IF NOT EXISTS links (
  code VARCHAR(8) PRIMARY KEY,
  target_url TEXT NOT NULL,
  clicks INT DEFAULT 0,
  last_clicked_at TIMESTAMP
);

📁 Project Structure
tinylink/
├─ pages/
│  ├─ api/
│  │  ├─ links/
│  │  │  ├─ index.js       # POST & GET
│  │  │  └─ [code].js      # GET (stats) & DELETE
│  │  └─ healthz.js
│  ├─ [code].js            # redirect route
│  └─ index.js             # dashboard UI
├─ lib/
│  └─ db.js
├─ components/
│  └─ LinkTable.jsx
├─ migrations/
│  └─ 001_create_links.sql
├─ styles/
├─ package.json
├─ tailwind.config.js
└─ README.md

🔁 Redirect Workflow

User visits /abc123

Server fetches original URL

Increments click count

Updates last_clicked_at

Sends 302 redirect

If code not found → 404

📊 Stats Page (/code/:code)

Shows:

Shortcode

Target URL

Total clicks

Last clicked timestamp

⚙️ Environment Variables Required

Create .env.local:

DATABASE_URL=postgres://USER:PASSWORD@HOST:PORT/dbname
NEXT_PUBLIC_BASE_URL=http://localhost:3000


For production:

NEXT_PUBLIC_BASE_URL=https://yourproject.vercel.app

🧑‍💻 Local Development (Quick Start)
1️⃣ Install Dependencies
npm install

2️⃣ Create .env.local
DATABASE_URL=postgres://user:pass@host:port/dbname
NEXT_PUBLIC_BASE_URL=http://localhost:3000

3️⃣ Run Migration

Using psql:

psql "$DATABASE_URL" -f migrations/001_create_links.sql


Or if using migrate.js:

npm run migrate

4️⃣ Start Dev Server
npm run dev

5️⃣ Check Health
curl http://localhost:3000/healthz