/* =========================================
   The Forge Metronome - Phase 15 Targets
   Dual-Target Challenges & Web Audio Feedback
   ========================================= */

let dualTargets = [];
let targetConfig = {
    requireSequence: false,
    requireBeatSync: false
};

let audioCtx = null;

function playTargetTone(success = true) {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = success ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(success ? 520 : 180, audioCtx.currentTime);
        if (success) {
            osc.frequency.exponentialRampToValueAtTime(780, audioCtx.currentTime + 0.12);
        }
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.18);
    } catch (e) {
        // Ignore audio errors if blocked
    }
}

function loadTargets(targetsData = [], config = {}) {
    dualTargets = targetsData.map((t, i) => ({
        id: t.id ?? i + 1,
        x: t.x,
        y: t.y,
        radius: t.radius || 16,
        order: t.order ?? i + 1,
        active: false
    }));
    targetConfig = {
        requireSequence: Boolean(config.requireSequence),
        requireBeatSync: Boolean(config.requireBeatSync)
    };
}

function areAllTargetsActive() {
    if (dualTargets.length === 0) return true;
    return dualTargets.every((t) => t.active);
}

function updateTargets(playerObj) {
    if (dualTargets.length === 0 || playerObj.isGameOver) return;

    const playerCenterY = playerObj.y - playerObj.height / 2;
    const activeCount = dualTargets.filter((t) => t.active).length;

    for (let i = 0; i < dualTargets.length; i++) {
        const t = dualTargets[i];
        if (t.active) continue;

        const dist = Math.hypot(playerObj.x - t.x, playerCenterY - t.y);
        if (dist < t.radius + 16) {
            if (targetConfig.requireSequence && t.order !== activeCount + 1) {
                // Incorrect sequence: reset all targets
                dualTargets.forEach((item) => { item.active = false; });
                playTargetTone(false);
                return;
            }

            t.active = true;
            playTargetTone(true);
            if (typeof gameState !== 'undefined') {
                gameState.collectedItems += 1;
                if (typeof addScore === 'function') addScore(150);
            }
        }
    }
}

function drawTargets(ctx, time) {
    if (dualTargets.length === 0) return;

    const pulse = 0.8 + Math.sin(time * 0.006) * 0.2;

    dualTargets.forEach((t) => {
        ctx.save();
        ctx.translate(t.x, t.y);

        // Outer ring
        ctx.strokeStyle = t.active ? '#69f0ae' : '#ff9a2e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, t.radius * (t.active ? 1 : pulse), 0, Math.PI * 2);
        ctx.stroke();

        // Inner core
        ctx.fillStyle = t.active ? 'rgba(105, 240, 174, 0.75)' : 'rgba(255, 106, 0, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, t.radius * 0.55, 0, Math.PI * 2);
        ctx.fill();

        // Order label
        ctx.fillStyle = '#f5ece4';
        ctx.font = 'bold 11px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.order, 0, 0);

        ctx.restore();
    });
}
