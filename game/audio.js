/* Double Take sound: tiny WebAudio chimes, synthesized — no audio files. */
(function () {
  "use strict";
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type, gainPeak) {
    const ac = ensureContext();
    if (!ac || !enabled) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const start = ac.currentTime + at;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.16, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.05);
  }

  window.DoubleTakeAudio = {
    setEnabled(value) { enabled = !!value; },
    isEnabled() { return enabled; },
    /* A find rings brighter as the combo climbs: pentatonic ladder. */
    found(combo) {
      const ladder = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
      const base = ladder[Math.min(combo, ladder.length - 1)];
      tone(base, 0, 0.34, "sine", 0.18);
      tone(base * 1.5, 0.07, 0.4, "triangle", 0.12);
      tone(base * 2, 0.14, 0.5, "sine", 0.08);
    },
    wrong() {
      tone(196, 0, 0.22, "triangle", 0.14);
      tone(155.56, 0.1, 0.3, "triangle", 0.12);
    },
    hint() {
      tone(987.77, 0, 0.3, "sine", 0.1);
      tone(1318.51, 0.12, 0.42, "sine", 0.1);
    },
    tick() { tone(1567.98, 0, 0.07, "square", 0.035); },
    win() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => tone(f, i * 0.13, 0.55, "triangle", 0.16));
      tone(1567.98, 0.72, 0.9, "sine", 0.12);
    },
    lose() {
      [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.18, 0.5, "triangle", 0.13));
    },
    click() { tone(739.99, 0, 0.09, "sine", 0.06); },
  };
})();
