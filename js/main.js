/* =========================================
   The Forge Metronome - Phase 2 Main Script
   Foundry Environment & Atmospheric Effects
   ========================================= */

// 1. Get references to DOM elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const titleScreen = document.getElementById('title-screen');
const startBtn = document.getElementById('start-btn');

const WIDTH = canvas.width;   // 960
const HEIGHT = canvas.height; // 540

// Track whether the user has clicked Start Game
let isStarted = false;

// Particle Data
const EMBER_COUNT = 40;
const embers = Array.from({ length: EMBER_COUNT }, () => createEmber(true));

const SMOKE_COUNT = 12;
const smokeWisps = Array.from({ length: SMOKE_COUNT }, () => createSmokeWisp(true));

// Stationary visual-only platforms moved to js/platforms.js

function createEmber(randomY = false) {
    return {
        x: Math.random() * WIDTH,
        y: randomY ? Math.random() * HEIGHT : HEIGHT - 15 - Math.random() * 25,
        radius: 1.2 + Math.random() * 2.2,
        speedY: 0.4 + Math.random() * 0.9,
        swayAmp: 0.3 + Math.random() * 0.7,
        swayFreq: 0.002 + Math.random() * 0.003,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.6
    };
}

function createSmokeWisp(randomY = false) {
    return {
        x: 120 + Math.random() * (WIDTH - 240),
        y: randomY ? Math.random() * HEIGHT : HEIGHT - 40,
        radius: 18 + Math.random() * 28,
        speedY: 0.25 + Math.random() * 0.35,
        alpha: 0.04 + Math.random() * 0.06
    };
}

