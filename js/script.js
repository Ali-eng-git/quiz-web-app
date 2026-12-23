// 1. STATE
const state = {
  quizQuestions: [], // the random 10 picked for this attempt
  currentQuestion: 0,
  answers: [],
  timeLeft: 300,
  timerId: null,
};

// 2. DOM REFERENCES
const screens = {
  start: document.getElementById("start-screen"),
  quiz: document.getElementById("quiz-screen"),
  results: document.getElementById("results-screen"),
};

const startBtn = document.getElementById("start-button");
const questionText = document.getElementById("question-text");
const questionTopic = document.getElementById("question-topic");
const optionsList = document.getElementById("options-list");
const progressText = document.getElementById("question-counter");
const progressFill = document.getElementById("progress-fill");
const timerDisplay = document.getElementById("timer-display");
const nextBtn = document.getElementById("btn-next");
const nextBtnLabel = document.getElementById("btn-next-label");
const prevBtn = document.getElementById("btn-prev");
const restartBtn = document.getElementById("restart-button");

const remarkEl = document.getElementById("results-remark");

const statusBadge = document.getElementById("status-badge");
const badgeFull = statusBadge.querySelector(".badge-status__full");
const badgeShort = statusBadge.querySelector(".badge-status__short");
const timerBadge = document.getElementById("timer-badge")

const badgeText = {
  start: { full: "Trivia Challenge", short: "Trivia" },
  quiz: { full: "Live Round", short: "Live" },
  results: { full: "Results", short: "Results" },
};

function updateBadge(screenName) {
  badgeFull.textContent = badgeText[screenName].full;
  badgeShort.textContent = badgeText[screenName].short;
}

const QUESTIONS_PER_ROUND = 10;
const ROUND_TIME_SECONDS = 300;

// 3. HELPERS: shuffle + pick random subset (Fisher-Yates)
function shuffleArray(array) {
  const result = [...array]; // don't mutate the original bank
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getRandomQuestions(bank, count) {
  return shuffleArray(bank).slice(0, count);
}

// 4. SCREEN SWITCHING
function showScreen(name) {
  updateBadge(name);

  const current = Object.values(screens).find((s) => !s.hidden);
  const next = screens[name];

  if (current === next) return; // already showing it, do nothing

  // fade the current screen out first (if one is showing)
  if (current) {
    current.classList.add("screen--hidden");
    setTimeout(() => {
      current.hidden = true;
      current.classList.remove("screen--hidden");
      revealNext();
    }, 250); // matches the CSS transition duration
  } else {
    revealNext();
  }

  function revealNext() {
    next.hidden = false;
     window.scrollTo({ top: 0, behavior: "instant" })
    next.classList.add("screen--hidden"); // start invisible
    // force the browser to register the starting state before transitioning
    requestAnimationFrame(() => {
      next.classList.remove("screen--hidden");
    });
  }
}

// 5. RENDER: QUESTION
function renderQuestion() {
  const q = state.quizQuestions[state.currentQuestion];
  const total = state.quizQuestions.length;

  questionText.textContent = q.question;
  questionTopic.textContent = q.category;
  progressText.textContent = `Question ${state.currentQuestion + 1} of ${total}`;
  progressFill.style.width = `${((state.currentQuestion + 1) / total) * 100}%`;

  optionsList.innerHTML = "";
  const letters = ["A", "B", "C", "D"];

  q.options.forEach((optionText, index) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-card";
    btn.dataset.index = index;

    const letter = document.createElement("span");
    letter.className = "option-letter";
    letter.textContent = letters[index];

    const text = document.createElement("span");
    text.className = "option-text";
    text.textContent = optionText;

    btn.append(letter, text);

    if (state.answers[state.currentQuestion] === index) {
      btn.classList.add("option-card--selected");
    }

    btn.addEventListener("click", () => selectAnswer(index));
    optionsList.appendChild(btn);
  });

  // previous/next button state
  prevBtn.disabled = state.currentQuestion === 0;

  const isLastQuestion = state.currentQuestion === total - 1;
  nextBtnLabel.textContent = isLastQuestion ? "Finish" : "Next";
  nextBtn.classList.toggle("button-primary--finish", isLastQuestion);
}

function selectAnswer(index) {
  state.answers[state.currentQuestion] = index;
  renderQuestion();
}

