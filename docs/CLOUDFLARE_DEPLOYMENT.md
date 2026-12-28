# Cloudflare deployment — BoobLab Release 1

BoobLab is a static browser application. Its deployable website is already complete in `site/`; there is no framework build step and no application server to keep running.

The repository is prepared for **Cloudflare Workers Static Assets** with **Workers Builds** connected directly to GitHub. This is separate from the existing GitHub Actions workflow: Actions continues to run regression checks and build the ZIP artifact, while Cloudflare handles public deployment.

## One-time Cloudflare setup

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/).
2. Open **Workers & Pages** and choose **Create application** / **Create Worker**.
3. Choose the GitHub integration, authorize Cloudflare for `eddie-klyntar/booblab`, and select that repository.
4. Use the Worker name **`booblab`**. It must match `name` in the root `wrangler.jsonc`.
5. Set the production branch to **`main`**.
6. Use these build settings:
   - **Root directory:** repository root (leave the optional field blank).
   - **Build command:** blank — `site/` is already built.
   - **Deploy command:** `npx wrangler deploy`.
   - **Preview command:** `npx wrangler preview` (the Workers Builds default).
   - **Preview builds:** enable them if you want a temporary preview for pull requests and non-production branches.
7. Save and deploy. Check the first deployment's build log and open the `workers.dev` URL Cloudflare assigns.

Workers Builds installs dependencies from the root `package.json`, which pins Wrangler to `4.177.0`. Keep the dashboard Worker name aligned with `wrangler.jsonc`; a mismatch causes deployment to fail.

## After the first deployment

- Every push to `main` triggers a production deployment.
- Pull requests and other branches can receive preview deployments when preview builds are enabled.
- A custom domain is optional. Add one later under the Worker’s **Settings / Domains & Routes** after the domain is available in Cloudflare DNS.
- Do not add a Cloudflare API token to the repository. Use the Git integration's authorization and build token management in Cloudflare.
- The root `wrangler.jsonc` is the source of truth for the Worker name, compatibility date, `workers.dev` availability, preview URLs, and static asset directory.

## What this static deployment does — and does not — include

- All public website files are served from `site/` over HTTPS. There is no always-on localhost process, Python server, or GitHub Actions deployment job.
- The app's shared-counter endpoints (`api/counts` and `api/counts/live`) are not included in this static-only deployment. The existing `counter.js` detects the missing endpoint and automatically switches the visible Boinks/Jiggles counters to **this-tab-only** mode. It does not send counter batches or open a live stream.
- Saved looks, preferences, age acknowledgement, and session statistics remain in each visitor's browser storage. There are no accounts or cloud saves. Browser storage is tied to an origin: moving from localhost to `workers.dev`, or later to a custom domain, does not automatically move existing local data. Export saved looks before changing origins if you need to carry them over.
- Keep the default missing-file behavior (404). Do not enable a single-page-app fallback: BoobLab has no client-side route system, and the counter code relies on a real 404 to detect that the optional shared-counter service is absent.

## Public-release checks still owned by the project owner

1. **Adult access:** the 18+ acknowledgement is local self-attestation, not identity or formal age verification. Static hosting makes files in `site/models/` and `site/audio/` directly addressable; hiding a control in the UI does not protect an asset URL. Do not describe the current gate as enforced age restriction. If jurisdiction or platform rules require enforceable age assurance or protected assets, implement that separately before launch.
2. **Audio rights:** confirm that each project-supplied voice clip is original or authorised for the intended public redistribution and use. Third-party audio licence notes are in `docs/AUDIO_CREDITS.md` and the in-app Audio Credits page.
3. **Legal and policy review:** check applicable adult-content, age-assurance, privacy, and distribution rules for the countries where you intend to make the app available, along with Cloudflare's current service terms.
4. **Browser verification:** test first-run/returning age-gate behavior, WebGL model loading, audio, saved-look import/export, and mobile motion interaction on the actual target browsers and devices. A successful deployment build is not a substitute for this manual pass.

Cloudflare's official guides: [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/), [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/), and [Build configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/).
