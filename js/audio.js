/* =========================================
   The Forge Metronome - Phase 18 Audio
   Web Audio API Synth, Forge Ambience & SFX
   ========================================= */

const soundSettings = {
    enabled: true,
    volume: 0.5
};

let audioContext = null;
let masterGain = null;
let ambienceStarted = false;

function initAudio() {
    if (!audioContext) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        audioContext = new AudioCtx();
        masterGain = audioContext.createGain();
        masterGain.gain.value = soundSettings.enabled ? soundSettings.volume : 0;
        masterGain.connect(audioContext.destination);
    }
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
}

function startForgeAmbience() {
    initAudio();
    if (!audioContext || ambienceStarted) return;
    ambienceStarted = true;

    // Subtle low industrial forge drone
    const osc = audioContext.createOscillator();
    const filter = audioContext.createBiquadFilter();
    const gain = audioContext.createGain();

    osc.type = 'sawtooth';
    osc.frequency.value = 55;
    filter.type = 'lowpass';
    filter.frequency.value = 140;
    gain.gain.value = 0.08;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    osc.start();
}

function playSFX(type) {
    if (!soundSettings.enabled || !audioContext || !masterGain) return;

    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(masterGain);

    if (type === 'jump') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.start(now);
        osc.stop(now + 0.14);
    } else if (type === 'land') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.08);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
    } else if (type === 'damage') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.linearRampToValueAtTime(70, now + 0.22);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now);
        osc.stop(now + 0.24);
    } else if (type === 'beat') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.start(now);
        osc.stop(now + 0.04);
    } else if (type === 'complete') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554, now + 0.1);
        osc.frequency.setValueAtTime(659, now + 0.2);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);
    }
}

const soundToggleBtn = document.getElementById('sound-toggle-btn');
const volumeSlider = document.getElementById('volume-slider');

if (soundToggleBtn) {
    soundToggleBtn.addEventListener('click', () => {
        initAudio();
        soundSettings.enabled = !soundSettings.enabled;
        if (masterGain) {
            masterGain.gain.value = soundSettings.enabled ? soundSettings.volume : 0;
        }
        soundToggleBtn.textContent = soundSettings.enabled ? 'Sound: ON' : 'Sound: OFF';
        soundToggleBtn.blur();
    });
}

if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
        initAudio();
        soundSettings.volume = parseFloat(e.target.value);
        if (masterGain && soundSettings.enabled) {
            masterGain.gain.value = soundSettings.volume;
        }
    });
}
