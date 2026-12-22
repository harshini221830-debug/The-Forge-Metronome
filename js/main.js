/* =========================================
   The Forge Metronome - Phase 1 Main Script
   Project Foundation & Title Screen Setup
   ========================================= */

// 1. Get references to DOM elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const titleScreen = document.getElementById('title-screen');
const startBtn = document.getElementById('start-btn');

// 2. Draw a simple industrial foundry backdrop on the canvas
function drawFoundryBackdrop() {
    const width = canvas.width;
    const height = canvas.height;

    // Dark iron background gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, '#181412');
    bgGradient.addColorStop(1, '#0d0b0a');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Subtle ember glow at the bottom of the forge
    const emberGlow = ctx.createRadialGradient(
        width / 2, height, 20,
        width / 2, height, width * 0.6
    );
    emberGlow.addColorStop(0, 'rgba(255, 94, 0, 0.18)');
    emberGlow.addColorStop(1, 'rgba(255, 94, 0, 0)');
    ctx.fillStyle = emberGlow;
    ctx.fillRect(0, 0, width, height);
}

// 3. Handle Start Game button click (Phase 1 placeholder)
function handleStartGame() {
    titleScreen.classList.add('hidden');
    drawFoundryBackdrop();

    // Display a simple Phase 1 placeholder message on the canvas
    ctx.fillStyle = '#e6dfd8';
    ctx.font = 'bold 24px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE FORGE METRONOME', canvas.width / 2, canvas.height / 2 - 12);

    ctx.fillStyle = '#ff8c2b';
    ctx.font = '16px Segoe UI, sans-serif';
    ctx.fillText('Phase 1 Foundation Ready — Gameplay coming in future phases.', canvas.width / 2, canvas.height / 2 + 20);
}

// 4. Initialize Phase 1
function init() {
    drawFoundryBackdrop();
    startBtn.addEventListener('click', handleStartGame);
}

init();
