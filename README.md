# BuildTrail

A website for a civil engineering firm, built around one idea: every client can follow their build
stage by stage — the measurements taken on site (footing depth, basement height, lintel level, slab
and beam sizes), photos, short looping clips and notes — with a section drawing of the building that
is drawn from those measurements and lights up the part being read.

- **Home** `/` — the firm's website: hero, recent projects, how clients are kept informed, services,
  process and contact. Company details come from the admin (baked in at build, refreshed live).
- **Client page** `/p/?id=…` — live from Firestore, so whatever the engineer saves shows up at once.
  Optional PIN, share button, "Save PDF" (print stylesheet), WhatsApp question to the site team.
- **Projects** `/portfolio/` — public cards for the projects the engineer chooses to show (area,
  progress, highlights; never the client name, PIN or link unless he opens the full record).
- **Demo** `/demo/` — a full sample project (G+1 house, 16 stages) built from local data.
- **Admin** `/admin/` — Google sign-in. Projects list, project editor (details, stages from
  templates, measurements, photos/clips by upload or link, notes, reorder), client link with PIN,
  "make a new link" and a QR code for the site board, website card; company profile.

Stack: Next.js (static export) · Tailwind · Firebase Hosting, Firestore and Auth (Spark plan, no
server) · Cloudinary for uploads (optional).

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the Firebase web config
npm run dev                  # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Static export into `out/` |
| `npm run preview` | Serve `out/` on http://localhost:4173 |
| `npm run lint` / `npm run typecheck` | Checks |
| `npm run dev:emulators` | Dev server on :3200 against local Firebase emulators, with a test-admin sign-in |
| `npm run test:e2e` | Builds against the Firebase emulators and runs the Playwright tests (needs Java) |
| `npm run deploy` | Build, then deploy hosting + Firestore rules (after `npm run firebase -- login`) |

## How the links stay private

There is no server. A project's Firestore document ID *is* its link token (24 random characters),
or `sha256(token:PIN)` when it has a PIN. The rules let anyone **get** a document by its exact ID but
only the admin can **list** or write. So a client can open their own project and nothing else, and a
link without the right PIN finds nothing. "Make a new link" or changing the PIN moves the project to
a new ID, which retires the old link.

## Layout

```
src/app/            pages: / (landing), /demo, /p (client link), /admin/*
src/components/     project/ (client view, section drawing, media) · admin/ (editor)
src/content/        types, stage templates, demo project
src/lib/            Firestore access, link/PIN ids, uploads, media URLs, formatting
firestore.rules     who can read and write what
tests/e2e/          Playwright tests against the emulators
```

Setup for a new Firebase project: [SETUP.md](SETUP.md).
