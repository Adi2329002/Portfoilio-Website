# Aditya Alok — Portfolio

Source for **[adityaalok0088.com](https://adityaalok0088.com)**: my portfolio as an infrastructure and systems engineer, and a small self-hosted platform in its own right.

The site is served from two places: Vercel (`adityaalok0088.com`) and my Proxmox homelab (`www.adityaalok0088.com`), with the homelab copy deployed by my own CI/CD pipeline. The contact form talks to a self-hosted API instead of a third-party email service.

## Architecture

```mermaid
flowchart LR
    V([Visitor]) --> CF[Cloudflare edge]
    V --> VC[Vercel]

    subgraph Homelab["Proxmox homelab · LXC container"]
        T[cloudflared tunnel] --> N[Nginx<br/>static site]
        T --> API[contact-api<br/>Docker container]
        API --> DB[(SQLite)]
        R[GitHub Actions<br/>self-hosted runner]
    end

    CF --> T
    API -->|SMTP| G[Gmail]
    API -->|siteverify| TS[Cloudflare Turnstile]
    GH[GitHub repo] -->|push to main| R
    R -->|build + rsync| N
    R -->|docker compose up| API
```

- **No open ports at home.** All public traffic arrives through an outbound Cloudflare Tunnel. The API listens on `127.0.0.1` only.
- **Push to deploy.** Every push to `main` builds the site and the API on a self-hosted runner inside the container. The deploy waits for the API's health check before it counts as done.

## Tech stack

| Part | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS v4, Framer Motion |
| Contact API | Node.js, Express 5, Zod, SQLite (better-sqlite3), Nodemailer, Pino |
| Bot protection | Cloudflare Turnstile, honeypot field, per-IP rate limiting |
| Infrastructure | Proxmox VE (LXC), Docker Compose, Nginx, Cloudflare Tunnel |
| CI/CD | GitHub Actions (self-hosted runner), Vercel |

## Contact API

`contact-api/` is a small, hardened service:

- validates every field, rejects malformed or oversized requests, and enforces a CORS allowlist;
- verifies a Turnstile token server-side and silently drops honeypot submissions;
- **stores each message in SQLite before emailing it**, so nothing is lost if mail delivery fails;
- runs as a non-root user with a read-only filesystem, all Linux capabilities dropped, and a health check.

## Project structure

```
src/
  components/      UI sections (Hero, About, Experience, Stack, Projects, Contact)
  data/            Content: projects.js, experience.js, pillars.js
  hooks/           useProjectFilter (shareable ?filter= links)
contact-api/
  src/             Express app, validation, mailer, Turnstile check, SQLite
  Dockerfile       Multi-stage build, non-root runtime
  compose.yaml     Hardened container definition
.github/workflows/
  deploy.yml       Build site → publish to Nginx → rebuild and health-check the API
```

To add a project or job, edit `src/data/projects.js` or `src/data/experience.js`. No component changes are needed.

## Running locally

Requires Node.js 22 or newer.

```bash
# Frontend (http://localhost:5173)
npm install
npm run dev

# Contact API (http://localhost:8080), in a second terminal
cd contact-api
npm install
cp .env.example .env        # then set SMTP_PASS to a Gmail app password
npm run dev
```

In development the site uses Cloudflare's public Turnstile test keys, so the form works locally without real keys.

## Author

**Aditya Alok** · [LinkedIn](https://www.linkedin.com/in/adityaalok0088) · [GitHub](https://github.com/Adi2329002)
