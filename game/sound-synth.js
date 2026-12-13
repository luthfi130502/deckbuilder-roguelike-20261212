// sound-synth.js — tiny WebAudio bleeps, synthesized live. No audio files.
"use strict";

let audioCtx = null;
let soundOn = true;
let audioUnlocked = false;

function ensureAudio() {
  audioUnlocked = true;
  if (!audioCtx) {
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { audioCtx = null; }
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = "sine", gain = 0.08, slideTo = null, delay = 0) {
  if (!soundOn || !audioUnlocked) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

const SFX = {
  card: () => tone(520, 0.09, "triangle", 0.06, 760),
  hit: () => { tone(180, 0.14, "square", 0.07, 70); tone(90, 0.18, "sine", 0.1, 45); },
  block: () => tone(240, 0.12, "triangle", 0.07, 180),
  hurt: () => tone(300, 0.2, "sawtooth", 0.05, 120),
  coin: () => { tone(990, 0.08, "sine", 0.06); tone(1320, 0.14, "sine", 0.06, null, 0.07); },
  reward: () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, "triangle", 0.07, null, i * 0.09)),
  bell: () => { tone(392, 0.7, "sine", 0.09); tone(587, 0.5, "sine", 0.04, null, 0.02); },
  win: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "triangle", 0.08, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "triangle", 0.08, null, i * 0.18)),
};
