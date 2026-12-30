# Personal website
Plain HTML, CSS and JavaScript, with no dependencies. `npm run build` writes the finished site to `dist/`. Set `CONTACT_EMAIL` first to show an email button.

- `src/content.mjs`: projects, career stops and drawings
- `src/index.html`, `src/resume.html`: page text
- `src/main.js`: the braking scene and sliding galleries
- `.github/workflows/deploy.yml`: publishes to GitHub Pages after every change to `main`
- `public/`: resume PDF and link preview image
