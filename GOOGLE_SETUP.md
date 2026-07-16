# GOOGLE_SETUP — Calendar + Gmail for the booking flow

One-time setup, ~10 minutes. Result: three values for `.env.local` / Vercel —
`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`.

## 1. Create a Google Cloud project

1. Go to [console.cloud.google.com](https://console.cloud.google.com) (log in
   with the personal Google account whose calendar/email the site should use).
2. Top bar → project picker → **New project** → name it `nabils-cafe` →
   Create, then select it.

## 2. Enable the two APIs

1. Menu → **APIs & Services → Library**.
2. Search **Google Calendar API** → Enable.
3. Search **Gmail API** → Enable.

## 3. OAuth consent screen

1. **APIs & Services → OAuth consent screen** (a.k.a. Google Auth Platform).
2. User type: **External** → Create.
3. App name `Nabils Cafe`, your email for both support fields → Save through
   the steps (no scopes need adding here; skip optional sections).
4. Under **Audience / Test users** → **Add users** → add your own Gmail
   address. The app stays in "Testing" mode — that's fine, only you use it.
   ⚠️ In Testing mode Google expires refresh tokens after ~6 months of
   non-use; day-to-day use keeps it alive.

## 4. OAuth credentials

1. **APIs & Services → Credentials → Create credentials → OAuth client ID**.
2. Application type: **Web application**, name `nabils-cafe-web`.
3. Authorized redirect URIs → add exactly: `http://127.0.0.1:53682/callback`
4. Create → copy the **Client ID** and **Client secret** into `.env.local`:
   ```
   GOOGLE_CLIENT_ID=...apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=GOCSPX-...
   ```

## 5. Get the refresh token

From the `portfolio/` folder (PowerShell):

```powershell
$env:GOOGLE_CLIENT_ID="<your client id>"
$env:GOOGLE_CLIENT_SECRET="<your client secret>"
node scripts/get-google-token.mjs
```

Open the printed URL, approve both permissions (Calendar + send email —
you'll see an "unverified app" warning because the app is in Testing mode;
click *Continue*), and the script prints:

```
GOOGLE_REFRESH_TOKEN=1//0g...
```

Paste that into `.env.local`. Also set `NABIL_EMAIL=` to the address that
should receive approval requests (usually the same account).

## 6. Done — test it

Restart the dev server, open the site → **☕ Let's have a coffee** → real free
slots from your calendar should appear. Book one with your own email:

- You receive the "New coffee request" email with Approve/Decline buttons.
- Approve → calendar event appears (with Meet link if chosen), the visitor
  email gets Google's invite **and** the styled confirmation with `invite.ics`.

## Troubleshooting

- **`invalid_grant` after some months** — the refresh token expired (Testing
  mode + 6 months unused) or you revoked access. Re-run step 5.
- **No refresh token printed** — you already granted access once. Revoke at
  [myaccount.google.com/permissions](https://myaccount.google.com/permissions)
  and re-run (the script already forces `prompt=consent`).
- **403 on freeBusy/events** — the API wasn't enabled in *this* project, or
  you approved with a different Google account than intended.
