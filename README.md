# Mobashara Naveed — Motion Designer & Puppeteer

Portfolio website for Mobashara Naveed: stop-motion animation, needle-felted
character puppets, and handcrafted motion design. Hero + Screening Room (works),
fully responsive for mobile, tablet, and laptop.

This is a static Vite + React site. It needs **no API keys, no `.env` file, and
no server** — there is no contact-form backend in this version.

## Run locally

Prerequisites: Node.js 20+

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Output goes to `dist/`. Preview the production build with `npm run preview`.

## Deploy on GitHub Pages

This repo includes a GitHub Actions workflow (`.github/workflows/deploy.yml`)
that builds and publishes the site automatically on every push to `main`.

1. Create a GitHub repository and push this code to the `main` branch.
2. In the repo, go to **Settings → Pages** and set **Source** to
   **GitHub Actions**.
3. Wait for the "Deploy to GitHub Pages" workflow to finish (Actions tab).
4. Your site will be live at `https://<username>.github.io/<repo-name>/`.

Asset paths use a relative base (`./`), so the site works both at a domain
root and under a Pages project subpath. After deploying, update the
`og:image` / `twitter:image` tags in `index.html` to the full absolute URL of
`og-image.jpg` so social-media previews display correctly.

## Deploy elsewhere

The `dist/` folder is plain static files — it also works on Vercel, Netlify,
or any static host with no extra configuration.

## Contact

mobasharanaveed@gmail.com · Instagram @mavon.studio