// 6. TIMER
function renderTimer() {
  const minutes = Math.floor(state.timeLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (state.timeLeft % 60).toString().padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${seconds}`;
   if (state.timeLeft <= 30) {
    timerBadge.classList.add("timer--urgent");
  } else {
    timerBadge.classList.remove("timer--urgent");
  }
}

function startTimer() {
  state.timerId = setInterval(() => {
    state.timeLeft--;
    renderTimer();
    if (state.timeLeft <= 0) {
      clearInterval(state.timerId);
      finishQuiz();
    }
  }, 1000);
}

// 7. NAVIGATION
function goNext() {
  if (state.currentQuestion < state.quizQuestions.length - 1) {
    state.currentQuestion++;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

function goBack() {
  if (state.currentQuestion > 0) {
    state.currentQuestion--;
    renderQuestion();
  }
}

function getRemark(percentage) {
  if (percentage === 100) return "Perfect score!";
  if (percentage >= 80) return "Excellent work!";
  if (percentage >= 60) return "Nice work!";
  if (percentage >= 40) return "Not bad — keep practicing!";
  if (percentage >= 20) return "Room to grow!";
  return "Better luck next time!";
}

// 8. SCORING + RESULTS
function finishQuiz() {
  clearInterval(state.timerId);

  let correct = 0,
    incorrect = 0,
    unanswered = 0;
  state.quizQuestions.forEach((q, i) => {
    const given = state.answers[i];
    if (given === undefined || given === null) unanswered++;
    else if (given === q.correctIndex) correct++;
    else incorrect++;
  });

  renderResults(correct, incorrect, unanswered);
  showScreen("results");
}

function renderResults(correct, incorrect, unanswered) {
  const total = state.quizQuestions.length;
  const percentage = Math.round((correct / total) * 100);

  document.getElementById("score-percent").textContent = `${percentage}%`;
  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-correct").textContent = correct;
  document.getElementById("stat-incorrect").textContent = incorrect;
  document.getElementById("stat-unanswered").textContent = unanswered;
  remarkEl.textContent = getRemark(percentage);
  const minutes = Math.floor(state.timeLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (state.timeLeft % 60).toString().padStart(2, "0");
  document.getElementById("time-remaining").textContent =
    `${minutes}:${seconds}`;

  renderAnswerSummary();
}

function renderAnswerSummary() {
  const container = document.getElementById("answer-summary");
  container.innerHTML = "";

  state.quizQuestions.forEach((q, i) => {
    const given = state.answers[i];
    let status, answerLabel, iconPath;

    if (given === undefined || given === null) {
      status = "unanswered";
      answerLabel = "Unanswered";
      iconPath = "M19,13H5V11H19V13Z"; // dash icon
    } else if (given === q.correctIndex) {
      status = "correct";
      answerLabel = q.options[q.correctIndex];
      iconPath = "M9,16.17L4.83,12l-1.42,1.41L9,19 21,7l-1.41-1.41L9,16.17z"; // check icon
    } else {
      status = "incorrect";
      answerLabel = `Correct: ${q.options[q.correctIndex]}`;
      iconPath =
        "M19,6.41L17.59,5 12,10.59 6.41,5 5,6.41 10.59,12 5,17.59 6.41,19 12,13.41 17.59,19 19,17.59 13.41,12z"; // x icon
    }

    const row = document.createElement("div");
    row.className = "answer-row";

    row.innerHTML = `
      <div class="answer-row__left">
        <span class="answer-row__icon answer-row__icon--${status}">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <path d="${iconPath}"/>
          </svg>
        </span>
        <span class="answer-row__question">${i + 1}. ${q.question}</span>
      </div>
      <span class="answer-row__answer${status === "incorrect" ? " answer-row__answer--wrong" : ""}">${answerLabel}</span>
    `;

    container.appendChild(row);
  });
}

// 9. RESET / START
function startQuiz() {
  state.quizQuestions = getRandomQuestions(questionBank, QUESTIONS_PER_ROUND);
  state.currentQuestion = 0;
  state.answers = [];
  state.timeLeft = ROUND_TIME_SECONDS;
  clearInterval(state.timerId);

  showScreen("quiz");
  renderQuestion();
  renderTimer();
  startTimer();
}

// 10. EVENT WIRING
startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", goNext);
prevBtn.addEventListener("click", goBack);
restartBtn.addEventListener("click", () => {
  clearInterval(state.timerId);
  showScreen("start");
  const highScore = getHighScore()
  if (highScore > 0) {
    renderHighScoreBadge()
  }
});

// ===== HIGH SCORE (localStorage) =====
const HIGH_SCORE_KEY = "brainrush-high-score";

const highScoreBadge = document.getElementById("high-score-badge");
const highScoreValue = document.getElementById("high-score-value");

function getHighScore() {
  try {
    const stored = localStorage.getItem(HIGH_SCORE_KEY);
    return stored ? parseInt(stored, 10) : null;
  } catch (err) {
    console.warn("localStorage unavailable, high score won't persist:", err);
    return null;
  }
}

function setHighScore(percentage) {
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(percentage));
  } catch (err) {
    console.warn("localStorage unavailable, high score won't persist:", err);
  }
}

function renderHighScoreBadge() {
  const best = getHighScore();
  if (best === null) {
    highScoreBadge.hidden = true;
    return;
  }
  highScoreValue.textContent = best;
  highScoreBadge.hidden = false;
}

function maybeUpdateHighScore(percentage) {
  const best = getHighScore();
  const isFirstScore = best === null;
  const isImprovement = !isFirstScore && percentage > best;

  if (isFirstScore || isImprovement) {
    setHighScore(percentage);
  }

  // only call it a "new high score" worth celebrating if it's actually > 0
  return percentage > 0 && (isFirstScore || isImprovement);
}

function renderResults(correct, incorrect, unanswered) {
  const total = state.quizQuestions.length;
  const percentage = Math.round((correct / total) * 100);

  document.getElementById("score-percent").textContent = `${percentage}%`;
  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-correct").textContent = correct;
  document.getElementById("stat-incorrect").textContent = incorrect;
  document.getElementById("stat-unanswered").textContent = unanswered;

  const isNewRecord = maybeUpdateHighScore(percentage); // add this
  remarkEl.textContent = isNewRecord
    ? "New high score! 🎉"
    : getRemark(percentage); // modify this line

  const minutes = Math.floor(state.timeLeft / 60).toString().padStart(2, "0");
  const seconds = (state.timeLeft % 60).toString().padStart(2, "0");
  document.getElementById("time-remaining").textContent = `${minutes}:${seconds}`;

  renderAnswerSummary();
}

// at the bottom of script.js, after all function definitions
renderHighScoreBadge();
