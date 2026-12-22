/* =========================================
   The Forge Metronome - Phase 7 Rhythm
   Beat Synchronization, Timing Windows & Accuracy
   ========================================= */

// Configurable timing thresholds (in milliseconds from nearest beat)
const RHYTHM_CONFIG = {
    PERFECT_WINDOW_MS: 90,
    GOOD_WINDOW_MS: 190
};

const rhythmStats = {
    total: 0,
    perfect: 0,
    good: 0,
    miss: 0,
    lastResult: '-',
    accuracy: 100
};

// Active floating feedback popups on canvas
const rhythmPopups = [];

const rhythmResultEl = document.getElementById('rhythm-result');
const rhythmAccuracyEl = document.getElementById('rhythm-accuracy');

function updateRhythmHUD() {
    if (rhythmResultEl) {
        rhythmResultEl.textContent = rhythmStats.lastResult;
        rhythmResultEl.className = `rhythm-${rhythmStats.lastResult.toLowerCase()}`;
    }
    if (rhythmAccuracyEl) {
        rhythmAccuracyEl.textContent = `${rhythmStats.accuracy}%`;
    }
}

function resetRhythmStats() {
    rhythmStats.total = 0;
    rhythmStats.perfect = 0;
    rhythmStats.good = 0;
    rhythmStats.miss = 0;
    rhythmStats.lastResult = '-';
    rhythmStats.accuracy = 100;
    rhythmPopups.length = 0;
    updateRhythmHUD();
}

/**
 * Evaluates a player jump against the current metronome beat.
 * @param {object} playerObj
 */
function evaluateJumpTiming(playerObj) {
    if (typeof metronome === 'undefined' || !metronome.isRunning) return;

    const beatIntervalMs = 60000 / metronome.bpm;
    const distToBeat = Math.min(metronome.elapsedMs, beatIntervalMs - metronome.elapsedMs);

    let result = 'MISS';
    let color = '#ff5252';

    if (distToBeat <= RHYTHM_CONFIG.PERFECT_WINDOW_MS) {
        result = 'PERFECT';
        color = '#ffe082';
        rhythmStats.perfect += 1;
        if (typeof addScore === 'function') addScore(100);
    } else if (distToBeat <= RHYTHM_CONFIG.GOOD_WINDOW_MS) {
        result = 'GOOD';
        color = '#ff9a2e';
        rhythmStats.good += 1;
        if (typeof addScore === 'function') addScore(50);
    } else {
        rhythmStats.miss += 1;
    }

    rhythmStats.total += 1;
    rhythmStats.lastResult = result;
    const weightedHits = rhythmStats.perfect + rhythmStats.good * 0.5;
    rhythmStats.accuracy = Math.round((weightedHits / rhythmStats.total) * 100);

    updateRhythmHUD();

    rhythmPopups.push({
        text: result,
        x: playerObj.x,
        y: playerObj.y - 62,
        color,
        alpha: 1,
        ringRadius: result === 'MISS' ? 0 : 8
    });
}

function updateRhythmFeedback() {
    for (let i = rhythmPopups.length - 1; i >= 0; i--) {
        const p = rhythmPopups[i];
        p.y -= 0.7;
        p.alpha -= 0.025;
        if (p.ringRadius > 0) p.ringRadius += 1.6;
        if (p.alpha <= 0) rhythmPopups.splice(i, 1);
    }
}

function drawRhythmFeedback(ctx) {
    rhythmPopups.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);

        if (p.ringRadius > 0) {
            ctx.strokeStyle = p.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(p.x, p.y + 18, p.ringRadius, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.fillStyle = p.color;
        ctx.font = 'bold 15px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
    });
}

updateRhythmHUD();
