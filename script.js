/* ==========================================================================
   Love Confession — script.js
   4-stage flow, toast, particles, audio toggle, confetti
   ========================================================================== */

/* ==================== CONFIG (edit these) ==================== */
const CONFIG = {
  name: "Alika",              // nama pacar / orang yang dituju
  sender: "Abdul Cowo mu Ekhmmm",              // nama pengirim
  date: "Hari yang mendung dan hujan ini",            // tanggal spesial
  message: "makasih udah ada di hidupku, makasih udah mau cerita ke aku, makasih udah mau curhat ke aku juga. maaf kalo selama ini aku sering bikin kamu sedih tapi aku sayang banget kok sama kamu ♡", // pesan surat
  closingMessage: "Selamat membaca surat kecil ini. Aku selalu di sini untuk kamu sayang. ♡", // pesan penutup
  colors: {
    primary: "#db2777",    // pink
    secondary: "#c084fc",  // purple
    accent: "#86efac",     // green
  },
};

/* ==================== State ==================== */
const STAGES = ["home", "letter", "question", "ending"];
let currentStageIndex = 0;
let audioCtx = null;
let musicOn = false;

/* ==================== DOM refs ==================== */
const pages = {
  home: document.getElementById("page-home"),
  letter: document.getElementById("page-letter"),
  question: document.getElementById("page-question"),
  ending: document.getElementById("page-ending"),
};

const progressText = document.getElementById("progress-text");
const progressCount = document.getElementById("progress-count");
const progressFill = document.getElementById("progress-fill");

const startButton = document.getElementById("start-button");
const replayTop = document.getElementById("replay-top");
const replayButton = document.getElementById("replay-button");
const envelopeButton = document.getElementById("envelope-button");
const toQuestion = document.getElementById("to-question");
const yesButton = document.getElementById("yes-button");
const noButton = document.getElementById("no-button");
const toEnding = document.getElementById("to-ending");

const letterBody = document.getElementById("letter-body");
const letterCard = document.getElementById("letter-card");
const envelopeHint = document.getElementById("envelope-hint");

const answerResult = document.getElementById("answer-result");
const resultEmoji = document.getElementById("result-emoji");
const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");

const endingSignoff = document.getElementById("ending-signoff");

const toastEl = document.getElementById("toast");
const particleLayer = document.getElementById("particle-layer");
const musicToggle = document.getElementById("music-toggle");

const recipientNameEl = document.querySelector(".recipient-name");
const senderNameEl = document.querySelector(".sender-name");
const dateEl = document.querySelector(".special-date");

/* ==================== Init ==================== */
function init() {
  // Apply CONFIG values to DOM
  recipientNameEl.textContent = CONFIG.name;
  senderNameEl.textContent = CONFIG.sender;
  dateEl.textContent = CONFIG.date;
  letterBody.textContent = CONFIG.message;
  endingSignoff.textContent = CONFIG.closingMessage;

  updateProgress(0);

  // Event listeners (hanya jika elemen ada, biar tidak error di console)
  if (startButton) startButton.addEventListener("click", () => goToStage(1));
  if (replayTop) replayTop.addEventListener("click", () => restart());
  if (replayButton) replayButton.addEventListener("click", () => restart());
  if (envelopeButton) envelopeButton.addEventListener("click", openEnvelope);
  if (toQuestion) toQuestion.addEventListener("click", () => goToStage(2));
  if (yesButton) yesButton.addEventListener("click", () => answerQuestion(true));
  if (noButton) noButton.addEventListener("click", () => answerQuestion(false));
  if (toEnding) toEnding.addEventListener("click", () => goToStage(3));
  if (musicToggle) musicToggle.addEventListener("click", toggleMusic);

  // Mascot click easter egg
  const mascot = document.querySelector(".hero-mascot");
  if (mascot) {
    mascot.addEventListener("click", () => {
      showToast("psst... aku sini ♡");
      spawnParticles(14, ["#f472b6", "#c084fc", "#86efac"]);
    });
  }

  // Reveal hint after a short delay
  setTimeout(() => {
    if (envelopeHint) envelopeHint.style.opacity = "1";
  }, 900);
}
/* ==================== Navigation ==================== */
function goToStage(index) {
  if (index < 0 || index >= STAGES.length) return;

  // Exit current
  const currentId = STAGES[currentStageIndex];
  const currentPage = pages[currentId];
  if (currentPage) currentPage.classList.remove("is-active");

  // Enter next
  currentStageIndex = index;
  const nextId = STAGES[currentStageIndex];
  const nextPage = pages[nextId];
  if (nextPage) {
    nextPage.hidden = false;
    // small frame so transition renders
    requestAnimationFrame(() => {
      nextPage.classList.add("is-active");
    });
  }

  updateProgress(currentStageIndex);
  playClickTone();

  // Stage-specific effects
  if (nextId === "ending") {
    spawnConfetti();
  }
}

function updateProgress(index) {
  const total = STAGES.length;
  const percent = Math.round(((index + 1) / total) * 100);
  progressFill.style.width = `${percent}%`;

  const labels = ["cerita kecil kita", "surat rahasia", "pertanyaan penting", "tamat, tapi gemes"];
  progressText.textContent = labels[index] || "";
  progressCount.textContent = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
}

