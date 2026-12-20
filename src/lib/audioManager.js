// Audio Manager - uses Web Audio API for sound effects + HTML5 Audio for background music

let audioCtx = null;
let bgMusic = null;
let bgMusicEnabled = true;
let sfxEnabled = true;

const STORAGE_KEY = "nuaura_audio";

let musicVolume = 0.15;
let sfxVolume = 0.3;

function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (p) {
      bgMusicEnabled = p.music ?? true;
      sfxEnabled = p.sfx ?? true;
      musicVolume = p.musicVolume ?? 0.15;
      sfxVolume = p.sfxVolume ?? 0.3;
    }
  } catch {}
}

function savePrefs() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ music: bgMusicEnabled, sfx: sfxEnabled, musicVolume, sfxVolume }));
}

loadPrefs();

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

// Synthesize simple sound effects using Web Audio API
function playTone({ frequency = 440, type = "sine", duration = 0.15, volume = 0.3, delay = 0, ramp = true } = {}) {
  if (!sfxEnabled) return;
  try {
    const ctx = getCtx();
    if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime + delay);
    gain.gain.setValueAtTime(volume, ctx.currentTime + delay);
    if (ramp) gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.05);
  } catch {}
}

export const SFX = {
  click: () => playTone({ frequency: 600, type: "sine", duration: 0.08, volume: 0.2 }),
  win: () => {
    playTone({ frequency: 523, type: "sine", duration: 0.12, volume: 0.3 });
    playTone({ frequency: 659, type: "sine", duration: 0.12, volume: 0.3, delay: 0.1 });
    playTone({ frequency: 784, type: "sine", duration: 0.2, volume: 0.35, delay: 0.2 });
  },
  lose: () => {
    playTone({ frequency: 400, type: "sawtooth", duration: 0.15, volume: 0.25 });
    playTone({ frequency: 280, type: "sawtooth", duration: 0.25, volume: 0.25, delay: 0.15 });
  },
  levelUp: () => {
    [523, 659, 784, 1047].forEach((freq, i) => {
      playTone({ frequency: freq, type: "sine", duration: 0.15, volume: 0.35, delay: i * 0.1 });
    });
  },
  bigAura: () => {
    [392, 523, 659, 784, 1047].forEach((freq, i) => {
      playTone({ frequency: freq, type: "sine", duration: 0.2, volume: 0.4, delay: i * 0.08 });
    });
  },
  combo: () => {
    playTone({ frequency: 700, type: "sine", duration: 0.1, volume: 0.3 });
    playTone({ frequency: 900, type: "sine", duration: 0.15, volume: 0.35, delay: 0.1 });
  },
  coin: () => {
    playTone({ frequency: 1200, type: "sine", duration: 0.1, volume: 0.25 });
    playTone({ frequency: 1600, type: "sine", duration: 0.08, volume: 0.2, delay: 0.08 });
  },
  error: () => playTone({ frequency: 200, type: "sawtooth", duration: 0.2, volume: 0.2 }),
  open: () => {
    playTone({ frequency: 440, type: "sine", duration: 0.1, volume: 0.2 });
    playTone({ frequency: 550, type: "sine", duration: 0.15, volume: 0.25, delay: 0.1 });
  },
};

// Background music using a royalty-free lofi track from ccmixter / freemusicarchive
const BG_MUSIC_URL = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

export function startBgMusic() {
  if (!bgMusicEnabled) return;
  if (bgMusic) { bgMusic.play().catch(() => {}); return; }
  bgMusic = new Audio(BG_MUSIC_URL);
  bgMusic.loop = true;
  bgMusic.volume = musicVolume;
  bgMusic.play().catch(() => {});
}

export function stopBgMusic() {
  if (bgMusic) { bgMusic.pause(); bgMusic.currentTime = 0; }
}

export function pauseBgMusic() {
  if (bgMusic) bgMusic.pause();
}

export function resumeBgMusic() {
  if (bgMusicEnabled && bgMusic) bgMusic.play().catch(() => {});
}

export function setMusicEnabled(val) {
  bgMusicEnabled = val;
  savePrefs();
  if (val) resumeBgMusic(); else pauseBgMusic();
}

export function setSfxEnabled(val) {
  sfxEnabled = val;
  savePrefs();
}

export function getMusicEnabled() { return bgMusicEnabled; }
export function getSfxEnabled() { return sfxEnabled; }
export function getMusicVolume() { return musicVolume; }
export function getSfxVolume() { return sfxVolume; }

export function setMusicVolume(val) {
  musicVolume = Math.max(0, Math.min(1, val));
  if (bgMusic) bgMusic.volume = musicVolume;
  savePrefs();
}

export function setSfxVolume(val) {
  sfxVolume = Math.max(0, Math.min(1, val));
  savePrefs();
}