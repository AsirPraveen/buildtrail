# Setup

The Firebase project is `buildtrail-1de2b`. Everything here is free (Spark plan).

## 1. Turn on the Firebase services (console, once)

Open https://console.firebase.google.com → **buildtrail-1de2b**.

1. **Firestore** — Build → Firestore Database → *Create database* → **Production mode** →
   location **asia-south1 (Mumbai)** (can't be changed later) → Enable.
2. **Sign-in** — Build → Authentication → *Get started* → Sign-in method → **Google** → Enable →
   pick the support email → Save.
3. **Hosting** — Build → Hosting → *Get started* → click through (the CLI does the actual work).

## 2. Local config

`.env.local` (not committed) holds the web config and the admin email. The admin email must match
the list in `firestore.rules` → `isAdmin()`; change both together.

## 3. Deploy from this computer

```bash
npm run firebase -- login      # opens the browser — sign in with the Google account that owns the project
npm run deploy                 # builds and deploys the site + security rules
```

The site is then live at **https://buildtrail-1de2b.web.app** (and `.firebaseapp.com`).

## 4. First sign-in

Open `/admin/`, sign in with the admin Google account, then:

- **Company** — name, tagline, WhatsApp number (with country code), email, address, a few lines
  about the firm and the services. The website shows changes at once; run `npm run deploy` once
  afterwards so search engines and link previews pick up the new name too.
- **Projects → Add a demo copy** to see a full project in the editor, or **+ New project** for a
  real one. Its link, PIN and QR code are under the editor's **Client link** tab; **Website** puts it
  on the public projects page.

Edits show on client pages immediately; no redeploy needed.

## 5. Photo and clip uploads from the phone (optional)

Without this, add photos and videos by link. **Google Drive works**: upload to Drive, set Share →
General access to *Anyone with the link*, copy the link, and use **+ Photo link** or **+ Video link**
in a stage (several links can be pasted at once). Drive photos show like uploaded ones; Drive
videos show their thumbnail and play in Drive's player when tapped (they can't loop silently).

To upload straight from the phone instead:

1. Create a free account at https://cloudinary.com.
2. Settings → Upload → *Add upload preset* → Signing mode **Unsigned**, folder `buildtrail`
   → Save. Note the preset name and your cloud name.
3. Add to `.env.local` (and to the GitHub variables below), then deploy again:
   ```
   NEXT_PUBLIC_CLOUDINARY_CLOUD=your-cloud-name
   NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-preset
   ```

Clips are trimmed by Cloudinary to the loop range set in the editor, so phones only download those
seconds.

## 6. Deploy from GitHub (optional)

Pushes to `main` can deploy automatically (`.github/workflows/deploy.yml`; it skips with a warning
until this is set up).

1. Google Cloud console → project **buildtrail-1de2b** → IAM & Admin → Service accounts →
   `firebase-adminsdk-…` → Keys → *Add key* → JSON. Give that account the roles
   **Firebase Hosting Admin**, **Firebase Rules Admin** and **Service Usage Consumer**
   (IAM → edit the account).
2. GitHub → repo → Settings → Secrets and variables → Actions:
   - Secret `FIREBASE_SERVICE_ACCOUNT` = the whole JSON file. Delete the file afterwards.
   - Variables `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`,
     `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_ADMIN_EMAILS`
     (same values as `.env.local`), plus the two Cloudinary ones if used.

## 7. Own domain (later)

Hosting → *Add custom domain* → follow the DNS steps. Then Authentication → Settings →
**Authorized domains** → add the domain so Google sign-in works there.
