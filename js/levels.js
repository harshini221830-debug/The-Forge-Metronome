/* =========================================
   The Forge Metronome - Phase 12 Levels
   Level Manager, Progression & localStorage
   ========================================= */

const PROGRESS_KEY = 'forge_metronome_progress';

const LEVELS = [
    {
        id: 1,
        name: 'The First Foundry',
        difficulty: 'Easy',
        spawn: { x: 145, y: 390 },
        platforms: [
            { x: 90,  y: 390, w: 170, h: 18 },
            { x: 380, y: 330, w: 200, h: 18 },
            { x: 690, y: 380, w: 180, h: 18 },
            { x: 220, y: 245, w: 140, h: 16 },
            { x: 580, y: 230, w: 150, h: 16 }
        ],
        slagZones: [
            { x: 275, w: 95 },
            { x: 575, w: 110 }
        ],
        exitPortal: { x: 655, y: 196, radius: 24 }
    },
    {
        id: 2,
        name: 'The Shifting Furnace',
        difficulty: 'Medium',
        spawn: { x: 110, y: 400 },
        platforms: [
            { x: 50,  y: 400, w: 130, h: 18 },
            { x: 240, y: 360, w: 130, h: 18, moveAxis: 'x', range: 65, speed: 0.002 },
            { x: 480, y: 290, w: 120, h: 18, moveAxis: 'y', range: 55, speed: 0.0022 },
            { x: 650, y: 230, w: 120, h: 16, moveAxis: 'x', range: 45, speed: 0.0025 },
            { x: 810, y: 200, w: 110, h: 16 }
        ],
        slagZones: [
            { x: 195, w: 160 },
            { x: 410, w: 160 },
            { x: 630, w: 150 }
        ],
        exitPortal: { x: 865, y: 166, radius: 24 }
    },
    {
        id: 3,
        name: 'The Molten Bridge',
        difficulty: 'Medium',
        spawn: { x: 95, y: 400 },
        platforms: [
            { x: 40,  y: 400, w: 120, h: 18 },
            { x: 210, y: 360, w: 120, h: 16, blinkCycleMs: 2600, visibleMs: 1700 },
            { x: 390, y: 320, w: 120, h: 16, blinkCycleMs: 2600, visibleMs: 1700 },
            { x: 570, y: 280, w: 120, h: 16 },
            { x: 750, y: 240, w: 140, h: 16 }
        ],
        slagZones: [
            { x: 180, w: 200 },
            { x: 400, w: 220 }
        ],
        switches: [
            { x: 630, y: 256, targetGateId: 'gate3' }
        ],
        gates: [
            { id: 'gate3', x: 740, y: 150, w: 16, h: 90, isOpen: false }
        ],
        exitPortal: { x: 840, y: 206, radius: 24 }
    },
    {
        id: 4,
        name: 'The Gravity Chamber',
        difficulty: 'Hard',
        spawn: { x: 100, y: 400 },
        platforms: [
            { x: 40,  y: 400, w: 130, h: 18 },
            { x: 240, y: 330, w: 140, h: 18 },
            { x: 460, y: 260, w: 140, h: 18 },
            { x: 680, y: 200, w: 160, h: 18 }
        ],
        slagZones: [
            { x: 200, w: 180 },
            { x: 440, w: 180 }
        ],
        targets: [
            { id: 1, x: 310, y: 295, order: 1 },
            { id: 2, x: 530, y: 225, order: 2 }
        ],
        targetConfig: { requireSequence: true },
        exitPortal: { x: 780, y: 166, radius: 24 }
    },
    {
        id: 5,
        name: 'The Final Forge',
        difficulty: 'Expert',
        spawn: { x: 95, y: 400 },
        platforms: [
            { x: 40,  y: 400, w: 120, h: 18 },
            { x: 220, y: 350, w: 120, h: 18, moveAxis: 'x', range: 50, speed: 0.0024 },
            { x: 430, y: 290, w: 130, h: 18, moveAxis: 'y', range: 45, speed: 0.0024 },
            { x: 630, y: 240, w: 130, h: 16 },
            { x: 800, y: 200, w: 120, h: 16 }
        ],
        slagZones: [
            { x: 180, w: 180 },
            { x: 400, w: 200 },
            { x: 640, w: 160 }
        ],
        obstacles: [
            { x: 680, y: 170, w: 22, h: 48, moveAxis: 'y', range: 35, speed: 0.003 }
        ],
        gates: [
            { id: 'gate5', x: 785, y: 110, w: 16, h: 90, beatToggle: true }
        ],
        targets: [
            { id: 1, x: 280, y: 315, order: 1 },
            { id: 2, x: 695, y: 205, order: 2 }
        ],
        exitPortal: { x: 865, y: 166, radius: 24 }
    }
];

