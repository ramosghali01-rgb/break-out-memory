let ctx, muted = false;
export const isMuted = () => muted;
export const setMuted = (m) => { muted = m; };
const seq = {
  bounce: [[300, .05]], brk: [[520, .06], [380, .06]], fall: [[700, .04]],
  catch: [[500, .08], [800, .1]], ok: [[520, .1], [660, .1], [880, .18]],
  bad: [[200, .18]], door: [[200, .15], [300, .15], [450, .15], [700, .3]], lose: [[300, .15], [180, .3]]
};
export function sfx(name) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    let t = ctx.currentTime;
    (seq[name] || []).forEach(([f, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.06, t);
      g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d); t += d;
    });
  } catch { /* audio unavailable */ }
}

/** Synthesize a sci-fi singularity implosion followed by a glass-shatter explosion. */
export function playShatterExplosion() {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const blastAt = now + 0.16;

    // 1. Pre-detonation singularity charge sweep
    const charge = ctx.createOscillator();
    const chargeGain = ctx.createGain();
    charge.type = 'sawtooth';
    charge.frequency.setValueAtTime(90, now);
    charge.frequency.exponentialRampToValueAtTime(620, blastAt);
    chargeGain.gain.setValueAtTime(0.02, now);
    chargeGain.gain.exponentialRampToValueAtTime(0.16, blastAt);
    chargeGain.gain.exponentialRampToValueAtTime(0.001, blastAt + 0.05);
    charge.connect(chargeGain).connect(ctx.destination);
    charge.start(now);
    charge.stop(blastAt + 0.06);

    // 2. Sub-bass shockwave boom
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, blastAt);
    sub.frequency.exponentialRampToValueAtTime(28, blastAt + 0.9);
    subGain.gain.setValueAtTime(0.35, blastAt);
    subGain.gain.exponentialRampToValueAtTime(0.001, blastAt + 1.0);
    sub.connect(subGain).connect(ctx.destination);
    sub.start(blastAt);
    sub.stop(blastAt + 1.05);

    // 3. Filtered white-noise blast + debris roar
    const bufLen = Math.floor(ctx.sampleRate * 1.3);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.42));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, blastAt);
    filter.frequency.exponentialRampToValueAtTime(220, blastAt + 1.2);
    filter.Q.value = 0.7;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.32, blastAt);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, blastAt + 1.25);
    noise.connect(filter).connect(noiseGain).connect(ctx.destination);
    noise.start(blastAt);

    // 4. Crystalline glass-shatter chimes
    [2400, 3150, 4100, 5200, 3680, 6100].forEach((freq, i) => {
      const t = blastAt + i * 0.028;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, t + 0.22);
      g.gain.setValueAtTime(0.055, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });

    // 5. System power-down drop + static glitch as 404 screen appears
    const downAt = blastAt + 1.15;
    const down = ctx.createOscillator();
    const downGain = ctx.createGain();
    down.type = 'sawtooth';
    down.frequency.setValueAtTime(220, downAt);
    down.frequency.exponentialRampToValueAtTime(34, downAt + 0.55);
    downGain.gain.setValueAtTime(0.08, downAt);
    downGain.gain.exponentialRampToValueAtTime(0.001, downAt + 0.58);
    down.connect(downGain).connect(ctx.destination);
    down.start(downAt);
    down.stop(downAt + 0.6);
  } catch { /* audio unavailable */ }
}
