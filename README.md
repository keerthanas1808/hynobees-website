# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Direct website enquiries

The contact form sends a JSON POST to the same-origin `/api/enquiry` server function, rather than opening an email composer. Accepted messages are delivered to **hr@hynobees.com** from an authorized SMTP mailbox, with the visitor's validated email as Reply-To. The website shows success only after the SMTP server accepts the recipient; failure retains the form values. The endpoint requires server-validated Cloudflare Turnstile before sending. After the HR notification is accepted by SMTP, the same authorized Zoho sender automatically sends a fixed, branded thank-you email (HTML and plain text) to the validated visitor email, with Reply-To set to hr@hynobees.com. No new environment variables are required. The acknowledgement excludes visitor-entered enquiry text and other personal details. If it is rejected or fails, an operational warning is logged without credentials or personal information, and the website still confirms the already-accepted HR enquiry. Acknowledgements are best-effort; SMTP acceptance is not a guarantee of inbox delivery and there is no automatic retry.

### Deployment (Vercel Node.js Functions or equivalent server support)

1. Confirm the website's hosting plan permits commercial use and server-side functions. The root `api/enquiry.js` file is a Vercel Node handler; a plain static host does not execute it.
2. Create a free Cloudflare Turnstile widget for exactly `www.hynobees.com` and `hynobees.com`. For staging, authorize the actual preview host separately. Turnstile may require interaction depending on its challenge mode.
3. In the deployment host's environment variable settings, configure:

| Variable | Purpose |
|---|---|
| `VITE_TURNSTILE_SITE_KEY` | Public Turnstile widget key |
| `TURNSTILE_SECRET_KEY` | Private Turnstile secret |
| `ENQUIRY_ALLOWED_ORIGINS` | Exact HTTPS origins, comma-separated; defaults to the two Hynobees production origins |
| `ENQUIRY_SMTP_HOST` | Exact SMTP host shown by your authorized Zoho mailbox |
| `ENQUIRY_SMTP_PORT` | 465 for implicit TLS (default) or 587 for required STARTTLS |
| `ENQUIRY_SMTP_USER` | Authorized sending mailbox login |
| `ENQUIRY_SMTP_FROM` | Authorized sender or alias; defaults to mailbox login |
| `ENQUIRY_SMTP_PASSWORD` | Private authorized app password or SMTP credential |

Only the site key uses the public VITE prefix. Keep all other values server-only; never commit a populated environment file, place credentials in a frontend variable, or share them in chat. Use an authorized mailbox and a revocable app password if supported by your Zoho account. The recipient is fixed in the server code.

4. Test using a preview deployment with the correct widget hostname and allowed origin. Verify one authorized synthetic enquiry arrives in HR mail, Reply-To is the test sender, and the test sender receives the acknowledgement with Reply-To set to HR. Check that a failed HR submit does not send an acknowledgement or claim success. The SMTP connection must work on the deployed host; Vercel recommends HTTP mail APIs when outgoing SMTP has reliability issues. If SMTP fails on the chosen host, configure an approved HTTP delivery backend before production rather than bypassing TLS.
5. Do not merge or activate on production until preview delivery is confirmed. Configure production variables and rebuild/redeploy the website. Without a site key, the form displays a temporary-unavailability message and the email address; no compose window opens.
6. Apply an appropriate host-level request/rate limit in addition to challenge verification. Monitor mail abuse/delivery and review the company's privacy notice: submitted details go to Hynobees/its mail provider, and bot verification uses Cloudflare. Avoid collection of confidential information.

Official setup references: https://developers.cloudflare.com/turnstile/get-started/ and https://www.zoho.com/mail/help/zoho-smtp.html

### Local testing

Run `npm ci`, `npm run lint`, `npm run build` and `npm test`. Automated backend tests use mocked Turnstile and SMTP, not actual credentials or email. The ordinary `npm run dev` Vite frontend does not execute the server function; for full-stack local testing use the deployment host's development runtime (e.g. `npx vercel dev`) with a staging-only widget setup and authorized test mail settings. Never use production data in local tests.

The employee portal is independent of the enquiry form and requires no changes.
