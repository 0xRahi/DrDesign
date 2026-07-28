# Dr.Design — Your AI Designer

Marketing site for **Dr.Design**, the professional AI Designer: design anything
— websites, brands, daily content, presentations, app UI — to a professional
standard through natural conversation (typed or spoken), then ship it as real code.

## Stack

Pure static site — no build step, no dependencies. Deployable to GitHub Pages,
Vercel, Netlify or any static host as-is.

- `index.html` — single-page landing (hero, live demo, modes, agents, pricing, FAQ, waitlist)
- `css/style.css` — dark premium theme per brand system (#0A0A0A, #4F7EFF, #7C5CFF, Inter)
- `js/app.js` — interactions + interactive voice demo (Web Speech API with typed fallback)
- `favicon.svg` — gradient "D" mark

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

The mic button uses the browser's Web Speech API (Chrome/Edge/Safari). Nothing
is recorded or sent anywhere — the demo runs entirely client-side.
