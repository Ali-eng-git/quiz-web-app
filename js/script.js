// script.js

// 1. STATE - the single source of truth
const state = {
  currentQuestion: 0,
  score: 0,
  answers: [],        // stores user's chosen index per question, or null
  timeLeft: 300,       // seconds
  timerId: null
};

// 2. DOM REFERENCES - grab elements once, reuse them
const screens = {
  start: document.getElementById("start-screen"),
  quiz: document.getElementById("quiz-screen"),
  results: document.getElementById("results-screen")
};

const startBtn = document.getElementById("start-btn");
const questionText = document.getElementById("question-text");
const optionsList = document.getElementById("options-list");
const progressText = document.getElementById("progress-text");
const timerDisplay = document.getElementById("timer-display");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");

// 3. SCREEN SWITCHING
function showScreen(name) {
  Object.values(screens).forEach(s => s.hidden = true);
  screens[name].hidden = false;
}

// 4. RENDER FUNCTIONS - read state, update the DOM
function renderQuestion() {
  const q = quizQuestions[state.currentQuestion];
  questionText.textContent = q.question;
  progressText.textContent = `Question ${state.currentQuestion + 1} of ${quizQuestions.length}`;

  optionsList.innerHTML = ""; // clear old options
  q.options.forEach((optionText, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = optionText;
    btn.className = "option-btn";
    if (state.answers[state.currentQuestion] === index) {
      btn.classList.add("selected");
    }
    btn.addEventListener("click", () => selectAnswer(index));
    li.appendChild(btn);
    optionsList.appendChild(li);
  });
}

function selectAnswer(index) {
  state.answers[state.currentQuestion] = index;
  renderQuestion(); // redraw to show the "selected" state
}

function renderTimer() {
  const minutes = Math.floor(state.timeLeft / 60).toString().padStart(2, "0");
  const seconds = (state.timeLeft % 60).toString().padStart(2, "0");
  timerDisplay.textContent = `${minutes}:${seconds}`;
}

// 5. TIMER LOGIC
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

// 6. NAVIGATION
function goNext() {
  if (state.currentQuestion < quizQuestions.length - 1) {
    state.currentQuestion++;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

// 7. SCORING
function finishQuiz() {
  clearInterval(state.timerId);
  let correct = 0, incorrect = 0, unanswered = 0;

  quizQuestions.forEach((q, i) => {
    const given = state.answers[i];
    if (given === undefined || given === null) unanswered++;
    else if (given === q.correctIndex) correct++;
    else incorrect++;
  });

  renderResults(correct, incorrect, unanswered);
  showScreen("results");
}

function renderResults(correct, incorrect, unanswered) {
  const percentage = Math.round((correct / quizQuestions.length) * 100);
  document.getElementById("score-percent").textContent = `${percentage}%`;
  document.getElementById("stat-correct").textContent = correct;
  document.getElementById("stat-incorrect").textContent = incorrect;
  document.getElementById("stat-unanswered").textContent = unanswered;
}

// 8. RESET
function resetQuiz() {
  state.currentQuestion = 0;
  state.score = 0;
  state.answers = [];
  state.timeLeft = 300;
  clearInterval(state.timerId);
}

// 9. EVENT WIRING - the entry point
startBtn.addEventListener("click", () => {
  resetQuiz();
  showScreen("quiz");
  renderQuestion();
  renderTimer();
  startTimer();
});

nextBtn.addEventListener("click", goNext);
restartBtn.addEventListener("click", () => {
  resetQuiz();
  showScreen("start");
});