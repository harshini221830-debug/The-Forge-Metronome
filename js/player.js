/* =========================================
   The Forge Metronome - Phase 5 Player
   Character Design, Controls & Physics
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
    isGrounded: false,
    dropThroughY: null, // Tracks platform Y being dropped through
    maxLives: 3,
    lives: 3,
    invincibleTimer: 0,
    isGameOver: false
};

const livesValueEl = document.getElementById('lives-value');

function updateLivesHUD() {
    if (livesValueEl) {
        livesValueEl.textContent = `LIVES: ${player.lives}`;
    }
    if (typeof updateHUD === 'function') {
        updateHUD();
    }
}

function resetPlayer(spawnPos = { x: 175, y: 390 }) {
    player.x = spawnPos.x;
    player.y = spawnPos.y;
    player.vx = 0;
    player.vy = 0;
    player.isGrounded = false;
    player.dropThroughY = null;
    player.lives = player.maxLives;
    player.invincibleTimer = 0;
    player.isGameOver = false;
    updateLivesHUD();
}

function damagePlayer(spawnPos = { x: 175, y: 390 }) {
    if (player.invincibleTimer > 0 || player.isGameOver) return;

    player.lives = Math.max(0, player.lives - 1);
    updateLivesHUD();

    if (player.lives <= 0) {
        player.isGameOver = true;
        const gameOverEl = document.getElementById('game-over-screen');
        if (gameOverEl) gameOverEl.classList.remove('hidden');
        return;
    }

    // Temporary invincibility and safe respawn without resetting metronome
    player.invincibleTimer = 90;
    player.x = spawnPos.x;
    player.y = spawnPos.y;
    player.vx = 0;
    player.vy = 0;
    player.isGrounded = false;
    player.dropThroughY = null;
}

// Track pressed keys for smooth movement
const keys = {
    left: false,
    right: false,
    jump: false,
    down: false
};

let jumpConsumed = false; // Prevents accidental repeated jumps while holding key

window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
    if (e.code === 'ArrowDown') {
        e.preventDefault();
        keys.down = true;
    }
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        keys.jump = true;
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowDown') keys.down = false;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        keys.jump = false;
        jumpConsumed = false;
    }
});

/**
 * Updates player horizontal movement, gravity, jumping, drop-through, and boundaries.
 * @param {number} canvasWidth - Logical width of the canvas (960)
 */
function updatePlayer(canvasWidth) {
    if (player.isGameOver) return;

    if (player.invincibleTimer > 0) {
        player.invincibleTimer -= 1;
    }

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

    // Drop through current platform when pressing ArrowDown (not on ground)
    if (keys.down && player.isGrounded && player.y < GROUND_Y) {
        player.dropThroughY = player.y;
        player.y += 2;
        player.isGrounded = false;
    }

    // Jump (only when grounded and key wasn't held from previous jump)
    if (keys.jump && player.isGrounded && !jumpConsumed) {
        player.vy = player.jumpStrength;
        player.isGrounded = false;
        jumpConsumed = true;
        if (typeof evaluateJumpTiming === 'function') {
            evaluateJumpTiming(player);
        }
    }

    // Apply gravity
    const prevY = player.y;
    player.vy += player.gravity;
    player.y += player.vy;
    player.isGrounded = false;

    // Clear drop-through once player has fallen past that platform
    if (player.dropThroughY !== null && player.y > player.dropThroughY + 20) {
        player.dropThroughY = null;
    }

    // Platform collision detection (from above)
    if (typeof resolvePlatformCollisions === 'function') {
        resolvePlatformCollisions(player, prevY);
    }

    // Ground detection
    if (player.y >= GROUND_Y) {
        player.y = GROUND_Y;
        player.vy = 0;
        player.isGrounded = true;
        player.dropThroughY = null;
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

    // Blink during temporary invincibility after taking damage
    if (player.invincibleTimer > 0 && Math.floor(player.invincibleTimer / 6) % 2 === 0) {
        ctx.globalAlpha = 0.35;
    }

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
