# 30 days to DSA and system design, in Python

A visual, self-paced study app: a 30-day roadmap pairing one algorithm pattern with one system-design topic each day. Lessons include interactive demos, copyable Python templates and click-to-reveal recall quizzes.

It is plain HTML, CSS and JavaScript, with no build step and no dependencies to install.

## Folder layout

```
dsa-30-days/
├── index.html      the lessons and roadmap
├── css/styles.css  all styling (light and dark mode)
├── js/app.js       roadmap, progress ticks and the interactive demos
└── .nojekyll       tells GitHub Pages to serve files as they are
```

## Run it locally

Option 1: double-click `index.html` to open it in your browser.

Option 2, a local server (closer to how GitHub Pages serves it):

```bash
cd ~/Dev/dsa-30-days
python3 -m http.server 8000
```

Then open http://localhost:8000.

Fonts load from Google Fonts. Without internet access the page falls back to system fonts and everything else still works.

Progress ticks are saved in your browser's localStorage, so they are kept per browser and per address. Ticks made on `localhost` don't carry over to the GitHub Pages site.

## Publish on GitHub Pages

1. Create an empty repository on GitHub, for example `dsa-30-days`.
2. Push this folder to it:

   ```bash
   cd ~/Dev/dsa-30-days
   git init
   git add .
   git commit -m "Add 30-day DSA and system design study app"
   git branch -M main
   git remote add origin git@github.com:<your-username>/dsa-30-days.git
   git push -u origin main
   ```

3. On GitHub, go to **Settings → Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute the site is live at `https://<your-username>.github.io/dsa-30-days/`.

## Adding a lesson

Each day is a pair of `<section>` blocks in `index.html` with ids `day-N` (algorithms) and `day-N-sd` (system design). When you add one:

1. Add `N` to the `ready` set near the top of `js/app.js`, so the roadmap links to it.
2. Add links to the new sections in the `<nav>` bar.
3. Add a checkbox with `data-day="N"` at the end of the lesson so it can be ticked off.
