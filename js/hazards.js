/* =========================================
   The Forge Metronome - Phase 8 Hazards
   Dangerous Molten Slag Zones & Warnings
   ========================================= */

// Configurable hazard zones (easy to adjust for future levels)
const slagZones = [
    { x: 275, w: 95 },
    { x: 575, w: 110 }
];

const PLAYER_SPAWN = { x: 175, y: 390 };
let hazardFlash = 0;

// Rising sparks above slag hazards
const slagSparks = Array.from({ length: 14 }, () => createSlagSpark());

function createSlagSpark() {
    const zone = slagZones[Math.floor(Math.random() * slagZones.length)];
    return {
        x: zone.x + Math.random() * zone.w,
        y: 504,
        speedY: 0.6 + Math.random() * 1.1,
        alpha: 0.7 + Math.random() * 0.3,
        size: 1.5 + Math.random() * 2
    };
}

/**
 * Draws animated molten slag hazard zones and pulsing warning indicators.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} time
 */
function drawHazards(ctx, time) {
    const floorY = 506;
    const pulse = 0.65 + Math.sin(time * 0.008) * 0.35;

    slagZones.forEach((zone) => {
        ctx.save();

        // Pulsing red-orange warning glow above the hazard
        const warnGrad = ctx.createLinearGradient(0, floorY - 26, 0, floorY + 6);
        warnGrad.addColorStop(0, 'rgba(255, 50, 0, 0)');
        warnGrad.addColorStop(1, `rgba(255, 60, 0, ${0.45 * pulse})`);
        ctx.fillStyle = warnGrad;
        ctx.fillRect(zone.x, floorY - 26, zone.w, 32);

        // Bubbling molten surface
        ctx.fillStyle = '#ff4500';
        ctx.fillRect(zone.x, floorY - 4, zone.w, 8);

        ctx.fillStyle = '#ffae33';
        for (let bx = zone.x + 12; bx < zone.x + zone.w - 8; bx += 22) {
            const offset = Math.sin(time * 0.006 + bx) * 2.5;
            ctx.beginPath();
            ctx.arc(bx, floorY - 3 + offset, 3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Caution edge markers
        ctx.fillStyle = `rgba(255, 190, 50, ${pulse})`;
        ctx.fillRect(zone.x - 3, floorY - 10, 4, 12);
        ctx.fillRect(zone.x + zone.w - 1, floorY - 10, 4, 12);

        ctx.restore();
    });

    // Rising sparks from slag hazards
    slagSparks.forEach((sp) => {
        sp.y -= sp.speedY;
        sp.alpha -= 0.018;
        if (sp.alpha <= 0 || sp.y < 455) {
            Object.assign(sp, createSlagSpark());
        }
        ctx.fillStyle = `rgba(255, 195, 65, ${Math.max(0, sp.alpha)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // Brief screen-edge red flash when player hits slag
    if (hazardFlash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 40, 0, ${hazardFlash * 0.35})`;
        ctx.fillRect(0, 0, 960, 540);
        ctx.restore();
    }
}

/**
 * Checks if the player steps into a molten slag zone on the floor.
 * @param {object} playerObj
 */
function updateHazards(playerObj) {
    if (hazardFlash > 0) {
        hazardFlash = Math.max(0, hazardFlash - 0.05);
    }

    // Only collide when player is at floor level (can jump over!)
    if (playerObj.y < 502) return;

    const playerLeft = playerObj.x - playerObj.width / 2 + 6;
    const playerRight = playerObj.x + playerObj.width / 2 - 6;

    for (let i = 0; i < slagZones.length; i++) {
        const z = slagZones[i];
        if (playerRight > z.x && playerLeft < z.x + z.w) {
            // Reset player safely to starting platform with warning flash
            hazardFlash = 1.0;
            playerObj.x = PLAYER_SPAWN.x;
            playerObj.y = PLAYER_SPAWN.y;
            playerObj.vx = 0;
            playerObj.vy = 0;
            playerObj.isGrounded = false;
            return;
        }
    }
}
