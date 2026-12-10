# AIF Website — Front-ends

npm-workspaces monorepo for the public site (`apps/web`) and admin portal
(`apps/admin`), with a shared section schema in `packages/shared`.

## Run locally (needs the API running on http://127.0.0.1:8000)
    npm install
    npm run dev:web      # public site  -> http://localhost:5173
    npm run dev:admin    # admin portal -> http://localhost:5174/admin/

Both Vite dev servers proxy /api, /media, /files, /preview to the API on :8000.

## Build (for deployment; the API serves the built output)
    npm run build        # outputs apps/web/dist and apps/admin/dist

## Deployment

Pushing to `main` triggers the GitHub Actions workflow at
`.github/workflows/deploy.yml`. It SSHes into **aif-srv-01**, pulls the latest
commit, rebuilds the Docker image (`docker compose build frontend`), and runs the
one-shot build container (`docker compose run --rm frontend`). The container writes
`apps/web/dist` and `apps/admin/dist` directly to the bind-mounted host paths that
the Django container serves — no Django restart needed.

To trigger a deploy manually, use the **Actions** tab → *workflow_dispatch*.

Required repository secrets (Settings → Secrets and variables → Actions):

| Secret | Description |
|---|---|
| `SSH_HOST` | Server hostname or IP |
| `SSH_USER` | SSH login username |
| `SSH_KEY` | Private key (the matching public key must be in `~/.ssh/authorized_keys` on the server) |
| `SSH_PORT` | SSH port (usually `22`) |
