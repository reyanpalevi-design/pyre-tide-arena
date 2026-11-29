// All sound is synthesized with WebAudio: no audio files, no network.
// The context is created lazily on the first user gesture, so a silent
// screenshot run never throws.
export function createAudio() {
  let ctx = null;
  let master = null;
  let musicTimer = null;
  let muted = false;
  let musicOn = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function noise(dur, vol, filterFreq) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buffer = c.createBuffer(1, len, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t);
  }

  /** A short synthesized tune: a driving bass line with a hat tick. */
  const BASS = [110, 110, 130.8, 98, 110, 110, 146.8, 164.8];
  function startMusic() {
    if (musicOn || muted) return;
    const c = ensure();
    if (!c) return;
    musicOn = true;
    let step = 0;
    musicTimer = window.setInterval(() => {
      if (muted || !musicOn) return;
      const note = BASS[step % BASS.length];
      tone(note, 0.22, 'triangle', 0.12);
      if (step % 2 === 0) noise(0.03, 0.05, 6000);
      step += 1;
    }, 240);
  }

  function stopMusic() {
    musicOn = false;
    if (musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume().catch(() => {});
    },
    toggleMute() {
      muted = !muted;
      if (muted) stopMusic();
      return muted;
    },
    isMuted() {
      return muted;
    },
    startMusic,
    stopMusic,
    punch() {
      noise(0.09, 0.5, 900);
      tone(160, 0.1, 'sine', 0.5, 60);
    },
    kick() {
      noise(0.12, 0.55, 600);
      tone(110, 0.14, 'sine', 0.55, 45);
    },
    block() {
      tone(660, 0.06, 'square', 0.14);
      tone(880, 0.05, 'square', 0.1);
    },
    whoosh() {
      noise(0.14, 0.22, 2400);
    },
    parry() {
      tone(1568, 0.1, 'square', 0.2);
      tone(2093, 0.16, 'square', 0.16);
      noise(0.08, 0.25, 5000);
    },
    super() {
      tone(220, 0.4, 'sawtooth', 0.25, 1760);
      noise(0.3, 0.25, 4000);
      tone(880, 0.3, 'triangle', 0.2, 220);
    },
    sweep() {
      noise(0.18, 0.3, 1600);
      tone(180, 0.14, 'sine', 0.3, 70);
    },
    sweepHit() {
      noise(0.14, 0.6, 500);
      tone(90, 0.18, 'sine', 0.6, 40);
    },
    combo() {
      tone(660, 0.07, 'square', 0.16);
      tone(880, 0.07, 'square', 0.16);
      tone(1320, 0.09, 'square', 0.14);
    },
    win() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((n, i) => {
        window.setTimeout(() => tone(n, 0.22, 'triangle', 0.22), i * 110);
      });
    },
    select() {
      tone(520, 0.06, 'square', 0.16);
      tone(780, 0.08, 'square', 0.14);
    },
    special() {
      tone(520, 0.28, 'sawtooth', 0.22, 1560);
      noise(0.2, 0.18, 3200);
    },
    hit() {
      noise(0.07, 0.4, 1200);
      tone(220, 0.08, 'square', 0.25, 90);
    },
    jump() {
      tone(300, 0.12, 'sine', 0.16, 620);
    },
    bell() {
      tone(880, 0.5, 'sine', 0.3);
      tone(1318, 0.4, 'sine', 0.18);
    },
    ko() {
      tone(90, 0.7, 'sine', 0.6, 30);
      noise(0.5, 0.5, 400);
      tone(440, 0.35, 'sawtooth', 0.2, 110);
    },
    click() {
      tone(700, 0.05, 'square', 0.12);
    },
  };
}