// 3. Background & Structural Layers
function drawBackgroundLayer() {
    // Deep charcoal foundry backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    bgGrad.addColorStop(0, '#110d0b');
    bgGrad.addColorStop(0.6, '#1a1411');
    bgGrad.addColorStop(1, '#24150e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Distant iron wall panels
    ctx.fillStyle = '#161210';
    for (let x = 0; x < WIDTH; x += 120) {
        ctx.fillRect(x + 4, 0, 112, HEIGHT - 40);
    }

    // Distant vertical support beams
    ctx.fillStyle = '#1e1916';
    const pillarPositions = [60, 290, 520, 760, 900];
    pillarPositions.forEach((px) => {
        ctx.fillRect(px, 0, 26, HEIGHT);
        ctx.fillStyle = '#2b231e';
        ctx.fillRect(px + 4, 0, 4, HEIGHT);
        ctx.fillStyle = '#1e1916';
    });

    // Overhead horizontal iron truss beam
    ctx.fillStyle = '#221c18';
    ctx.fillRect(0, 42, WIDTH, 22);
    ctx.fillStyle = '#332923';
    ctx.fillRect(0, 42, WIDTH, 3);
}

function drawIndustrialPipes() {
    // Horizontal bronze/iron pipes near ceiling
    ctx.fillStyle = '#3b2b20';
    ctx.fillRect(0, 82, WIDTH, 12);
    ctx.fillStyle = '#5c412e';
    ctx.fillRect(0, 84, WIDTH, 3);

    // Pipe joints / flanges
    ctx.fillStyle = '#4a3628';
    for (let x = 80; x < WIDTH; x += 160) {
        ctx.fillRect(x, 78, 12, 20);
    }

    // Vertical pipes on left and right edges
    ctx.fillStyle = '#2e241e';
    ctx.fillRect(24, 0, 16, HEIGHT);
    ctx.fillRect(WIDTH - 40, 0, 16, HEIGHT);
    ctx.fillStyle = '#4a382d';
    ctx.fillRect(27, 0, 4, HEIGHT);
    ctx.fillRect(WIDTH - 37, 0, 4, HEIGHT);
}

// 4. Large Industrial Furnaces
function drawFurnace(x, y, w, h, time) {
    // Main furnace body
    ctx.fillStyle = '#211b18';
    ctx.fillRect(x, y, w, h);

    // Metallic border & rivets
    ctx.strokeStyle = '#3d312a';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    // Chimney / exhaust stack
    ctx.fillStyle = '#1b1613';
    ctx.fillRect(x + w * 0.25, 0, w * 0.5, y);

    // Furnace arched opening
    const openW = w * 0.54;
    const openH = h * 0.45;
    const openX = x + (w - openW) / 2;
    const openY = y + h - openH - 14;

    // Pulsing heat glow around opening
    const pulse = 0.85 + Math.sin(time * 0.004 + x) * 0.15;
    const glow = ctx.createRadialGradient(
        openX + openW / 2, openY + openH / 2, 10,
        openX + openW / 2, openY + openH / 2, openW * 1.3
    );
    glow.addColorStop(0, `rgba(255, 120, 20, ${0.45 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 80, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(openX - 60, openY - 60, openW + 120, openH + 120);

    // Inner glowing fire core
    const fireGrad = ctx.createLinearGradient(0, openY, 0, openY + openH);
    fireGrad.addColorStop(0, '#ff5500');
    fireGrad.addColorStop(0.5, '#ff9922');
    fireGrad.addColorStop(1, '#ffe082');
    ctx.fillStyle = fireGrad;
    ctx.beginPath();
    ctx.roundRect(openX, openY, openW, openH, [24, 24, 4, 4]);
    ctx.fill();

    // Iron grate bars across the furnace mouth
    ctx.fillStyle = '#1a1412';
    for (let i = 1; i < 4; i++) {
        const barX = openX + (openW / 4) * i - 2;
        ctx.fillRect(barX, openY, 4, openH);
    }
}

// 5. Platforms are rendered via js/platforms.js

// 6. Molten Slag Pool at the Bottom
function drawMoltenSlag(time) {
    const slagTop = HEIGHT - 34;

    // Ambient upward glow from molten slag
    const slagGlow = ctx.createLinearGradient(0, slagTop - 70, 0, slagTop);
    slagGlow.addColorStop(0, 'rgba(255, 90, 0, 0)');
    slagGlow.addColorStop(1, 'rgba(255, 90, 0, 0.28)');
    ctx.fillStyle = slagGlow;
    ctx.fillRect(0, slagTop - 70, WIDTH, 70);

    // Animated wavy molten surface
    const slagGrad = ctx.createLinearGradient(0, slagTop, 0, HEIGHT);
    slagGrad.addColorStop(0, '#ffae33');
    slagGrad.addColorStop(0.35, '#ff5500');
    slagGrad.addColorStop(1, '#991b00');

    ctx.fillStyle = slagGrad;
    ctx.beginPath();
    ctx.moveTo(0, HEIGHT);
    for (let x = 0; x <= WIDTH; x += 20) {
        const wave = Math.sin(x * 0.025 + time * 0.003) * 3;
        ctx.lineTo(x, slagTop + wave);
    }
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.closePath();
    ctx.fill();
}

// 7. Atmospheric Effects (Smoke & Embers)
function updateAndDrawSmoke() {
    smokeWisps.forEach((s) => {
        s.y -= s.speedY;
        if (s.y + s.radius < 0) {
            Object.assign(s, createSmokeWisp(false));
        }
        ctx.fillStyle = `rgba(180, 150, 130, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
    });
}

function updateAndDrawEmbers(time) {
    embers.forEach((e) => {
        e.y -= e.speedY;
        e.x += Math.sin(time * e.swayFreq + e.phase) * e.swayAmp;

        if (e.y < -10) {
            Object.assign(e, createEmber(false));
        }

        ctx.fillStyle = `rgba(255, 145, 40, ${e.alpha})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
        ctx.fill();
    });
}

// 8. Main Render & Animation Loop
function drawFoundryEnvironment(time) {
    drawBackgroundLayer();
    drawIndustrialPipes();
    drawFurnace(110, 260, 150, 246, time);
    drawFurnace(700, 240, 160, 266, time);
    updateAndDrawSmoke();
    drawPlatforms(ctx);
    if (typeof drawMechanics === 'function') drawMechanics(ctx, time);
    if (typeof drawTargets === 'function') drawTargets(ctx, time);
    drawExitPortal(ctx, time);
    drawMetronome(ctx);
    drawPlayer(ctx, time);
    if (typeof drawGravityIndicator === 'function') drawGravityIndicator(ctx);
    drawRhythmFeedback(ctx);
    drawMoltenSlag(time);
    drawHazards(ctx, time);
    updateAndDrawEmbers(time);
}

function animate(time) {
    if (isStarted && (typeof gameState === 'undefined' || !gameState.isPaused) && (typeof isLevelComplete === 'undefined' || !isLevelComplete)) {
        if (typeof updatePlatforms === 'function') updatePlatforms(time);
        updatePlayer(WIDTH);
        updateMetronome(time);
        updateRhythmFeedback();
        updateHazards(player);
        if (typeof updateMechanics === 'function') updateMechanics(player, time);
        if (typeof updateTargets === 'function') updateTargets(player);
        if (typeof checkExitPortal === 'function') checkExitPortal(player);
    }
    drawFoundryEnvironment(time);
    requestAnimationFrame(animate);
}

// 9. Handle Start Game & Restart button clicks
function handleStartGame() {
    isStarted = true;
    if (typeof startForgeAmbience === 'function') startForgeAmbience();
    titleScreen.classList.add('hidden');
    if (metronomeHud) metronomeHud.classList.remove('hidden');
    const touchControls = document.getElementById('touch-controls');
    if (touchControls) touchControls.classList.remove('hidden');
    if (typeof loadLevel === 'function') loadLevel(0);
    if (typeof resetPlayer === 'function') resetPlayer({ x: 145, y: 390 });
    if (typeof resetRhythmStats === 'function') resetRhythmStats();
    if (typeof resetHUD === 'function') resetHUD();
    startBtn.blur();
}

function handleRestartGame() {
    const gameOverEl = document.getElementById('game-over-screen');
    if (gameOverEl) gameOverEl.classList.add('hidden');
    if (typeof loadLevel === 'function') loadLevel(0);
    if (typeof resetPlayer === 'function') resetPlayer({ x: 145, y: 390 });
    if (typeof resetRhythmStats === 'function') resetRhythmStats();
    if (typeof resetHUD === 'function') resetHUD();
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) restartBtn.blur();
}

// 10. Initialize
function init() {
    startBtn.addEventListener('click', handleStartGame);
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) restartBtn.addEventListener('click', handleRestartGame);

    const openSettingsBtn = document.getElementById('open-settings-btn');
    const closeSettingsBtn = document.getElementById('close-settings-btn');
    const settingsScreen = document.getElementById('settings-screen');
    if (openSettingsBtn && settingsScreen) {
        openSettingsBtn.addEventListener('click', () => { settingsScreen.classList.remove('hidden'); openSettingsBtn.blur(); });
    }
    if (closeSettingsBtn && settingsScreen) {
        closeSettingsBtn.addEventListener('click', () => { settingsScreen.classList.add('hidden'); closeSettingsBtn.blur(); });
    }

    const openCreditsBtn = document.getElementById('open-credits-btn');
    const closeCreditsBtn = document.getElementById('close-credits-btn');
    const creditsScreen = document.getElementById('credits-screen');
    if (openCreditsBtn && creditsScreen) {
        openCreditsBtn.addEventListener('click', () => { creditsScreen.classList.remove('hidden'); openCreditsBtn.blur(); });
    }
    if (closeCreditsBtn && creditsScreen) {
        closeCreditsBtn.addEventListener('click', () => { creditsScreen.classList.add('hidden'); closeCreditsBtn.blur(); });
    }

    requestAnimationFrame(animate);
}

init();
