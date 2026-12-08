# perso — Sankalp Amaravadi’s portfolio

A React portfolio with a printable résumé, software projects, photography, browser games, and utilities. Vercel hosts the site and its two API routes. [Visit the portfolio](https://perso-alpha-one.vercel.app/)

## Pages

| Route | What you’ll find |
| --- | --- |
| `/` | Home |
| `/story`, `/experience`, `/skills` | Background, work experience, and technical skills |
| `/resume` | Printable résumé with education, experience, projects, and awards |
| `/projects` | Selected work, including Service Department Operations Software and Better Financial Futures |
| `/projects/personal`, `/projects/professional` | Personal, hackathon, and professional projects |
| `/projects/chess`, `/projects/2048` | Chess and 2048 |
| `/photography` | Photography portfolio |
| `/utilities`, `/calendar`, `/calculator` | Utilities hub, calendar, and calculator |
| `/resume-parser` | Résumé analysis and optional job description matching |
| `/contact`, `/help` | Contact information and site help |

The portfolio chatbot is available across the site. The résumé parser accepts pasted text or PDF, DOCX, TXT, and Markdown files.

## Local development

Use Node.js 24 and npm. The frontend uses React 19, Vite 8, and React Router 8. Tests use Vitest and Testing Library.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite serves `/api/chat` and `/api/resume` locally.

Copy `.env.example` to `.env.local` if you want to enable Groq. The chatbot requires a Groq key. Résumé analysis works without one and uses keyword matching for job descriptions. When Groq is configured and a job description is provided, the API sends excerpts from the résumé and job description to Groq for semantic scoring. [Environment template](.env.example) · [Groq API keys](https://console.groq.com/keys)

| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Server-only key for chat and optional semantic matching |
| `GROQ_MODEL` | Optional model override. Defaults to `openai/gpt-oss-20b`. |
| `VITE_CHAT_API_URL` | Optional public endpoint override. Defaults to `/api/chat`. |
| `VITE_RESUME_API_URL` | Optional public endpoint override. Defaults to `/api/resume`. |

Keep secrets in `.env.local` or the Vercel server environment. Vite exposes `VITE_*` values to browser code.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run build` | Generate the production frontend in `dist/`. |
| `npm run preview` | Preview the production build locally. |
| `npm run lint` | Run ESLint. |
| `npm test` | Run Vitest in watch mode. |
| `npm run test:run` | Run the portfolio tests once. |

## Deployment and CI

Vercel serves the Vite build and runs `api/chat.js` and `api/resume.js` as serverless functions. Configure the server-side Groq variables for Production and Preview as needed, then redeploy after environment changes. The deployment configuration also applies security headers and caching for built assets. [Vercel configuration](vercel.json)

GitHub Actions runs CodeQL and SonarQube. SonarQube uses the repository secrets `SONAR_TOKEN` and `SONAR_HOST_URL`. [CodeQL workflow](.github/workflows/codeql.yml) · [SonarQube workflow](.github/workflows/sonarqube.yml)

The standalone React scaffold in `chatbot/` has its own lockfile and is excluded from the Vercel deployment. The site chatbot lives in the main application. [Scaffold README](chatbot/README.md)

## Contributing and security

Open an issue or pull request for general changes. Follow the security policy to report vulnerabilities privately and audit both dependency lockfiles. [Security policy](SECURITY.md)
