/* =========================================
   The Forge Metronome - Phase 10 HUD System
   Hearts, Level, Score, Items & Pause/Resume
   ========================================= */

const gameState = {
    level: 1,
    levelName: 'The Iron Foundry',
    score: 0,
    collectedItems: 0,
    isPaused: false
};

const levelDisplayEl = document.getElementById('level-display');
const livesHeartsEl = document.getElementById('lives-hearts');
const scoreValueEl = document.getElementById('score-value');
const itemsValueEl = document.getElementById('items-value');
const gamePauseBtn = document.getElementById('game-pause-btn');
const pauseScreenEl = document.getElementById('pause-screen');
const resumeBtn = document.getElementById('resume-btn');

function updateHUD() {
    if (levelDisplayEl) {
        levelDisplayEl.textContent = `LVL ${gameState.level}: ${gameState.levelName}`;
    }
    if (scoreValueEl) {
        scoreValueEl.textContent = `SCORE: ${gameState.score}`;
    }
    if (itemsValueEl) {
        itemsValueEl.textContent = `ITEMS: ${gameState.collectedItems}`;
    }
    if (livesHeartsEl && typeof player !== 'undefined') {
        const hearts = livesHeartsEl.querySelectorAll('.heart');
        hearts.forEach((heart, idx) => {
            if (idx < player.lives) {
                heart.classList.add('active');
                heart.classList.remove('lost');
            } else {
                heart.classList.remove('active');
                heart.classList.add('lost');
            }
        });
    }
}

function addScore(points) {
    gameState.score += points;
    updateHUD();
}

function resetHUD() {
    gameState.score = 0;
    gameState.collectedItems = 0;
    gameState.isPaused = false;
    if (pauseScreenEl) pauseScreenEl.classList.add('hidden');
    updateHUD();
}

function togglePause() {
    if (typeof player !== 'undefined' && player.isGameOver) return;
    gameState.isPaused = !gameState.isPaused;
    if (pauseScreenEl) {
        pauseScreenEl.classList.toggle('hidden', !gameState.isPaused);
    }
    if (gamePauseBtn) {
        gamePauseBtn.textContent = gameState.isPaused ? 'Resume' : 'Pause Game';
        gamePauseBtn.blur();
    }
    if (resumeBtn) resumeBtn.blur();
}

if (gamePauseBtn) gamePauseBtn.addEventListener('click', togglePause);
if (resumeBtn) resumeBtn.addEventListener('click', togglePause);

updateHUD();
