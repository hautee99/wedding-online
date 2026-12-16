# Foreverlove · Online wedding invitations

<p>
  <a href="README.md">Tiếng Việt</a> · <a href="README_EN.md"><b>English</b></a>
</p>

A site for making online wedding invitations: the couple picks a template, fills in their details, and sends each guest a personal link with the guest's name on the card.

**Live site:** https://foreverlove.info.vn

---

## Features

**For guests**
- Mobile-first invitation with a cover and opening animation, background music, photo album, wedding calendar, countdown and map directions.
- Personal guest links (`/card-name?to=anh-nam`): the card greets the guest by name instead of a generic “Dear guest”.
- RSVP and well-wishes shown like livestream comments.
- Gift box: a VietQR code generated from the account number, or a custom QR image (MoMo, other banks).

**For couples** (`/my-weddings`)
- 68 templates, with a template picker showing covers and accent-insensitive search; some templates offer several colour tones.
- Live preview in a phone frame; tap a photo on the card to replace it.
- Edit any text directly on the card (invitation wording, headings, labels…), saved per card.
- Background music: built-in track, MP3 link or upload, with a clip picker.
- Create per-guest links and download the list as an Excel file.
- Turn the live well-wishes feed on or off.

**For admins** (`/admin`)
- Manage cards, card requests and accounts.
- Edit any card, generate guest links in bulk, view and export RSVPs to Excel.
- Add custom CSS per card.
- New-order alerts by email and Telegram.

## Stack

| Part | Uses |
|---|---|
| Framework | Next.js 16 (App Router), React 18, TypeScript |
| Runtime and bundling | Bun |
| Data, auth | Firebase (Firestore, Auth) with firebase-admin on the server; Google and Facebook sign-in |
| Images, audio | Cloudinary |
| 3D effects | Three.js (bundled separately into `public/three/`) |
| Notifications | Gmail (Nodemailer), Telegram Bot |
| Hosting | Vercel, domain at Tenten |

## Run locally

Requires [Bun](https://bun.sh) and a Firebase project.

```bash
bun install
```

Create `.env.local` in the project root with the variables below, then run:

```bash
bun run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Primary domain, used for share links, sitemap and SEO |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Browser-side Firebase |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Service account key (JSON) for firebase-admin |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Image and audio uploads |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | Facebook sign-in |
| `ADMIN_PASSWORD` | Admin dashboard password |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_NOTIFY_EMAIL` | New-order emails |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | New-order Telegram alerts |

Never commit `.env.local`.

### Scripts

| Command | Does |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run build` | Bundle the 3D scene, then build Next.js |
| `bun run start` | Serve the production build |

## Structure

```
app/                 Pages and API routes (App Router)
  page.tsx           Home page
  [slug]/, w/[slug]/ Each couple's invitation page (?to=<guest code>)
  create/            Order a card
  my-weddings/       Couples edit their own cards
  admin/             Admin dashboard
  api/               Auth, saving cards, uploads, RSVP, preview rendering
components/          React UI (home/, my/, admin/…)
lib/
  templates/         Card templates (*Template.ts files), each renders HTML
  textEdits.ts       On-card text editing
  myWedding.ts       Couple-editable card data and validation
  xlsx.ts            Excel export
  three/             3D scene (built into public/three/)
public/home/         Template covers and previews for the home page
docs/trien-khai.md   Deploying to Vercel and connecting the domain (Vietnamese)
DESIGN.md            UI guidelines
firestore.rules, storage.rules   Firebase security rules
```

## Deployment

See [docs/trien-khai.md](docs/trien-khai.md): create a Vercel project from the repo, add the environment variables, point the Tenten domain at Vercel.

## License

Released under the [MIT](LICENSE) license. © 2026 Pham Xuan Hau.