let currentLevelIndex = 0;
let isLevelComplete = false;

let progress = loadProgress();

function loadProgress() {
    try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            return {
                unlockedLevel: Math.max(1, parsed.unlockedLevel || 1),
                completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : []
            };
        }
    } catch (e) {
        // Fallback if localStorage is unavailable
    }
    return { unlockedLevel: 1, completedLevels: [] };
}

function saveProgress() {
    try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch (e) {
        // Ignore storage errors
    }
}

function markLevelCompleted(levelId) {
    if (!progress.completedLevels.includes(levelId)) {
        progress.completedLevels.push(levelId);
    }
    if (levelId >= progress.unlockedLevel && levelId < LEVELS.length) {
        progress.unlockedLevel = levelId + 1;
    }
    saveProgress();
}

const levelCompleteScreen = document.getElementById('level-complete-screen');
const completeLevelNameEl = document.getElementById('complete-level-name');
const nextLevelBtn = document.getElementById('next-level-btn');
const replayLevelBtn = document.getElementById('replay-level-btn');
const completeLevelsBtn = document.getElementById('complete-levels-btn');

const levelSelectScreen = document.getElementById('level-select-screen');
const levelListEl = document.getElementById('level-list');
const openLevelsBtn = document.getElementById('open-levels-btn');
const closeLevelsBtn = document.getElementById('close-levels-btn');

function renderLevelSelect() {
    if (!levelListEl) return;
    levelListEl.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
        const isUnlocked = lvl.id <= progress.unlockedLevel;
        const isCompleted = progress.completedLevels.includes(lvl.id);

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `level-card ${isUnlocked ? 'unlocked' : 'locked'} ${isCompleted ? 'completed' : ''}`;
        card.disabled = !isUnlocked;

        const statusText = isCompleted ? 'COMPLETED' : (isUnlocked ? 'UNLOCKED' : 'LOCKED');
        card.innerHTML = `
            <span class="lvl-num">LEVEL ${lvl.id}</span>
            <span class="lvl-name">${lvl.name}</span>
            <span class="lvl-meta">${lvl.difficulty} • ${statusText}</span>
        `;

        if (isUnlocked) {
            card.addEventListener('click', () => {
                if (lvl.platforms.length === 0) {
                    // Level 2+ gameplay will be built in future phases
                    loadLevel(0);
                } else {
                    loadLevel(idx);
                }
                if (levelSelectScreen) levelSelectScreen.classList.add('hidden');
                if (typeof handleStartGame === 'function') handleStartGame();
            });
        }

        levelListEl.appendChild(card);
    });
}

function loadLevel(index) {
    const level = LEVELS[index] || LEVELS[0];
    currentLevelIndex = index;
    isLevelComplete = false;

    if (levelCompleteScreen) levelCompleteScreen.classList.add('hidden');

    if (typeof platforms !== 'undefined') {
        platforms.length = 0;
        level.platforms.forEach((p) => platforms.push({ ...p, originX: p.x, originY: p.y, dx: 0, dy: 0 }));
    }
    if (typeof slagZones !== 'undefined') {
        slagZones.length = 0;
        level.slagZones.forEach((z) => slagZones.push({ ...z }));
    }
    if (typeof PLAYER_SPAWN !== 'undefined') {
        PLAYER_SPAWN.x = level.spawn.x;
        PLAYER_SPAWN.y = level.spawn.y;
    }
    if (typeof loadTargets === 'function') {
        loadTargets(level.targets || [], level.targetConfig || {});
    }
    if (typeof loadMechanics === 'function') {
        loadMechanics(level);
    }
    if (typeof gameState !== 'undefined') {
        gameState.level = level.id;
        gameState.levelName = level.name;
        if (typeof updateHUD === 'function') updateHUD();
    }
}

