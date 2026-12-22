/* =========================================
   The Forge Metronome - Phase 11 Levels
   Level 1: The First Foundry & Exit Portal
   ========================================= */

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
    }
];

let currentLevelIndex = 0;
let isLevelComplete = false;

const levelCompleteScreen = document.getElementById('level-complete-screen');
const completeLevelNameEl = document.getElementById('complete-level-name');
const nextLevelBtn = document.getElementById('next-level-btn');

function loadLevel(index) {
    const level = LEVELS[index] || LEVELS[0];
    currentLevelIndex = index;
    isLevelComplete = false;

    if (levelCompleteScreen) levelCompleteScreen.classList.add('hidden');

    // Update platforms, hazards, and spawn
    if (typeof platforms !== 'undefined') {
        platforms.length = 0;
        level.platforms.forEach((p) => platforms.push({ ...p }));
    }
    if (typeof slagZones !== 'undefined') {
        slagZones.length = 0;
        level.slagZones.forEach((z) => slagZones.push({ ...z }));
    }
    if (typeof PLAYER_SPAWN !== 'undefined') {
        PLAYER_SPAWN.x = level.spawn.x;
        PLAYER_SPAWN.y = level.spawn.y;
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

    // Outer bronze/amber glow
    const glow = ctx.createRadialGradient(x, y, 4, x, y, radius * 1.6);
    glow.addColorStop(0, `rgba(255, 224, 130, ${0.85 * pulse})`);
    glow.addColorStop(0.5, `rgba(255, 140, 43, ${0.45 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 106, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Portal ring
    ctx.strokeStyle = '#ffe082';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.75 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    // Label
    ctx.fillStyle = '#ffe082';
    ctx.font = 'bold 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', x, y - radius - 6);

    ctx.restore();
}

function checkExitPortal(playerObj) {
    if (isLevelComplete || playerObj.isGameOver) return;
    const level = LEVELS[currentLevelIndex];
    if (!level || !level.exitPortal) return;

    const { x, y, radius } = level.exitPortal;
    const playerCenterY = playerObj.y - playerObj.height / 2;
    const dx = playerObj.x - x;
    const dy = playerCenterY - y;
    const dist = Math.hypot(dx, dy);

    if (dist < radius + 12) {
        isLevelComplete = true;
        if (completeLevelNameEl) {
            completeLevelNameEl.textContent = `Level ${level.id}: ${level.name} (${level.difficulty})`;
        }
        if (levelCompleteScreen) {
            levelCompleteScreen.classList.remove('hidden');
        }
    }
}

if (nextLevelBtn) {
    nextLevelBtn.addEventListener('click', () => {
        // Level 2 will be added in Phase 12; replay Level 1 cleanly for now
        loadLevel(0);
        if (typeof resetPlayer === 'function') resetPlayer(LEVELS[0].spawn);
        if (typeof resetRhythmStats === 'function') resetRhythmStats();
        if (typeof resetHUD === 'function') resetHUD();
        nextLevelBtn.blur();
    });
}
