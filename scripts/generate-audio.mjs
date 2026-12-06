/**
 * Generate lofi music tracks and ambient sound WAV files using pure Node.js.
 * No external dependencies required.
 *
 * Run:  node scripts/generate-audio.mjs
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SOUNDS_DIR = path.join(__dirname, "..", "public", "sounds");

const SAMPLE_RATE = 44100;

// ── WAV Writer ───────────────────────────────────────────────────
function writeWav(filePath, samples, sampleRate = SAMPLE_RATE) {
  const numSamples = samples.length;
  const bytesPerSample = 2; // 16-bit
  const dataSize = numSamples * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);

  // fmt chunk
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // chunk size
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * bytesPerSample, 28);
  buffer.writeUInt16LE(bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34); // bits per sample

  // data chunk
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
  const mb = (buffer.length / 1024 / 1024).toFixed(2);
  console.log(`  ✓ ${path.basename(filePath)} (${mb} MB)`);
}

// ── Helpers ──────────────────────────────────────────────────────
function rand() {
  return Math.random() * 2 - 1;
}

function lowpass(samples, cutoff) {
  const rc = 1.0 / (cutoff * 2 * Math.PI);
  const dt = 1.0 / SAMPLE_RATE;
  const alpha = dt / (rc + dt);
  const out = new Float64Array(samples.length);
  out[0] = samples[0];
  for (let i = 1; i < samples.length; i++) {
    out[i] = out[i - 1] + alpha * (samples[i] - out[i - 1]);
  }
  return out;
}

function fadeInOut(samples, fadeSec = 2) {
  const fadeSamples = Math.min(fadeSec * SAMPLE_RATE, samples.length / 2);
  for (let i = 0; i < fadeSamples; i++) {
    const t = i / fadeSamples;
    samples[i] *= t;
    samples[samples.length - 1 - i] *= t;
  }
  return samples;
}

function normalize(samples, peak = 0.85) {
  let max = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > max) max = a;
  }
  if (max > 0) {
    const scale = peak / max;
    for (let i = 0; i < samples.length; i++) {
      samples[i] *= scale;
    }
  }
  return samples;
}

// ── Lofi Music Generator ────────────────────────────────────────
// Generates a simple chord-based lofi beat with a vinyl crackle overlay

const LOFI_CHORDS = [
  // Cmaj7  Dm7    Em7    Fmaj7   G7     Am7
  [261.63, 293.66, 329.63, 349.23, 392.00, 440.00],
];

function generateLofiTrack(durationSec, seed = 0) {
  const len = durationSec * SAMPLE_RATE;
  const out = new Float64Array(len);

  // Pseudo-random with seed
  let rng = seed + 1;
  const srand = () => {
    rng = (rng * 1103515245 + 12345) & 0x7fffffff;
    return (rng / 0x7fffffff) * 2 - 1;
  };

  // Chord progression (4 chords, each 2 bars of 4 beats at ~80 BPM)
  const bpm = 72 + (seed % 20);
  const beatLen = (60 / bpm) * SAMPLE_RATE;
  const chordProgressions = [
    [0, 3, 4, 2],   // C  F  G  Em
    [5, 3, 0, 4],   // Am F  C  G
    [1, 4, 0, 5],   // Dm G  C  Am
    [0, 5, 3, 4],   // C  Am F  G
  ];
  const prog = chordProgressions[seed % chordProgressions.length];

  // Generate warm pad sound
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const beatPos = i / beatLen;
    const chordIdx = Math.floor(beatPos / 4) % 4;
    const noteIdx = prog[chordIdx];
    const freq = LOFI_CHORDS[0][noteIdx];

    // Detuned saw-like waves for warmth
    let sample = 0;
    // Root
    sample += Math.sin(2 * Math.PI * freq * t) * 0.3;
    sample += Math.sin(2 * Math.PI * freq * 1.002 * t) * 0.15; // slight detune
    // Fifth
    sample += Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.15;
    // Octave
    sample += Math.sin(2 * Math.PI * freq * 2 * t) * 0.1;
    // Minor 7th flavor
    sample += Math.sin(2 * Math.PI * freq * 1.78 * t) * 0.08;

    // Simple kick on beats
    const beatPhase = (beatPos % 1);
    if (beatPhase < 0.08) {
      const kickT = beatPhase / 0.08;
      const kickFreq = 150 * (1 - kickT * 0.7);
      sample += Math.sin(2 * Math.PI * kickFreq * beatPhase * beatLen / SAMPLE_RATE) * (1 - kickT) * 0.5;
    }

    // Hi-hat on off-beats
    const halfBeatPhase = (beatPos * 2) % 1;
    if (halfBeatPhase < 0.03) {
      sample += srand() * (1 - halfBeatPhase / 0.03) * 0.15;
    }

    out[i] = sample;
  }

  // Apply heavy low-pass filter for that lofi warmth
  const filtered = lowpass(out, 2500);

  // Add vinyl crackle
  for (let i = 0; i < len; i++) {
    if (Math.random() < 0.001) {
      filtered[i] += (Math.random() - 0.5) * 0.08;
    }
    // Very subtle hiss
    filtered[i] += (Math.random() - 0.5) * 0.008;
  }

  return fadeInOut(normalize(filtered, 0.7), 3);
}

// ── Ambient Sound Generators ────────────────────────────────────

function generateRain(durationSec) {
  const len = durationSec * SAMPLE_RATE;
  const noise = new Float64Array(len);
  for (let i = 0; i < len; i++) noise[i] = rand();
  // Band-pass by cascaded low-pass
  const lp1 = lowpass(noise, 3000);
  const lp2 = lowpass(lp1, 1500);
  // Add occasional heavier drops
  for (let i = 0; i < len; i++) {
    if (Math.random() < 0.0003) {
      const dropLen = Math.floor(Math.random() * 1000 + 500);
      for (let j = 0; j < dropLen && i + j < len; j++) {
        lp2[i + j] += rand() * 0.3 * (1 - j / dropLen);
      }
    }
  }
  return fadeInOut(normalize(lp2, 0.6), 2);
}

function generateThunder(durationSec) {
  const len = durationSec * SAMPLE_RATE;
  const out = new Float64Array(len);
  // Background light rain
  for (let i = 0; i < len; i++) out[i] = rand() * 0.1;
  const bg = lowpass(out, 2000);
  // Add thunder rumbles
  const numThunders = Math.floor(durationSec / 8);
  for (let t = 0; t < numThunders; t++) {
    const start = Math.floor((Math.random() * 0.8 + 0.1) * len);
    const rumbleLen = Math.floor((Math.random() * 3 + 2) * SAMPLE_RATE);
    for (let i = 0; i < rumbleLen && start + i < len; i++) {
      const env = Math.sin((Math.PI * i) / rumbleLen);
      const freq = 40 + Math.random() * 60;
      bg[start + i] += Math.sin(2 * Math.PI * freq * i / SAMPLE_RATE) * env * 0.6;
      bg[start + i] += rand() * env * 0.3;
    }
  }
  return fadeInOut(normalize(lowpass(bg, 500), 0.7), 2);
}

function generateFire(durationSec) {
  const len = durationSec * SAMPLE_RATE;
  const noise = new Float64Array(len);
  for (let i = 0; i < len; i++) noise[i] = rand();
  const lp = lowpass(noise, 800);
  // Add crackle pops
  for (let i = 0; i < len; i++) {
    if (Math.random() < 0.0008) {
      const popLen = Math.floor(Math.random() * 2000 + 200);
      for (let j = 0; j < popLen && i + j < len; j++) {
        lp[i + j] += rand() * 0.5 * Math.exp(-j / (popLen * 0.3));
      }
    }
  }
  return fadeInOut(normalize(lowpass(lp, 1200), 0.55), 2);
}

function generateWind(durationSec) {
  const len = durationSec * SAMPLE_RATE;
  const noise = new Float64Array(len);
  for (let i = 0; i < len; i++) noise[i] = rand();
  // Very low frequency modulation for gusts
  const lp = lowpass(noise, 600);
  for (let i = 0; i < len; i++) {
    const gustMod = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.05 * i / SAMPLE_RATE + Math.sin(0.03 * i / SAMPLE_RATE));
    lp[i] *= gustMod;
  }
  return fadeInOut(normalize(lp, 0.5), 2);
}

function generateBirds(durationSec) {
  const len = durationSec * SAMPLE_RATE;
  const out = new Float64Array(len);
  // Soft background
  for (let i = 0; i < len; i++) out[i] = rand() * 0.02;
  const bg = lowpass(out, 2000);
  // Bird chirps
  const numBirds = Math.floor(durationSec * 1.5);
  for (let b = 0; b < numBirds; b++) {
    const start = Math.floor(Math.random() * len);
    const chirpLen = Math.floor((Math.random() * 0.3 + 0.1) * SAMPLE_RATE);
    const baseFreq = 2000 + Math.random() * 3000;
    const freqMod = Math.random() * 1000;
    for (let i = 0; i < chirpLen && start + i < len; i++) {
      const t = i / SAMPLE_RATE;
      const env = Math.sin((Math.PI * i) / chirpLen);
      const freq = baseFreq + freqMod * Math.sin(2 * Math.PI * 20 * t);
      bg[start + i] += Math.sin(2 * Math.PI * freq * t) * env * 0.25;
    }
  }
  return fadeInOut(normalize(bg, 0.5), 2);
}

function generateWaves(durationSec) {
  const len = durationSec * SAMPLE_RATE;
  const noise = new Float64Array(len);
  for (let i = 0; i < len; i++) noise[i] = rand();
  const lp = lowpass(noise, 400);
  // Wave cycle modulation
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const waveCycle = 0.3 + 0.7 * Math.pow(Math.max(0, Math.sin(2 * Math.PI * t / 8)), 1.5);
    lp[i] *= waveCycle;
  }
  return fadeInOut(normalize(lp, 0.6), 2);
}

function generateCafe(durationSec) {
  const len = durationSec * SAMPLE_RATE;
  const noise = new Float64Array(len);
  for (let i = 0; i < len; i++) noise[i] = rand() * 0.5;
  const bg = lowpass(noise, 1000);
  // Muffled conversation-like modulations
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    const mod = 0.4 + 0.3 * Math.sin(2 * Math.PI * 0.3 * t) + 0.3 * Math.sin(2 * Math.PI * 0.7 * t + 1);
    bg[i] *= mod;
  }
  // Occasional cup/plate clink
  const numClinks = Math.floor(durationSec / 5);
  for (let c = 0; c < numClinks; c++) {
    const start = Math.floor(Math.random() * len);
    const clinkLen = Math.floor(0.15 * SAMPLE_RATE);
    const freq = 3000 + Math.random() * 2000;
    for (let i = 0; i < clinkLen && start + i < len; i++) {
      const env = Math.exp(-i / (clinkLen * 0.2));
      bg[start + i] += Math.sin(2 * Math.PI * freq * i / SAMPLE_RATE) * env * 0.1;
    }
  }
  return fadeInOut(normalize(bg, 0.45), 2);
}

function generateKeyboard(durationSec) {
  const len = durationSec * SAMPLE_RATE;
  const out = new Float64Array(len);
  // Keyboard clicks at ~4-6 per second with variations
  const avgInterval = SAMPLE_RATE / 5;
  let pos = Math.floor(Math.random() * avgInterval);
  while (pos < len) {
    const clickLen = Math.floor(0.02 * SAMPLE_RATE + Math.random() * 0.01 * SAMPLE_RATE);
    const freq = 800 + Math.random() * 1500;
    const volume = 0.15 + Math.random() * 0.2;
    for (let i = 0; i < clickLen && pos + i < len; i++) {
      const env = Math.exp(-i / (clickLen * 0.15));
      out[pos + i] += (rand() * 0.5 + Math.sin(2 * Math.PI * freq * i / SAMPLE_RATE) * 0.5) * env * volume;
    }
    // Vary timing (simulate human typing)
    const pause = Math.random() < 0.1 ? avgInterval * 4 : avgInterval * (0.5 + Math.random());
    pos += Math.floor(pause);
  }
  return fadeInOut(normalize(out, 0.4), 2);
}

// ── Main ─────────────────────────────────────────────────────────
fs.mkdirSync(SOUNDS_DIR, { recursive: true });

console.log("\n🎵 Generating lofi music tracks...\n");

const TRACK_DURATION = 60; // 60 seconds per track
const trackConfigs = [
  { name: "rainy-cafe", seed: 1 },
  { name: "midnight-study", seed: 42 },
  { name: "ocean-breeze", seed: 7 },
  { name: "warm-fireplace", seed: 99 },
];

for (const cfg of trackConfigs) {
  console.log(`  Generating ${cfg.name}...`);
  const samples = generateLofiTrack(TRACK_DURATION, cfg.seed);
  writeWav(path.join(SOUNDS_DIR, `${cfg.name}.wav`), samples);
}

console.log("\n🌧️ Generating ambient sounds...\n");

const AMBIENT_DURATION = 30; // 30 seconds (will loop)
const ambientConfigs = [
  { name: "rain", fn: generateRain },
  { name: "thunder", fn: generateThunder },
  { name: "fire", fn: generateFire },
  { name: "wind", fn: generateWind },
  { name: "birds", fn: generateBirds },
  { name: "waves", fn: generateWaves },
  { name: "cafe", fn: generateCafe },
  { name: "keyboard", fn: generateKeyboard },
];

for (const cfg of ambientConfigs) {
  console.log(`  Generating ${cfg.name}...`);
  const samples = cfg.fn(AMBIENT_DURATION);
  writeWav(path.join(SOUNDS_DIR, `${cfg.name}.wav`), samples);
}

console.log("\n✅ All audio files generated in public/sounds/\n");