function restart() {
  // Hide all pages
  Object.values(pages).forEach((p) => {
    p.classList.remove("is-active");
    p.hidden = true;
  });

  currentStageIndex = 0;
  const home = pages.home;
  home.hidden = false;
  requestAnimationFrame(() => home.classList.add("is-active"));

  // Reset envelope
  if (envelopeButton) envelopeButton.classList.remove("opened");
  if (letterCard) letterCard.hidden = true;
  if (toQuestion) toQuestion.hidden = true;

  // Reset answer result
  if (answerResult) answerResult.hidden = true;

  updateProgress(0);
  playClickTone();
}
/* ==================== Stage: Letter / Envelope ==================== */
function openEnvelope() {
  if (!envelopeButton) return;
  if (envelopeButton.classList.contains("opened")) return;

  envelopeButton.classList.add("opened");
  playClickTone();

  // Reveal letter card after flap animation
  setTimeout(() => {
    if (letterCard) letterCard.hidden = false;
    if (toQuestion) toQuestion.hidden = false;
    showToast("surat terbuka ♡");
    spawnParticles(18, [CONFIG.colors.primary, CONFIG.colors.secondary]);
  }, 600);
}

/* ==================== Stage: Question ==================== */
function answerQuestion(yes) {
  playClickTone();

  const buttons = document.getElementById("answer-buttons");
  if (buttons) buttons.style.display = "none";

  if (answerResult) answerResult.hidden = false;

  if (yes) {
    resultEmoji.textContent = "💗";
    resultTitle.textContent = "yaaa, terima kasih ♡";
    resultMessage.textContent = `Hari ini jadi lebih indah karena kamu, ${CONFIG.name}.`;
    spawnConfetti();
    spawnParticles(26, ["#f472b6", "#c084fc", "#86efac", "#fff"]);
    showToast("jawaban terindah ♡");
  } else {
    resultEmoji.textContent = "😊";
    resultTitle.textContent = "dua-duanya valid kok ♡";
    resultMessage.textContent = "Terima kasih sudah jujur. Aku tetap menghargaimu.";
    spawnParticles(14, ["#c084fc", "#f472b6"]);
    showToast("terima kasih ya ♡");
  }

  // Shake the no button a bit if yes picked (cute easter egg)
  if (yes && noButton) {
    noButton.classList.add("pulse"); // reuse pulse for cute wobble
  }
}
/* ==================== Audio (simple synth tones) ==================== */
function ensureAudioCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine") {
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration);
}

function playClickTone() {
  if (!musicOn) return;
  playTone(900, 0.06);
  setTimeout(() => playTone(1100, 0.06), 40);
}

function toggleMusic() {
  musicOn = !musicOn;
  musicToggle.setAttribute("aria-pressed", String(musicOn));
  const label = musicToggle.querySelector("span");
  if (label) {
    label.textContent = musicOn ? "musik on" : "musik off";
  }
  showToast(musicOn ? "musik nyala ♪" : "musik mati");
  playTone(880, 0.1);
  setTimeout(() => {
    if (musicOn) playTone(1100, 0.1);
  }, 120);
}

/* ==================== Toast ==================== */
function showToast(message, duration = 2200) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, duration);
}

/* ==================== Particles ==================== */
function spawnParticles(count = 12, colors = null) {
  if (!particleLayer) return;
  const pal = colors || [CONFIG.colors.primary, CONFIG.colors.secondary, CONFIG.colors.accent];
  const width = particleLayer.clientWidth || window.innerWidth;
  const height = particleLayer.clientHeight || window.innerHeight;

  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    const color = pal[Math.floor(Math.random() * pal.length)];
    const size = Math.random() * 6 + 4;
    const startX = Math.random() * width;
    const startY = Math.random() * height;
    const endX = startX + (Math.random() - 0.5) * 120;
    const endY = startY - (Math.random() * 60 + 20);
    const rot = Math.random() * 360;
    const endRot = rot + (Math.random() - 0.5) * 180;
    const dur = Math.random() * 0.8 + 0.6;

    p.style.left = `${startX}px`;
    p.style.top = `${startY}px`;
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.background = color;
    p.style.opacity = 0.85;
    p.style.position = "absolute";
    p.style.borderRadius = "50%";
    p.style.pointerEvents = "none";
    p.style.transform = `translate(0,0) rotate(${rot}deg)`;

    particleLayer.appendChild(p);

    // Animate via Web Animations API
    const anim = p.animate(
      [
        { transform: `translate(0,0) rotate(${rot}deg)`, opacity: 0.85 },
        { transform: `translate(${endX - startX}px, ${endY - startY}px) rotate(${endRot}deg)`, opacity: 0 },
      ],
      { duration: dur * 1000, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );

    anim.onfinish = () => {
      p.remove();
    };
  }
}

/* ==================== Confetti ==================== */
function spawnConfetti() {
  const count = window.innerWidth < 600 ? 40 : 70;
  const colors = [CONFIG.colors.primary, CONFIG.colors.secondary, "#fbbf24", "#86efac", "#fff"];
  spawnParticles(count, colors);
}

/* ==================== Boot ==================== */
document.addEventListener("DOMContentLoaded", init);
