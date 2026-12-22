/* =========================================
   The Forge Metronome - Phase 5 Platforms
   Platform Data, Rendering & Collision
   ========================================= */

// Five stationary foundry platforms at different heights
const platforms = [
    { x: 90,  y: 390, w: 170, h: 18 },
    { x: 380, y: 330, w: 200, h: 18 },
    { x: 690, y: 380, w: 180, h: 18 },
    { x: 220, y: 245, w: 140, h: 16 },
    { x: 580, y: 230, w: 150, h: 16 }
];

/**
 * Updates moving platforms smoothly using sine-wave oscillation.
 * @param {number} time - Timestamp from requestAnimationFrame
 */
function updatePlatforms(time) {
    platforms.forEach((p) => {
        const prevX = p.x;
        const prevY = p.y;
        if (p.moveAxis === 'x') {
            p.x = p.originX + Math.sin(time * p.speed) * p.range;
        } else if (p.moveAxis === 'y') {
            p.y = p.originY + Math.sin(time * p.speed) * p.range;
        }
        p.dx = p.x - prevX;
        p.dy = p.y - prevY;

        if (p.blinkCycleMs) {
            const phase = time % p.blinkCycleMs;
            p.isVisible = phase < (p.visibleMs || p.blinkCycleMs * 0.6);
            p.isWarning = p.isVisible && phase > (p.visibleMs || p.blinkCycleMs * 0.6) - 450;
        } else {
            p.isVisible = true;
            p.isWarning = false;
        }
    });
}

/**
 * Draws all stationary metal platforms with dark iron textures and rivets.
 * @param {CanvasRenderingContext2D} ctx
 */
function drawPlatforms(ctx) {
    platforms.forEach((p) => {
        if (p.isVisible === false) return;

        // Platform body (dark iron)
        ctx.fillStyle = p.isWarning ? '#4a2c1d' : '#2a2421';
        ctx.fillRect(p.x, p.y, p.w, p.h);

        // Top metallic highlight
        ctx.fillStyle = p.isWarning ? '#ff9a2e' : '#5c4f47';
        ctx.fillRect(p.x, p.y, p.w, 3);

        // Bottom shadow edge
        ctx.fillStyle = '#14100e';
        ctx.fillRect(p.x, p.y + p.h - 3, p.w, 3);

        // Decorative rivets
        ctx.fillStyle = '#7a6558';
        for (let rx = p.x + 12; rx < p.x + p.w - 8; rx += 28) {
            ctx.beginPath();
            ctx.arc(rx, p.y + p.h / 2, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

/**
 * Detects and resolves top-down platform collisions when the player is falling.
 * @param {object} player - The player state object
 * @param {number} prevY - Player's y-position from the previous frame
 */
function resolvePlatformCollisions(player, prevY) {
    if (player.vy < 0) return; // Only collide when falling or standing

    const playerLeft = player.x - player.width / 2 + 4;
    const playerRight = player.x + player.width / 2 - 4;

    for (let i = 0; i < platforms.length; i++) {
        const p = platforms[i];
        if (p.isVisible === false) continue;
        if (player.dropThroughY === p.y) continue; // Skip platform being dropped through

        const withinX = playerRight > p.x && playerLeft < p.x + p.w;
        const crossedTop = prevY <= p.y && player.y >= p.y;

        if (withinX && crossedTop) {
            player.y = p.y;
            player.vy = 0;
            player.isGrounded = true;
            // Carry player with moving platform
            if (p.dx) player.x += p.dx;
            if (p.dy) player.y += p.dy;
            return;
        }
    }
}
