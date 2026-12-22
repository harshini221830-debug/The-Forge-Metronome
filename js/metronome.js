/* =========================================
   The Forge Metronome - Phase 6 Metronome
   Mechanical Pendulum & BPM Timing System
   ========================================= */

const MIN_BPM = 40;
const MAX_BPM = 180;

const metronome = {
    bpm: 60,
    isRunning: false,
    beatCount: 0,
    elapsedMs: 0,
    lastTime: null,
    beatFlash: 0, // 0..1 glow intensity on beat
    x: 480,
    y: 120
};

// HUD Elements
const metronomeHud = document.getElementById('metronome-hud');
const bpmValueEl = document.getElementById('bpm-value');
const beatValueEl = document.getElementById('beat-value');
const metroStartBtn = document.getElementById('metro-start-btn');
const metroPauseBtn = document.getElementById('metro-pause-btn');
const metroResetBtn = document.getElementById('metro-reset-btn');
const bpmDownBtn = document.getElementById('bpm-down-btn');
const bpmUpBtn = document.getElementById('bpm-up-btn');

function updateMetronomeHUD() {
    if (bpmValueEl) bpmValueEl.textContent = `${metronome.bpm} BPM`;
    if (beatValueEl) {
        const displayBeat = metronome.beatCount === 0 ? 0 : ((metronome.beatCount - 1) % 4) + 1;
        beatValueEl.textContent = `BEAT ${displayBeat}`;
    }
}

function startMetronome() {
    if (metronome.isRunning) return; // Prevent multiple timers/states
    metronome.isRunning = true;
    metronome.lastTime = null;
}

function pauseMetronome() {
    metronome.isRunning = false;
    metronome.lastTime = null;
}

function resetMetronome() {
    metronome.isRunning = false;
    metronome.beatCount = 0;
    metronome.elapsedMs = 0;
    metronome.lastTime = null;
    metronome.beatFlash = 0;
    updateMetronomeHUD();
}

function changeBPM(delta) {
    metronome.bpm = Math.max(MIN_BPM, Math.min(MAX_BPM, metronome.bpm + delta));
    updateMetronomeHUD();
}

// Wire up HUD buttons (blur after click so Spacebar continues to jump)
if (metroStartBtn) metroStartBtn.addEventListener('click', () => { startMetronome(); metroStartBtn.blur(); });
if (metroPauseBtn) metroPauseBtn.addEventListener('click', () => { pauseMetronome(); metroPauseBtn.blur(); });
if (metroResetBtn) metroResetBtn.addEventListener('click', () => { resetMetronome(); metroResetBtn.blur(); });
if (bpmDownBtn) bpmDownBtn.addEventListener('click', () => { changeBPM(-5); bpmDownBtn.blur(); });
if (bpmUpBtn) bpmUpBtn.addEventListener('click', () => { changeBPM(5); bpmUpBtn.blur(); });

/**
 * Updates metronome beat timing using elapsed milliseconds.
 * @param {number} time - Timestamp from requestAnimationFrame
 */
function updateMetronome(time) {
    // Fade beat flash smoothly
    if (metronome.beatFlash > 0) {
        metronome.beatFlash = Math.max(0, metronome.beatFlash - 0.04);
    }

    if (!metronome.isRunning) return;

    if (metronome.lastTime === null) {
        metronome.lastTime = time;
        return;
    }

    const deltaMs = time - metronome.lastTime;
    metronome.lastTime = time;
    metronome.elapsedMs += deltaMs;

    const beatIntervalMs = 60000 / metronome.bpm;
    if (metronome.elapsedMs >= beatIntervalMs) {
        metronome.elapsedMs -= beatIntervalMs;
        metronome.beatCount += 1;
        metronome.beatFlash = 1.0;
        if (typeof playSFX === 'function') playSFX('beat');
        updateMetronomeHUD();
    }
}

/**
 * Draws the mechanical industrial metronome and swinging pendulum on the canvas.
 * @param {CanvasRenderingContext2D} ctx
 */
function drawMetronome(ctx) {
    const { x, y, bpm, elapsedMs, beatCount, beatFlash } = metronome;
    const beatIntervalMs = 60000 / bpm;
    const progress = elapsedMs / beatIntervalMs;

    // Pendulum swings smoothly from -maxAngle to +maxAngle each beat
    const maxAngle = 0.48;
    const angle = Math.cos((beatCount + progress) * Math.PI) * maxAngle;

    ctx.save();

    // --- Industrial Bronze Housing ---
    ctx.fillStyle = '#261f1b';
    ctx.strokeStyle = '#8c6239';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 36, y + 48);
    ctx.lineTo(x - 20, y - 42);
    ctx.lineTo(x + 20, y - 42);
    ctx.lineTo(x + 36, y + 48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner dark recess
    ctx.fillStyle = '#14100e';
    ctx.beginPath();
    ctx.moveTo(x - 24, y + 40);
    ctx.lineTo(x - 13, y - 30);
    ctx.lineTo(x + 13, y - 30);
    ctx.lineTo(x + 24, y + 40);
    ctx.closePath();
    ctx.fill();

    // --- Glowing Beat Indicator ---
    ctx.fillStyle = beatFlash > 0.1
        ? `rgba(255, 166, 43, ${0.35 + beatFlash * 0.65})`
        : '#3d2c20';
    if (beatFlash > 0.1) {
        ctx.shadowColor = '#ff8c2b';
        ctx.shadowBlur = 16 * beatFlash;
    }
    ctx.beginPath();
    ctx.arc(x, y - 18, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // --- Swinging Pendulum Rod & Weight ---
    const pivotY = y + 36;
    ctx.save();
    ctx.translate(x, pivotY);
    ctx.rotate(angle);

    // Metallic rod
    ctx.strokeStyle = '#c49a6c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -68);
    ctx.stroke();

    // Bronze counterweight
    ctx.fillStyle = '#b57c44';
    ctx.strokeStyle = '#ffe082';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-8, -52, 16, 12, 3);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Pivot cap
    ctx.fillStyle = '#8c6239';
    ctx.beginPath();
    ctx.arc(x, pivotY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}

updateMetronomeHUD();
