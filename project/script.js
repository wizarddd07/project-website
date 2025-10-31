const clickBtn = document.getElementById('clickBtn');
const currentCPS = document.getElementById('currentCPS');
const bestCPS = document.getElementById('bestCPS');
const timeLeftEl = document.getElementById('timeLeft');
const progressFill = document.querySelector('.progress-ring__fill');
const rankingList = document.getElementById('rankingList');
const resetBtn = document.getElementById('resetBtn');

const TIME = 5;
const CIRCUMFERENCE = 452;

let clicks = 0;
let startTime = 0;
let timer = null;
let isRunning = false;
let playerName = '';

let bestScore = parseFloat(localStorage.getItem('bestCPS') || '0');
let rankings = JSON.parse(localStorage.getItem('cpsRankings') || '[]');

bestCPS.textContent = bestScore.toFixed(2);
updateLeaderboard();

if (!localStorage.getItem('playerName')) {
  const name = prompt("Enter your name:", "Player");
  playerName = name && name.trim() ? name.trim() : "Anonymous";
  localStorage.setItem('playerName', playerName);
} else {
  playerName = localStorage.getItem('playerName');
}

function addRipple(e) {
  const rect = clickBtn.getBoundingClientRect();
  const size = rect.width;
  const x = e.clientX - rect.left - size / 2;
  const y = e.clientY - rect.top - size / 2;

  const ripple = document.createElement('span');
  ripple.classList.add('ripple');
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  clickBtn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
}

function updateCPS() {
  const elapsed = (Date.now() - startTime) / 1000;
  const cps = elapsed > 0 ? (clicks / elapsed).toFixed(2) : '0.00';
  currentCPS.textContent = cps;
}

function startTest() {
  if (isRunning) return;
  isRunning = true;
  clicks = 0;
  startTime = Date.now();
  clickBtn.textContent = 'GO!';
  clickBtn.classList.add('pulse');
  progressFill.style.strokeDashoffset = 0;

  let timeLeft = TIME;
  timeLeftEl.textContent = timeLeft;

  timer = setInterval(() => {
    timeLeft--;
    timeLeftEl.textContent = timeLeft;
    const offset = CIRCUMFERENCE * (timeLeft / TIME);
    progressFill.style.strokeDashoffset = offset;

    if (timeLeft <= 0) {
      endTest();
    }
  }, 1000);
}

function endTest() {
  clearInterval(timer);
  timer = null;
  isRunning = false;
  clickBtn.textContent = 'DONE';
  clickBtn.disabled = true;
  clickBtn.classList.remove('pulse');

  const finalCPS = parseFloat(currentCPS.textContent);
  saveToLeaderboard(finalCPS);

  if (finalCPS > bestScore) {
    bestScore = finalCPS;
    bestCPS.textContent = bestScore.toFixed(2);
    localStorage.setItem('bestCPS', bestScore);
  }
}

function saveToLeaderboard(score) {
  const entry = {
    name: playerName,
    score: score.toFixed(2),
    date: new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  };

  rankings.push(entry);
  rankings.sort((a, b) => parseFloat(b.score) - parseFloat(a.score));
  rankings = rankings.slice(0, 5);
  localStorage.setItem('cpsRankings', JSON.stringify(rankings));
  updateLeaderboard();
}

function updateLeaderboard() {
  rankingList.innerHTML = '';
  if (rankings.length === 0) {
    rankingList.innerHTML = '<li class="placeholder">No records yet. Be the first!</li>';
    return;
  }
  rankings.forEach((r, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<span><strong>${r.name}</strong></span><span><strong>${r.score}</strong> CPS</span><small>${r.date}</small>`;
    rankingList.appendChild(li);
  });
}

clickBtn.addEventListener('click', (e) => {
  if (!isRunning) startTest();
  clicks++;
  addRipple(e);
  updateCPS();
});

resetBtn.addEventListener('click', () => {
  clearInterval(timer);
  timer = null;
  isRunning = false;
  clicks = 0;
  clickBtn.disabled = false;
  clickBtn.textContent = 'START';
  clickBtn.classList.remove('pulse');
  currentCPS.textContent = '0.00';
  timeLeftEl.textContent = '5';
  progressFill.style.strokeDashoffset = CIRCUMFERENCE;
});