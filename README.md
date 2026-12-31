# 30 days to DSA and system design, in Python

A visual, self-paced study app: a 30-day roadmap pairing one algorithm pattern with one system-design topic each day. Lessons include interactive step-through demos, copyable Python templates, click-to-reveal recall quizzes and a 5-question checkpoint at the end of each day.

All 30 days ship in the page. Each day unlocks when the learner passes the previous day's checkpoint, so nothing needs to be pushed day by day.

It is plain HTML, CSS and JavaScript, with no build step and no dependencies to install. Python for the practice problems (Pyodide) is downloaded from jsDelivr, about 6 MB, the first time a learner presses Run tests.

## Folder layout

```
dsa-30-days/
├── index.html          all 30 lessons and the roadmap
├── assets/logo.svg     the DSA30 logo (mark plus wordmark), for use elsewhere
├── assets/favicon.svg  the browser-tab icon
├── css/styles.css      all styling (light and dark mode)
├── js/config.js        site settings: waitlist endpoint and number of free days
├── js/checkpoints.js   the 5 checkpoint questions for each day
├── js/problems.js      practice problems solved on the page: text, tests, hints, solutions
├── js/solve.js         the Python editor and test runner for those problems
├── js/missions.js      missions, strength meters, reviews and the streak
├── js/missions-data.js the puzzles, questions and review cards for each mission
├── js/viz.js           the step-through demo engine, timers and pickers
├── js/demos.js         the step-through demos for Days 5 to 26
├── js/app.js           roadmap, unlocking, checkpoints, Days 1 to 4 demos, waitlist form
└── .nojekyll           tells GitHub Pages to serve files as they are
```

## Run it locally

Option 1: double-click `index.html` to open it in your browser.

Option 2, a local server (closer to how GitHub Pages serves it):

```bash
cd ~/Dev/dsa-30-days
python3 -m http.server 8000
```

Then open http://localhost:8000.

Fonts load from Google Fonts. Without internet access the page falls back to system fonts, and everything works except running Python in the practice problems.

## How unlocking works

- Day 1 is open. Every other day opens once the day before it has been passed: 4 of 5 right on its checkpoint.
- Wrong answers show an explanation. A retry reshuffles the options.
- The page shows one view at a time. The home view (`#plan`) has the roadmap, the method and the waitlist. A day view (`#day-5`) shows only that day, with a bar showing where you are and previous/next buttons at the bottom. Links to anything inside a day, like `#check-5` or `#say-it`, open that day's view. Locked days show a card saying what to pass first.
- Passed days stay open for review from the roadmap.
- The "Next up" box suggests retaking a few earlier checkpoints as a warm-up.
- Day 29 lists the learner's weakest days, from their first-try scores and number of attempts.
- Days above `freeDays` in `js/config.js` (7 by default) show a waitlist card instead of the lesson, for everyone. Set it to `30` to open the whole course.

Progress is saved in the browser's localStorage, so it is kept per browser and per address. Progress made on `localhost` doesn't carry over to the GitHub Pages site.

The locks run in the browser, and all lesson text is in `index.html`. Anyone who reads the page source or the repository can see every day. The locks pace learners; they don't protect content.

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

## Connect the waitlist

