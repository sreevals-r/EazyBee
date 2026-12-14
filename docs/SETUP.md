# Setup from zero

## 1. Tools
Node 22+, Python 3.11+ with `pip install playwright && playwright install chromium` (for e2e tests), and for APK builds
JDK 21, Android SDK (`ANDROID_HOME`), ffmpeg.

## 2. Supabase project
1. Create a project (Postgres 17). Note the **project ref**, the **URL**, the **publishable key** and a **secret key**
   (Project Settings → API keys) and create a **personal access token** (Account → Access tokens).
2. Apply the schema: `SUPABASE_PROJECT_REF=… SUPABASE_ACCESS_TOKEN=… node scripts/migrate.mjs`
3. Enable email sign-in. Only the disposable sandbox uses auto-confirm. For production configure SMTP,
   require email confirmation and verify sign-in with an actual inbox. See the student signup limitation below.
4. Edge Functions → Secrets: add `SARVAM_API_KEY`. Deploy the function: `bash scripts/deploy-function.sh`.
5. Storage buckets `releases` and `tts` are created by the migrations (public read).
6. Knowledge base (AI grounding, server-only): put the NCERT *Curiosity* chapter texts in `kb/fecu101.txt … fecu112.txt`
   (download the chapter PDFs from ncert.nic.in, convert with `pdftotext`). They are **not** committed (copyright).
   Without a local copy: Actions → *Maintenance* → Run workflow, then approve it in `production`. It downloads the
   chapter PDFs on the runner (`scripts/fetch-kb.sh`), reloads the passages and can delete named test accounts.
7. Content: `SUPABASE_URL=… SUPABASE_SECRET_KEY=… node scripts/seed-content.mjs 1`
8. Narration audio (needs the Sarvam key): `node scripts/pregen-v2.mjs` (uploads to the `tts` bucket).

## 3. GitHub repository settings (owner)
### Sandbox and Android phone checks

Set the repository variables `SUPABASE_URL`, `SUPABASE_PROJECT_REF` and `SUPABASE_PUBLISHABLE_KEY`
for the sandbox. Store `SUPABASE_SECRET_KEY` only in the sandbox environment. Main CI uses temporary
test accounts. Use fictitious data because this sandbox allows sign-in without confirming email.

1. Download the Android artifact from EazyBee sandbox checks, extract it and open EazyBee-dev.apk.
   If needed, allow installation from the file manager temporarily, then revoke that permission.
2. Register a test student, save the Bee ID privately, open a lesson, complete a quiz and check progress.
3. Switch to airplane mode, complete another activity, restart the app and reconnect. Verify the progress
   syncs once and survives signing out and back in. Confirm a different user cannot see the first user's data.
4. Test mentor answers, audio playback and microphone permission. Sign in as a test guardian and check linking.
   Record the device model, Android version, build and any failed steps.

### Production checklist

Leave repository variables `PRODUCTION_ENABLED` and `ANDROID_RELEASE_ENABLED` unset during testing.
Create a separate production project and a protected GitHub environment named `production`.
Require deployment approval and restrict allowed branches and tags. Configure these values there.

| Type | Names |
|---|---|
| Variables | `PROD_SUPABASE_PROJECT_REF`, `PROD_SUPABASE_URL`, `PROD_SUPABASE_PUBLISHABLE_KEY` |
| Secrets | `PROD_SUPABASE_SECRET_KEY`, `PROD_SUPABASE_ACCESS_TOKEN` |
| Android signing secrets | `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEY_ALIAS`, `ANDROID_KEYSTORE_PASSWORD` |

Keep the original signing keystore and password securely backed up outside GitHub. Use the same key for
all updates. Never upload a private key to source control.

**Launch blocker** — generated student addresses have no inbox. Implement and test a verified guardian
or school provisioning flow before launch. Test confirmation, password recovery and redirects for guardians.
Do not disable production email verification to get past the student signup screen.

After review, setting `PRODUCTION_ENABLED` to `true` permits backend, maintenance and Pages jobs.
Only after phone testing and signup validation, setting `ANDROID_RELEASE_ENABLED` to `true` as well
permits signed publication via a version tag or manual Android release. Check that versionCode increases.
Production jobs check for a separate project and confirmed email before making changes.

**Branch protection** (Settings → Branches → Add rule for `main`): require a pull request, 1 approval, code-owner
review, status check `CI / test`, and up-to-date branches; block force pushes.

**Pages** (Settings → Pages): Source = **Deploy from a branch**, branch **gh-pages**, folder **/ (root)**. The
`pages.yml` workflow publishes `site/` to that branch on every change. With an account custom domain the site is at
`https://<your-domain>/EazyBee/`, otherwise `https://<owner>.github.io/EazyBee/`.

For an optional custom domain, configure DNS for a domain you own, set `PAGES_DOMAIN` and enable HTTPS.

**Collaborators** (Settings → Collaborators): invite teammates with *Write* (they open PRs; merges need review).

## 4. Local config files (never committed)
* `.env` from `.env.example` (server/build machine only).
* `public/config.js` from `public/config.example.js` (publishable key only).
* `site/config.js` from `site/config.example.js` (only for previewing the download site locally).
