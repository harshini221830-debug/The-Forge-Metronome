/* =========================================
   The Forge Metronome - Phase 4 Player
   Character Design, Idle Animation & Physics
   ========================================= */

const GROUND_Y = 506; // Ground level above the molten slag

const player = {
    x: 175,
    y: 390,
    width: 32,
    height: 52,
    vx: 0,
    vy: 0,
    speed: 4.5,
    gravity: 0.55,
    jumpStrength: -11.5,
    isGrounded: false
};

// Track pressed keys for smooth movement
const keys = {
    left: false,
    right: false,
    jump: false
};

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'Space') {
        e.preventDefault();
        keys.jump = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'Space') keys.jump = false;
});

/**
 * Updates player horizontal movement, gravity, jumping, and boundaries.
 * @param {number} canvasWidth - Logical width of the canvas (960)
 */
function updatePlayer(canvasWidth) {
    // Horizontal movement
    if (keys.left && !keys.right) {
        player.vx = -player.speed;
    } else if (keys.right && !keys.left) {
        player.vx = player.speed;
    } else {
        player.vx = 0;
    }

    player.x += player.vx;

    // Keep player within left and right canvas boundaries
    const halfW = player.width / 2;
    if (player.x < halfW) player.x = halfW;
    if (player.x > canvasWidth - halfW) player.x = canvasWidth - halfW;

    // Jump (only when grounded)
    if (keys.jump && player.isGrounded) {
        player.vy = player.jumpStrength;
        player.isGrounded = false;
    }

    // Apply gravity
    player.vy += player.gravity;
    player.y += player.vy;

    // Ground detection
    if (player.y >= GROUND_Y) {
        player.y = GROUND_Y;
        player.vy = 0;
        player.isGrounded = true;
    } else {
        player.isGrounded = false;
    }
}

/**
 * Draws the industrial adventurer character with a subtle idle animation.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} time - Timestamp from requestAnimationFrame
 */
function drawPlayer(ctx, time) {
    const breath = Math.sin(time * 0.004) * 1.5; // Gentle breathing offset
    const visorPulse = 0.8 + Math.sin(time * 0.006) * 0.2;

    const baseX = player.x;
    const baseY = player.y;

    ctx.save();

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(baseX, baseY, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- Legs (Dark iron greaves + bronze boots) ---
    ctx.fillStyle = '#2b2522';
    ctx.fillRect(baseX - 9, baseY - 18, 7, 15);
    ctx.fillRect(baseX + 2, baseY - 18, 7, 15);

    // Boots
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(baseX - 10, baseY - 5, 9, 5);
    ctx.fillRect(baseX + 1, baseY - 5, 9, 5);

    // --- Torso (Armored bronze/iron chestplate) ---
    const torsoY = baseY - 36 + breath;
    ctx.fillStyle = '#4a3d36';
    ctx.beginPath();
    ctx.roundRect(baseX - 11, torsoY, 22, 20, 4);
    ctx.fill();

    // Bronze chest trim & belt
    ctx.fillStyle = '#b57c44';
    ctx.fillRect(baseX - 11, torsoY + 14, 22, 4);
    ctx.fillStyle = '#ff9a2e';
    ctx.fillRect(baseX - 3, torsoY + 14, 6, 4); // Glowing belt buckle

    // Small mechanical core on chest
    ctx.fillStyle = `rgba(255, 154, 46, ${visorPulse})`;
    ctx.beginPath();
    ctx.arc(baseX, torsoY + 7, 3, 0, Math.PI * 2);
    ctx.fill();

    // --- Arms (with subtle idle sway) ---
    const armY = torsoY + 2 + breath * 0.4;
    ctx.fillStyle = '#382f2b';
    // Left arm
    ctx.beginPath();
    ctx.roundRect(baseX - 16, armY, 5, 16, 2);
    ctx.fill();
    // Right arm
    ctx.beginPath();
    ctx.roundRect(baseX + 11, armY, 5, 16, 2);
    ctx.fill();

    // Bronze shoulder pads
    ctx.fillStyle = '#9c6b3b';
    ctx.beginPath();
    ctx.arc(baseX - 13, armY + 2, 4, 0, Math.PI * 2);
    ctx.arc(baseX + 13, armY + 2, 4, 0, Math.PI * 2);
    ctx.fill();

    // --- Head & Industrial Helmet ---
    const headY = torsoY - 15 + breath * 0.6;
    ctx.fillStyle = '#5c4b41';
    ctx.beginPath();
    ctx.roundRect(baseX - 10, headY, 20, 16, 6);
    ctx.fill();

    // Helmet metallic ridge
    ctx.fillStyle = '#b57c44';
    ctx.fillRect(baseX - 2, headY - 2, 4, 6);

    // Glowing Visor
    ctx.fillStyle = `rgba(255, 184, 77, ${visorPulse})`;
    ctx.shadowColor = '#ff8c2b';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(baseX - 6, headY + 5, 14, 5, 2);
    ctx.fill();

    ctx.restore();
}