Week 1 (Days 1 to 7) is free. Later days link to a waitlist form at the bottom of the page. The site is static, so sign-ups are sent to a form service. The code is set up for [Formspree](https://formspree.io), whose free plan has a monthly submission limit; check their pricing page for the current numbers.

1. Sign up at formspree.io and create a new form. Name it something like "DSA 30 waitlist".
2. Copy the form's endpoint. It looks like `https://formspree.io/f/abcdwxyz`.
3. Paste it into `js/config.js`:

   ```js
   waitlistEndpoint: 'https://formspree.io/f/abcdwxyz'
   ```

4. In Formspree's form settings, add your GitHub Pages address to the allowed domains, so other sites can't post to your form.
5. Commit and push. Submit a test sign-up on the live site, then confirm it in Formspree's Submissions tab.

Each sign-up sends `email`, an optional `goal` (what the person is preparing for) and a hidden `_gotcha` spam trap that real visitors leave empty.

Until an endpoint is set, the form sends nothing and tells visitors that sign-ups aren't open yet.

When you're ready to email the list, export the submissions as CSV from Formspree and import them into a newsletter tool. Keep the promise on the form: use the emails only for lesson and launch news, and remove anyone who asks.

## Owner access

To see every day yourself without passing checkpoints or joining the waitlist:

1. Pick a private owner code and save its hash into `js/config.js` (the code itself is never written to a file):

   ```bash
   read -s "code?Owner code: " && h=$(printf %s "$code" | shasum -a 256 | cut -d' ' -f1) && sed -i '' "s/ownerKeyHash: '[^']*'/ownerKeyHash: '$h'/" js/config.js && echo saved
   ```

2. Commit and push.
3. Open the site once with `?owner=<your code>` added to the address. Every day opens in that browser, and the code disappears from the address bar.
4. Do this once per browser and device. Open `?owner=off` to switch back to the learner view.

Like the day locks, this runs in the browser. It keeps the lessons out of the way for learners, but it doesn't keep them secret.

## Missions

Day 3 is a set of short missions instead of one long page. Each opens with a puzzle, explains it in 60 words or fewer once the learner has finished it, then asks one question. Extra detail sits behind "Why?" and "See it" buttons. Missions can be skipped and opened in any order; only the checkpoint opens the next day.

To turn another day into missions, use Day 3 in `index.html` as the model:

1. Put `<div class="missions" data-day="N">` in the day, with one `<article class="mission" data-m="N-name" data-title="Short title">` per mission. Never change a `data-m` once it's live: progress is stored under it.
2. In each mission, `<div data-play="name">` holds the puzzle, `<div class="after">` holds what appears once it's finished, and `<div data-lock="N-name">` inside that holds the question. Without a question, finishing the puzzle finishes the mission.
3. A mission can instead finish when a problem is solved (`data-solve="problem-id,other-id"`) or the checkpoint is passed (`data-pass="1"`). `data-boss` marks the boss on the track.
4. Add the puzzle, question and review cards to `js/missions-data.js`. The comment at the top explains each part.

A solver can show some of a day's problems with `data-only="id,id"`, and boss health with `data-hp`. Give each solver on a day its own `id`.

**Reviews.** Finishing a mission adds its review cards. A card comes back after 1 day, then 3, 7, 16 and 30 days if the learner remembers it, or the next day if they don't. A strength meter is the average of its cards and halves over the time to the next review, so it looks faded when a review is due. The home page shows up to 5 cards at a time.

**Streak.** A day counts when the learner finishes a mission or a review, solves a problem or passes a checkpoint.

Missions, cards and the streak are saved in localStorage under `dsa30-game`, so they stay in one browser.

## Adding a lesson

Except for Day 3, which uses missions, each day is a pair of `<section>` blocks in `index.html` with ids `day-N` (algorithms) and `day-N-sd` (system design). To change or add one:

1. Edit the sections in `index.html`. End the `day-N-sd` section with `<div class="checkpoint" data-day="N"></div>`.
2. Add or edit the day's questions in `js/checkpoints.js` as `CPX[N] = [{q, o, a, w}, ...]`: the question, the options, the index of the right option, and the explanation shown afterwards. Options are shuffled on screen.
3. The roadmap titles come from the `plan` array at the top of `js/app.js`.
4. For a step-through demo, add a function to `js/demos.js` that returns `{frames: [...]}`, and place `<div class="demo" data-demo="name"><h3>Title</h3></div>` in the lesson. Each frame can hold `svg`, `arr`, `rows`, `grid` and a message `m`; see the comment at the top of `js/viz.js`.
5. For a countdown, use `<div class="demo timer" data-phases="Clarify:5,Code:20"></div>`. For a random prompt, use `<div class="demo picker" data-items="one|two|three"></div>`.

## Adding solvable problems

Day 3's problems are solved on the page. To do the same for another day:

1. Add the problems to `js/problems.js` as `PRB[N] = [...]`. The comment at the top of that file explains each field.
2. In the day's lesson, replace the problem list with `<div class="solver" data-day="N" id="solve-N"></div>`.

Code runs in the learner's browser, in a Web Worker. A test that takes longer than 6 seconds is stopped. Code, hints used and solved problems are saved in localStorage under `dsa30-solve`. Solving problems is optional: only the checkpoint opens the next day. The Pyodide version is pinned at the top of `js/solve.js`.
