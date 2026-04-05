import { useEffect, useRef, useState, useCallback } from 'react';

// Base BPM and melody notes per dance mode
const MODE_CONFIG = {
  dance:  { baseBpm: 120, notes: [261.63, 329.63, 392.00, 440.00] }, // C4 E4 G4 A4
  shake:  { baseBpm: 128, notes: [220.00, 261.63, 311.13, 392.00] }, // A3 C4 Eb4 G4
  spin:   { baseBpm: 100, notes: [293.66, 369.99, 440.00, 493.88] }, // D4 F#4 A4 B4
  bounce: { baseBpm: 112, notes: [349.23, 440.00, 523.25, 587.33] }, // F4 A4 C5 D5
};

// 16-step sequencer: [kick, snare, hihat, noteIndex (-1 = off)]
const PATTERNS = {
  dance: [
    [1,0,1,-1],[0,0,1,-1],[0,0,1,-1],[0,0,1,-1],
    [0,1,1, 0],[0,0,1,-1],[0,0,1,-1],[0,0,1,-1],
    [1,0,1,-1],[0,0,1,-1],[0,0,1, 1],[0,0,1,-1],
    [0,1,1,-1],[0,0,1,-1],[0,0,1, 2],[0,0,0,-1],
  ],
  shake: [
    [1,0,1,-1],[0,0,1,-1],[0,0,1,-1],[0,1,1,-1],
    [0,1,1, 0],[0,0,1,-1],[1,0,1,-1],[0,0,1,-1],
    [1,0,1,-1],[0,0,1,-1],[0,0,1, 1],[0,1,1,-1],
    [0,1,1,-1],[0,0,1,-1],[1,0,1, 2],[0,0,1,-1],
  ],
  spin: [
    [1,0,0,-1],[0,0,1,-1],[0,0,0,-1],[0,0,1,-1],
    [0,1,0, 0],[0,0,1,-1],[0,0,0,-1],[0,0,1,-1],
    [1,0,0,-1],[0,0,1,-1],[0,0,0, 1],[0,0,1,-1],
    [0,1,0,-1],[0,0,1,-1],[0,0,0, 2],[0,0,0,-1],
  ],
  bounce: [
    [1,0,1,-1],[0,0,0,-1],[0,0,1,-1],[0,0,0,-1],
    [0,1,1, 0],[0,0,0,-1],[1,0,1,-1],[0,0,0,-1],
    [1,0,1,-1],[0,0,0,-1],[0,0,1, 1],[0,0,0,-1],
    [0,1,1,-1],[0,0,0,-1],[0,0,1, 2],[0,0,0,-1],
  ],
};

function playKick(ctx, time) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.15);
  gain.gain.setValueAtTime(0.8, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  osc.start(time);
  osc.stop(time + 0.2);
}

function playSnare(ctx, time) {
  const bufferSize = Math.floor(ctx.sampleRate * 0.15);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 3000;
  filter.Q.value = 0.5;
  const gain = ctx.createGain();
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.45, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);
  src.start(time);
  src.stop(time + 0.15);
}

function playHihat(ctx, time) {
  const bufferSize = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 10000;
  const gain = ctx.createGain();
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  gain.gain.setValueAtTime(0.18, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
  src.start(time);
  src.stop(time + 0.06);
}

function playNote(ctx, frequency, time) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.25, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  osc.start(time);
  osc.stop(time + 0.2);
}

export function useMusic(isPlaying, modeId, speed) {
  const [isMuted, setIsMuted] = useState(false);
  const [soundReady, setSoundReady] = useState(false);
  const ctxRef = useRef(null);
  const schedulerRef = useRef(null);
  const stepRef = useRef(0);
  const nextStepTimeRef = useRef(0);

  const toggleMute = useCallback(() => setIsMuted(prev => !prev), []);

  // Initialize AudioContext lazily; resume on first click (browser autoplay policy)
  const getOrCreateCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    return ctxRef.current;
  }, []);

  const hitDrum = useCallback(() => {
    const ctx = getOrCreateCtx();
    const fire = () => {
      const t = ctx.currentTime;
      playKick(ctx, t);
      playSnare(ctx, t + 0.02);
      playHihat(ctx, t + 0.04);
    };
    if (ctx.state === 'suspended') {
      ctx.resume().then(fire);
    } else {
      fire();
    }
  }, [getOrCreateCtx]);

  useEffect(() => {
    if (schedulerRef.current) {
      clearInterval(schedulerRef.current);
      schedulerRef.current = null;
    }

    if (!isPlaying || isMuted) return;

    const ctx = getOrCreateCtx();

    // Resume suspended context on next click (browser autoplay policy)
    const resumeOnClick = () => {
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => setSoundReady(true));
      }
    };
    document.addEventListener('click', resumeOnClick, { once: true });

    if (ctx.state === 'running') setSoundReady(true);

    const config = MODE_CONFIG[modeId] || MODE_CONFIG.dance;
    const pattern = PATTERNS[modeId] || PATTERNS.dance;
    const bpm = Math.min(240, Math.max(60, config.baseBpm * speed));
    const stepDuration = (60 / bpm) / 4; // 16th note duration in seconds

    stepRef.current = 0;
    nextStepTimeRef.current = ctx.currentTime + 0.1;

    function schedule() {
      if (ctx.state !== 'running') return;
      const lookahead = 0.15;
      while (nextStepTimeRef.current < ctx.currentTime + lookahead) {
        const step = pattern[stepRef.current % pattern.length];
        const t = nextStepTimeRef.current;
        if (step[0]) playKick(ctx, t);
        if (step[1]) playSnare(ctx, t);
        if (step[2]) playHihat(ctx, t);
        if (step[3] >= 0) playNote(ctx, config.notes[step[3]], t);
        stepRef.current = (stepRef.current + 1) % pattern.length;
        nextStepTimeRef.current += stepDuration;
      }
    }

    schedulerRef.current = setInterval(schedule, 25);

    return () => {
      clearInterval(schedulerRef.current);
      schedulerRef.current = null;
      document.removeEventListener('click', resumeOnClick);
    };
  }, [isPlaying, isMuted, modeId, speed, getOrCreateCtx]);

  // Cleanup AudioContext on unmount
  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, []);

  return { isMuted, toggleMute, soundReady, hitDrum };
}
