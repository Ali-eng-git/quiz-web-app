# BrainRush — Quiz Web Application

A responsive, trivia quiz web app built for the CraftClash Tech Web Development Internship (Project WD-001). Participants start a quiz, answer 10 randomly selected multiple-choice questions against a 5-minute countdown, navigate back and forth between questions, and view a detailed results summary at the end.

## Features

- **Start screen** with instructions and a Start Quiz button
- **Random question selection** — 10 questions are randomly picked from a bank of 100 on every attempt, so no two rounds are guaranteed identical
- **One question at a time** with four multiple-choice answers
- **Question progress indicator** ("Question X of 10") and a visual progress bar
- **5-minute countdown timer** that automatically ends the quiz at zero, with a pulsing coral warning under 30 seconds
- **Previous / Next navigation** — answers are preserved when moving back and forth; the Previous button disables on the first question, and Next becomes Finish on the last
- **Accurate scoring** — correct, incorrect, and unanswered questions are tracked separately
- **Results screen** with score percentage, a performance-based remark, a stat breakdown, and a full answer summary (your answer vs. the correct one)
- **Restart** — resets the timer, answers, question index, and score, and picks a fresh random set of questions
- **Local high score tracking** — your best score is saved in the browser (`localStorage`) and shown on the Start screen across visits
- **Fully responsive** — tested on desktop, tablet, and mobile breakpoints
- **Smooth screen transitions** — fade/slide animation between Start, Quiz, and Results
- **Adaptive header badge** — shortens its label on small screens (e.g., "Trivia Challenge" → "Trivia")

## Tech Stack

- **HTML5** — semantic structure
- **CSS3** — custom properties (design tokens), Flexbox/Grid layout, responsive breakpoints, transitions
- **Vanilla JavaScript** — no frameworks or libraries; all quiz logic, state management, and DOM rendering is hand-written
- **Git & GitHub** — version control
- Deployed via [GitHub Pages / Netlify / Vercel — update with your actual host]

## Project Structure

```
quiz-web-app/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── questionBank.js   # the 100-question pool
│   └── script.js         # state, rendering, timer, and event logic
├── assets/
│   └── images/
├── screenshots/
│   ├── start-screen.png
│   ├── quiz-screen.png
│   └── results-screen.png
└── README.md
```

## How to Run Locally

1. Clone the repository:
   ```
   git clone <your-repo-url>
   cd quiz-web-app
   ```
2. Open `index.html` directly in a browser, **or** for the best experience (so relative script paths behave exactly as in production), serve it with a simple local server — e.g., the VS Code "Live Server" extension, or:
   ```
   npx serve .
   ```
3. No build step, no dependencies to install — it's plain HTML/CSS/JS.

## Live Demo

(https://ali-eng-git.github.io/quiz-web-app/)

## Design Credits

The visual design (neo-brutalist style: thick borders, hard offset shadows, flat accent colors) was mocked up with Google Stitch as a visual reference, then hand-built in HTML and CSS. No generated code was used directly — all markup, styling, and logic were written manually.

## Notes

- The question bank currently holds 100 questions across 10 categories (Geography, Pop Culture, Space & Science, Technology, Food & Drink, History, Nature, Music, Literature, Art & Design). The number of questions shown per round is configurable via the `QUESTIONS_PER_ROUND` constant in `script.js`.
- High scores are stored per-browser via `localStorage` and are not synced across devices.