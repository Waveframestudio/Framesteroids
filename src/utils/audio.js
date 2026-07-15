// Web Audio API synthesizers for premium retro arcade sounds
let isMuted = false;
let audioCtx = null;

// Background music/beat states
let beatState = false; // Alternates between low and lower beat
let beatTimer = null;
let currentTempo = 1000; // ms between beats
let isBeatRunning = false;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSingleBeat() {
  if (isMuted || !isBeatRunning) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = 'triangle'; // Smooth base rumble
    // Alternate frequencies: 92Hz and 78Hz
    oscillator.frequency.value = beatState ? 92 : 78;
    beatState = !beatState;

    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.18);
  } catch (e) {
    console.warn("Beat synthesis failed: ", e);
  }
}

function scheduleNextBeat() {
  if (!isBeatRunning) return;
  playSingleBeat();
  beatTimer = setTimeout(() => {
    scheduleNextBeat();
  }, currentTempo);
}

export const audio = {
  isMuted: () => isMuted,
  
  toggleMute: () => {
    isMuted = !isMuted;
    if (isMuted) {
      audio.stopBeat();
    } else if (isBeatRunning) {
      // restart the loop
      audio.startBeat();
    }
    return isMuted;
  },
  
  setMuted: (val) => {
    isMuted = !!val;
    if (isMuted) {
      audio.stopBeat();
    }
  },

  // Dynamic heartbeat synth beat
  startBeat: () => {
    if (isBeatRunning) return;
    isBeatRunning = true;
    scheduleNextBeat();
  },

  stopBeat: () => {
    isBeatRunning = false;
    if (beatTimer) {
      clearTimeout(beatTimer);
      beatTimer = null;
    }
  },

  setTempo: (tempoMs) => {
    // tempoMs limits: min 150ms, max 1200ms
    currentTempo = Math.max(150, Math.min(1200, tempoMs));
  },

  playLaser: () => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(580, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.14);
      
      gainNode.gain.setValueAtTime(0.06, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.18);
    } catch (e) {
      console.warn("AudioContext error: ", e);
    }
  },

  playExplosion: () => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(100, ctx.currentTime);
      oscillator.frequency.linearRampToValueAtTime(10, ctx.currentTime + 0.42);
      
      gainNode.gain.setValueAtTime(0.14, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.warn("AudioContext error: ", e);
    }
  },

  // Collect Power-up: ascending synth sweep arpeggio
  playPowerUp: () => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C4 major arpeggio
      const noteLength = 0.06;

      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + index * noteLength);

        gain.gain.setValueAtTime(0, now + index * noteLength);
        gain.gain.linearRampToValueAtTime(0.08, now + index * noteLength + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + index * noteLength + noteLength);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + index * noteLength);
        osc.stop(now + index * noteLength + noteLength);
      });
    } catch (e) {
      console.warn("AudioContext error: ", e);
    }
  },

  // UFO firing sound: brief double-pip sweep down
  playUFOLaser: () => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(800, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.2);

      gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.24);
    } catch (e) {
      console.warn("AudioContext error: ", e);
    }
  }
};
