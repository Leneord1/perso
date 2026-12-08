# Security Policy

## Supported code

Security fixes target the `main` branch of the portfolio, including the chat
and résumé analysis APIs. The standalone React scaffold in `chatbot/` has its
own dependency lockfile and is excluded from the portfolio's Vercel deployment.

## Reporting a Vulnerability

Report suspected vulnerabilities privately by emailing the maintainer.
Include the affected URL or file, the commit or version if known, the potential
impact, and enough detail for the maintainer to verify the issue. Use redacted
examples and keep credentials, personal data, and vulnerability details out of
public issues. [Email the maintainer](mailto:sankalp.amaravadi33@gmail.com)

## Security checks

Run both commands from the repository root to audit the two dependency lockfiles.

```sh
npm audit
npm --prefix chatbot audit
```

The standalone scaffold moved from Create React App to Vite, removing the
dependency paths flagged for `websocket-driver`, `cross-spawn`, `svgo`, and
`serialize-javascript`. Both lockfiles returned zero known vulnerabilities in
the post-change npm audit. GitHub's repository security alerts need separate
verification.

The portfolio APIs validate JSON inputs, enforce request limits, and use
timeouts for calls to Groq. Keep `GROQ_API_KEY` in the server environment or
the gitignored `.env.local` file. Vite exposes `VITE_*` variables to the
browser bundle.
