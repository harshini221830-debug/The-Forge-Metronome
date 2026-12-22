/* =========================================
   The Forge Metronome - Phase 16 Mechanics
   Obstacles, Switches, Doors & Timed Gates
   ========================================= */

const DIFFICULTY_SETTINGS = {
    Easy: { speedMult: 1.0 },
    Medium: { speedMult: 1.15 },
    Hard: { speedMult: 1.3 },
    Expert: { speedMult: 1.5 }
};

let obstacles = [];
let switches = [];
let gates = [];

function loadMechanics(level) {
    const mult = (DIFFICULTY_SETTINGS[level.difficulty] || DIFFICULTY_SETTINGS.Easy).speedMult;

    obstacles = (level.obstacles || []).map((o) => ({
        ...o,
        originX: o.x,
        originY: o.y,
        speed: (o.speed || 0.002) * mult
    }));

    switches = (level.switches || []).map((s) => ({
        ...s,
        radius: s.radius || 14,
        active: false
    }));

    gates = (level.gates || []).map((g) => ({
        ...g,
        isOpen: Boolean(g.isOpen)
    }));
}

function updateMechanics(playerObj, time) {
    if (playerObj.isGameOver) return;

    // 1. Update moving mechanical obstacles
    obstacles.forEach((o) => {
        if (o.moveAxis === 'x') {
            o.x = o.originX + Math.sin(time * o.speed) * o.range;
        } else if (o.moveAxis === 'y') {
            o.y = o.originY + Math.sin(time * o.speed) * o.range;
        }

        // Collision with player
        const pLeft = playerObj.x - playerObj.width / 2 + 4;
        const pRight = playerObj.x + playerObj.width / 2 - 4;
        const pTop = playerObj.y - playerObj.height + 4;
        const pBottom = playerObj.y;

        if (pRight > o.x && pLeft < o.x + o.w && pBottom > o.y && pTop < o.y + o.h) {
            if (typeof damagePlayer === 'function') {
                damagePlayer(PLAYER_SPAWN);
            }
        }
    });

    // 2. Update interactive switches
    const pCenterY = playerObj.y - playerObj.height / 2;
    switches.forEach((sw) => {
        if (sw.active) return;
        const dist = Math.hypot(playerObj.x - sw.x, pCenterY - sw.y);
        if (dist < sw.radius + 14) {
            sw.active = true;
            const gate = gates.find((g) => g.id === sw.targetGateId);
            if (gate) gate.isOpen = true;
            if (typeof playTargetTone === 'function') playTargetTone(true);
        }
    });

    // 3. Update timed gates connected to the metronome
    if (typeof metronome !== 'undefined' && metronome.isRunning) {
        gates.forEach((g) => {
            if (g.beatToggle) {
                g.isOpen = Math.floor(metronome.beatCount / 2) % 2 === 1;
            }
        });
    }

    // 4. Solid gate collision when closed
    gates.forEach((g) => {
        if (g.isOpen) return;
        const halfW = playerObj.width / 2;
        const pTop = playerObj.y - playerObj.height;
        const pBottom = playerObj.y;

        if (pBottom > g.y && pTop < g.y + g.h) {
            if (playerObj.x + halfW > g.x && playerObj.x - halfW < g.x + g.w) {
                if (playerObj.x < g.x + g.w / 2) {
                    playerObj.x = g.x - halfW;
                } else {
                    playerObj.x = g.x + g.w + halfW;
                }
            }
        }
    });
}

function drawMechanics(ctx, time) {
    // Draw gates
    gates.forEach((g) => {
        if (g.isOpen) return;
        ctx.save();
        ctx.fillStyle = g.beatToggle ? '#5c3a21' : '#3d312a';
        ctx.strokeStyle = g.beatToggle ? '#ff9a2e' : '#8c6239';
        ctx.lineWidth = 2;
        ctx.fillRect(g.x, g.y, g.w, g.h);
        ctx.strokeRect(g.x, g.y, g.w, g.h);
        ctx.restore();
    });

    // Draw switches
    switches.forEach((sw) => {
        ctx.save();
        ctx.fillStyle = sw.active ? '#69f0ae' : '#ff9a2e';
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });

    // Draw moving mechanical obstacles with warning glow
    const pulse = 0.6 + Math.sin(time * 0.01) * 0.4;
    obstacles.forEach((o) => {
        ctx.save();
        ctx.fillStyle = '#2e221e';
        ctx.strokeStyle = `rgba(255, 82, 82, ${pulse})`;
        ctx.lineWidth = 2.5;
        ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.strokeRect(o.x, o.y, o.w, o.h);
        ctx.restore();
    });
}