function drawExitPortal(ctx, time) {
    const level = LEVELS[currentLevelIndex];
    if (!level || !level.exitPortal) return;

    const { x, y, radius } = level.exitPortal;
    const pulse = 0.85 + Math.sin(time * 0.006) * 0.15;

    ctx.save();
    const glow = ctx.createRadialGradient(x, y, 4, x, y, radius * 1.6);
    glow.addColorStop(0, `rgba(255, 224, 130, ${0.85 * pulse})`);
    glow.addColorStop(0.5, `rgba(255, 140, 43, ${0.45 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 106, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffe082';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.75 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffe082';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', x, y - radius - 6);
    ctx.restore();
}

function checkExitPortal(playerObj) {
    if (isLevelComplete || playerObj.isGameOver) return;
    if (typeof areAllTargetsActive === 'function' && !areAllTargetsActive()) return;
    const level = LEVELS[currentLevelIndex];
    if (!level || !level.exitPortal) return;

    const { x, y, radius } = level.exitPortal;
    const playerCenterY = playerObj.y - playerObj.height / 2;
    const dist = Math.hypot(playerObj.x - x, playerCenterY - y);

    if (dist < radius + 12) {
        isLevelComplete = true;
        if (typeof playSFX === 'function') playSFX('complete');
        markLevelCompleted(level.id);
        renderLevelSelect();

        if (completeLevelNameEl) {
            completeLevelNameEl.textContent = level.id === 5
                ? 'VICTORY! You mastered all 5 levels of The Forge Metronome!'
                : `Level ${level.id}: ${level.name} (${level.difficulty}) — Completed!`;
        }
        if (levelCompleteScreen) {
            levelCompleteScreen.classList.remove('hidden');
        }
    }
}

// Button listeners
if (openLevelsBtn) {
    openLevelsBtn.addEventListener('click', () => {
        renderLevelSelect();
        if (levelSelectScreen) levelSelectScreen.classList.remove('hidden');
        openLevelsBtn.blur();
    });
}

if (closeLevelsBtn) {
    closeLevelsBtn.addEventListener('click', () => {
        if (levelSelectScreen) levelSelectScreen.classList.add('hidden');
        closeLevelsBtn.blur();
    });
}

if (replayLevelBtn) {
    replayLevelBtn.addEventListener('click', () => {
        loadLevel(currentLevelIndex);
        if (typeof resetPlayer === 'function') resetPlayer(LEVELS[currentLevelIndex].spawn);
        if (typeof resetRhythmStats === 'function') resetRhythmStats();
        if (typeof resetHUD === 'function') resetHUD();
        replayLevelBtn.blur();
    });
}

if (nextLevelBtn) {
    nextLevelBtn.addEventListener('click', () => {
        const nextIdx = currentLevelIndex + 1;
        if (nextIdx < LEVELS.length && LEVELS[nextIdx].platforms.length > 0 && LEVELS[nextIdx].id <= progress.unlockedLevel) {
            loadLevel(nextIdx);
            if (typeof resetPlayer === 'function') resetPlayer(LEVELS[nextIdx].spawn);
            if (typeof resetRhythmStats === 'function') resetRhythmStats();
            if (typeof resetHUD === 'function') resetHUD();
        } else {
            renderLevelSelect();
            if (levelCompleteScreen) levelCompleteScreen.classList.add('hidden');
            if (levelSelectScreen) levelSelectScreen.classList.remove('hidden');
        }
        nextLevelBtn.blur();
    });
}

if (completeLevelsBtn) {
    completeLevelsBtn.addEventListener('click', () => {
        renderLevelSelect();
        if (levelCompleteScreen) levelCompleteScreen.classList.add('hidden');
        if (levelSelectScreen) levelSelectScreen.classList.remove('hidden');
        completeLevelsBtn.blur();
    });
}

renderLevelSelect();
