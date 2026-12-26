/* ============ THE MUSIC ============
   An original piece, played live by the browser: soft piano, a warm pad and a little music box.
   One melody shape comes back all the way through, but the chords and speed follow the story. */
const music = (() => {
  // each chord: [low note, five notes going up]  (60 = middle C)
  const C  = [36, 55, 60, 62, 64, 67], G  = [43, 55, 59, 62, 67, 71], Am = [45, 52, 57, 60, 64, 67], F = [41, 53, 57, 60, 64, 69];
  const Em = [40, 52, 55, 59, 62, 67], Dm = [38, 53, 57, 60, 65, 69], Csus = [36, 55, 60, 65, 67, 72];
  const moods = {
    //         chords          speed     piano pattern     melody  music box  pad
    home:  {chords: [F, C, G, Am],   bpm: 60, steps: [0, 2, 4],          tune: .5, box: .5, pad: 1},
    quiet: {chords: [Am, F, C, G],   bpm: 60, steps: [0, 3, 5],          tune: .6, box: 0,  pad: .8},
    love:  {chords: [F, G, Em, Am, F, G, C, C], bpm: 76, steps: [0, 1, 2, 3, 4, 5, 6, 7], tune: 1, box: .35, pad: 1},
    warm:  {chords: [C, Em, F, G],   bpm: 70, steps: [0, 2, 3, 4, 6],    tune: .9, box: .2, pad: 1},
    drift: {chords: [Dm, Am, F, C],  bpm: 66, steps: [0, 2, 4, 5],       tune: .7, box: 0,  pad: .9},
    wait:  {chords: [Am, Em, F, Em], bpm: 58, steps: [0, 4],             tune: .6, box: 0,  pad: 1},
    xmas:  {chords: [C, Am, F, G],   bpm: 72, steps: [0, 2, 4, 6],       tune: .6, box: 1,  pad: .9},
    dawn:  {chords: [F, G, Csus, C], bpm: 62, steps: [0, 2, 3, 4, 6],    tune: 1,  box: .3, pad: 1}
  };
  const byScene = ['quiet', 'quiet', 'warm', 'love', 'love', 'drift', 'drift', 'wait', 'wait', 'xmas', 'warm', 'wait', 'dawn', 'home'];
  // the melody: for each bar, [beat, which chord note, how strong]
  const tune = [
    [[0, 4, 1], [1.5, 5, .8], [3, 3, .7]], [[0, 4, .9], [2, 2, .6]], [[0, 5, 1], [1.5, 4, .7], [2.5, 3, .7]], [[0, 3, .8]],
    [[.5, 3, .7], [1.5, 4, .8], [2.5, 5, 1]], [[0, 5, .9], [2, 4, .7]], [[0, 3, .8], [1.5, 2, .6], [2.5, 4, .8]], []
  ];
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  function build(ctx) {
    const out = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver(), limit = ctx.createDynamicsCompressor();
    const len = ctx.sampleRate * 3.2, air = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = air.getChannelData(c); let low = 0;
      for (let i = 0; i < len; i++) { low += ((Math.random() * 2 - 1) - low) * .22; d[i] = low * (1 - i / len) ** 2.6; }
    }
    room.buffer = air; wet.gain.value = .55; dry.gain.value = .8;
    limit.threshold.value = -14; limit.ratio.value = 4;
    dry.connect(limit); room.connect(wet).connect(limit); limit.connect(out).connect(ctx.destination);
    const voice = (t, dur) => { const g = ctx.createGain(); g.connect(dry); g.connect(room); return g; };

    function piano(m, t, v) {
      const g = voice(), f = ctx.createBiquadFilter(), long = 2.2 + (72 - m) * .05;
      f.type = 'lowpass'; f.frequency.setValueAtTime(900 + 2200 * v, t); f.frequency.exponentialRampToValueAtTime(420, t + long); f.connect(g);
      [[1, 1], [2, .32], [3, .1], [4.02, .04]].forEach(([k, a]) => {
        const o = ctx.createOscillator(), e = ctx.createGain(), end = t + long / Math.sqrt(k);
        o.frequency.value = hz(m) * k; o.detune.value = (Math.random() - .5) * 5;
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * v * .15, t + .012); e.gain.exponentialRampToValueAtTime(.0001, end);
        o.connect(e).connect(f); o.start(t); o.stop(end + .05);
      });
    }
    function box(m, t, v) {
      const g = voice();
      [[1, 1, 1.8], [3.99, .22, .5]].forEach(([k, a, long]) => {
        const o = ctx.createOscillator(), e = ctx.createGain();
        o.frequency.value = hz(m) * k;
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * v * .045, t + .004); e.gain.exponentialRampToValueAtTime(.0001, t + long);
        o.connect(e).connect(g); o.start(t); o.stop(t + long + .05);
      });
    }
    function pad(notes, t, dur, v) {
      const g = voice(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 520; f.connect(g);
      notes.forEach(m => [-6, 6].forEach(cents => {
        const o = ctx.createOscillator(), e = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = cents;
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(v * .016, t + dur * .45); e.gain.linearRampToValueAtTime(0, t + dur * 1.35);
        o.connect(e).connect(f); o.start(t); o.stop(t + dur * 1.4);
      }));
    }
    /* write one bar of music starting at time t, and return its length */
    function bar(name, n, t) {
      const m = moods[name], beat = 60 / m.bpm, chord = m.chords[n % m.chords.length], late = () => Math.random() * .018;
      pad([chord[0] + 12, chord[1], chord[2], chord[4]], t, beat * 4, m.pad);
      piano(chord[0], t + late(), .75);
      m.steps.forEach((s, i) => piano(chord[1 + [0, 2, 1, 3, 2, 4, 1, 3][s]], t + s * beat / 2 + late(), .3 + (i % 2) * .08));
      tune[n % 8].forEach(([b, note, v]) => piano(chord[note] + (chord[note] < 64 ? 12 : 0), t + b * beat + late(), v * m.tune * .85));
      if (m.box) [1, 2.5, 3.5].forEach((b, i) => { if ((n + i) % 2 === 0 || m.box === 1) box(chord[3 + (n + i) % 3] + 12, t + b * beat + late(), m.box); });
      return beat * 4;
    }
    return {out, bar};
  }

  let ctx, piece, timer, on = true, name = 'home', n = 0, nextBar = 0;
  function write() {   // stay a little ahead of what is being heard
    while (nextBar < ctx.currentTime + 1.2) nextBar += piece.bar(name, n++, Math.max(nextBar, ctx.currentTime + .05));
  }
  const LOUD = 1.7;   // the volume
  const fade = (to, s) => { const g = piece.out.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + s); };
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
  return {
    build, moods,
    start() {
      if (ctx) return;
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      ctx = new Audio(); ctx.resume();
      piece = build(ctx); piece.out.gain.value = 0; nextBar = ctx.currentTime + .2;
      fade(on ? LOUD : 0, 3);
      write(); timer = setInterval(() => { if (ctx.state === 'running') write(); }, 300);
    },
    mood(m) { const want = typeof m === 'string' && moods[m] ? m : byScene[+m] || 'quiet'; if (want !== name) { name = want; n = 0; } },
    toggle() { on = !on; if (ctx) fade(on ? LOUD : 0, .8); return on; }
  };
})();
