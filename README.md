<a href="https://keerthana-devan.vercel.app">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/header-dark.png">
  <img alt="Portfolio — the source code behind my personal site" src="docs/readme/header-light.png" width="100%">
</picture>
</a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/h-overview-dark.png">
  <img alt="01 / Overview — What's inside" src="docs/readme/h-overview-light.png" width="100%">
</picture>

A dark, motion-driven single-page portfolio built with React and hand-written CSS, with no UI or CSS library.

- **Cinematic intro** — the logo flies into the navbar, then the hero animates in.
- **Typed-code hero** — a card that types out snippets in several languages.
- **Kiki, the assistant** — a chat assistant backed by Gemini through a serverless function, with rate limiting. It answers only from the site's own data.
- **Smooth by design** — scroll reveals on one shared scheduler, reduced-motion support and a mobile bottom nav.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/h-stack-dark.png">
  <img alt="02 / Stack — Tech stack" src="docs/readme/h-stack-light.png" width="100%">
</picture>

`React 19` · `Vite` · `Vanilla CSS` · `Gemini API` · `Vercel Functions` · `lucide-react`

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/h-setup-dark.png">
  <img alt="03 / Setup — Run it locally" src="docs/readme/h-setup-light.png" width="100%">
</picture>

```bash
git clone https://github.com/Keerthana205/Portfolio.git
cd Portfolio
npm install
npm run dev
```

To enable Kiki, add a `.env.local` file in the project root:

```bash
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=your_model_name
```

> [!NOTE]
> `.env.local` is git-ignored — never commit your key. Kiki runs as a Vercel function, so use `vercel dev` to test it locally.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/h-structure-dark.png">
  <img alt="04 / Structure — Project layout" src="docs/readme/h-structure-light.png" width="100%">
</picture>

```text
portfolio/
├── src/
│   ├── components/   Hero, About, Skills, Kiki…
│   ├── hooks/        scroll reveal, scroll frame
│   ├── data/         all site content
│   └── styles/       tokens + globals
├── api/chat.js       Kiki endpoint
└── public/           intro assets, previews, resume
```

<sub>© 2026 Keerthana Devan · Made with curiosity &amp; code.</sub>
