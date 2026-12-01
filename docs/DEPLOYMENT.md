# Deployment — Docker, GitHub, Coolify

## 1. Container

- `Dockerfile`: multi-stage. `node:20` runs `npm ci` and `npm run build`; then `nginx:1.27-alpine` serves `dist/`.
- Listens on **container port 80**. `HEALTHCHECK` calls `GET /healthz`.
- `nginx.conf`:
  - SPA fallback (`try_files $uri /index.html`), so a refresh on any route returns 200
  - `/assets/*` → `Cache-Control: public, max-age=31536000, immutable` (hashed filenames)
  - `index.html` → `no-cache`, so new deploys apply immediately
  - `/materials/<id>.pdf` → served as static files with **HTTP range requests** (`206 Partial Content`), `private, max-age=3600`, `404` if missing (never falls back to HTML)
- No secrets are needed and none are baked in. `.dockerignore` excludes `*.pdf`, `.env*`, `.git`, and test output.

Local verification (already run during development):

```bash
docker build -t cpe330-exam-studio .
docker run --rm -p 8080:80 -v "$PWD/public/materials:/usr/share/nginx/html/materials:ro" cpe330-exam-studio
curl -s localhost:8080/healthz                                   # ok
curl -s -o /dev/null -w '%{http_code}' -r 0-1023 localhost:8080/materials/chapter-20.pdf   # 206
```

## 2. Document privacy — read before deploying

- The exam and lecture PDFs are course material (slides are © McGraw-Hill plus instructor annotations). **Redistribution rights have not been confirmed.**
- A private GitHub repository does **not** make the PDFs private once a website serves them. Anyone with the URL can download `/materials/*.pdf`.
- Therefore `*.pdf` and `public/materials/` are **git-ignored and docker-ignored**. The image ships with an empty `materials/` directory.
- The question text and explanations are part of the JS bundle. Whether those can be published is also the course owner's decision.

Options for production:

1. **No documents** (safe default): the app works; the PDF viewer shows a "document not available" state.
2. **Authorized documents, closed group**: mount them read-only at runtime and **protect the whole site**, both the pages and `/materials/*.pdf`:
   - Coolify → _Persistent Storage_ → Directory mount: host `/srv/cpe330-materials` → container `/usr/share/nginx/html/materials`
   - Add access control in front of the container, e.g. HTTP Basic Auth via Coolify/Traefik middleware, or an SSO proxy (Cloudflare Access, oauth2-proxy). It must cover `/` _and_ `/materials/`, otherwise PDFs stay publicly reachable by URL.

## 3. GitHub

- CI: `.github/workflows/ci.yml` runs lint → typecheck → unit tests → build → Playwright E2E, then builds the Docker image and smoke-tests it (healthz, SPA fallback, PDF 404). It does **not** push images or deploy, because Coolify does that.
- Nothing has been pushed. Create the repository (private recommended), then:

```bash
git init && git add . && git commit -m "Initial commit"
git branch -M main
git remote add origin git@github.com:<you>/cpe330-exam-studio.git
git push -u origin main
```

Check `git status` first and confirm that no `.pdf` file is staged.

## 4. Coolify (GitHub App + Deploy on Push)

References: [GitHub App source](https://coolify.io/docs/applications/sources/github/app) · [Auto deploy](https://coolify.io/docs/applications/sources/github/auto-deploy) · [Dockerfile build pack](https://coolify.io/docs/applications/builds/dockerfile)

1. **Sources → + Add → GitHub App** in Coolify. Follow the flow to create or install the app on your GitHub account or org, and grant access **only to this repository**.
2. **Projects → New Resource → Private Repository (with GitHub App)**. Select the app, the repository, and branch **`main`**.
3. **Build Pack: Dockerfile**. Base directory `/`, Dockerfile location `/Dockerfile`.
4. **Ports Exposes: `80`**. No environment variables are needed.
5. **Domains**: enter `https://exam.example.com`. Coolify/Traefik issues a Let's Encrypt certificate when DNS (an A/AAAA record) points at the server.
6. **Health check**: path `/healthz`, port 80. This is optional because the image also defines `HEALTHCHECK`.
7. **Auto Deploy**: on by default for GitHub App sources. Each push to `main` triggers a build.
8. **Webhook verification**: push a trivial commit, then check _Deployments_ in Coolify for a new deployment. On GitHub, open _Settings → GitHub Apps → (app) → Advanced → Recent Deliveries_ and look for `200` responses.
9. (Optional) Add the persistent storage mount and access control from §2 **before** pointing a public domain at it.

## 5. Checklist before going public

- [ ] Written permission to publish the questions and, if used, the PDFs
- [ ] Access control decided (public vs closed group), and applied to the PDFs too
- [ ] Q4 (`needs_review`) confirmed with the instructor, or left visibly flagged
- [ ] Repository visibility and GitHub App repository access reviewed
