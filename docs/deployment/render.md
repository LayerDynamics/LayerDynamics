# Render deployment and layerdynamics.co

The complete application uses two web services from this repository. The client
presents the portfolio; the portal provider handles negotiation, proxying and
WebSocket channels. The inquiry form, Discord webhook and Web3Forms integration
have been removed. Contact now uses email and GitHub links.

## 1. Deploy the provider first

In Render, create a **Web Service** from `LayerDynamics/LayerDynamics`, branch
`main`, using Docker and the **Free** instance type:

- Name: `layerdynamics-portal` (Render may assign a suffix).
- Root directory: leave empty (the workspace root is required).
- Dockerfile path: `./Dockerfile.portal`.
- Docker build context: `.`.
- Health check path: `/healthz`.
- Runtime environment: `PORTAL_ALLOWED_ORIGIN=https://layerdynamics.co`.
- Leave Docker command empty; the image supplies its command and reads `PORT`.

Wait for a successful deployment. Save the actual assigned `https://…onrender.com`
URL. Verify `/healthz` returns `{"ok":true}` and `/config` lists the registered
apps. `POST /api/inquiry` must return 404.

## 2. Deploy the portfolio

Create another Docker **Web Service** from the same repository and branch:

- Name: `layerdynamics` (use its actual assigned hostname below).
- Root directory: empty; Dockerfile path: `./Dockerfile`; build context: `.`.
- Instance: **Free**; health check path: `/`.
- Environment: `VITE_PORTAL_ORIGIN` = the provider URL from step 1, without a
  trailing slash. Render supplies this public value as a Docker build argument.
- `VITE_PORTAL_APP` is optional; the main portfolio explicitly selects its apps.
- Leave Docker command empty. Do not add Discord or Web3Forms variables.

The client value is baked in at build time: rebuild the portfolio if the provider
URL changes. Keep `serve.json` in the built assets: its SPA rewrite supports deep
links and its COOP/COEP headers are needed for the embedded WASM application.

Before changing DNS, check the onrender URL: Contact opens with email/GitHub
links and no form, deep links load, and the Other Work apps negotiate and open.
CORS intentionally permits the final custom origin; its live browser check must
also run on `https://layerdynamics.co` after step 3.

## 3. Connect the domain

Porkbun is the registrar. Cloudflare manages authoritative DNS, so edit records
in Cloudflare; keep the existing Cloudflare nameservers at Porkbun.

1. In the **portfolio** service, open Settings → Custom Domains → Add Custom
   Domain and enter `layerdynamics.co`. Render also adds `www` and redirects it
   to the selected apex domain. Follow the targets shown by this service.
2. In Cloudflare → `layerdynamics.co` → DNS → Records, replace conflicting web
   records for `@` and `www` only with CNAMEs pointing at the portfolio's actual
   `…onrender.com` hostname (no scheme or path). Set both to **DNS only**, TTL
   Auto. Remove conflicting A/AAAA records for these two names only. Cloudflare
   flattens the apex CNAME.
3. Preserve all other subdomains, MX, TXT and mail settings, including any
   existing `portal` record. The provider uses its onrender hostname and needs no
   additional custom domain.
4. Return to Render and click Verify. Wait until both domain verification and
   the managed TLS certificate are valid. Keep Cloudflare DNS only while testing.
5. Open `https://layerdynamics.co` and `https://www.layerdynamics.co`; the latter
   should redirect to the former. Repeat Contact and Other Work checks. Inspect
   COOP/COEP response headers and ensure browser API/WS calls use HTTPS/WSS.

Changing these two web records moves public website traffic to Render. Preserve
the old values before editing so they can be restored if verification fails.

## Runtime dependencies and limits

The provider registry includes WASM OS and Forge as direct external applications.
WASM OS is deployed separately from `LayerDynamics/wasm_os` using its root
Dockerfile, Free compute, empty root directory, build context `.`, no environment
variables, and health check `/healthz`. Its assigned URL is
`https://wasmos-k9ft.onrender.com`; the portal registry must use this origin.
Verify the OS boots and COOP/COEP/CORP headers are present before publishing an
origin change. Forge keeps its existing host at `https://forge-deno.com`.
Deploying the portfolio repository does not redeploy either external application. The demo-static fixture is served by the provider;
demo-dynamic needs its configured upstream (currently localhost:5181),
demo-stream needs a producer, and demo-native runs in the client. Registry
lifecycle states do not provision or start external hosting infrastructure.

Free Render services sleep after 15 idle minutes and can take about a minute to
cold-start. The three services share 750 free instance hours per workspace per
month, so this arrangement does not provide three continuously running instances.
If the shared hours are exhausted, Render suspends free services until the next
month. Each service also counts toward bandwidth and build-minute quotas. Do not
select a paid instance or persistent disk for this free deployment.

References: [Render custom domains](https://render.com/docs/custom-domains),
[Cloudflare DNS on Render](https://render.com/docs/configure-cloudflare-dns),
[Render free services](https://render.com/docs/free),
[Render Docker configuration](https://render.com/docs/docker).
