// Tiếng của trò chơi: tất cả tạo bằng WebAudio, không có tệp âm thanh. Chỉ kêu sau khi người chơi bấm nút trong trò chơi.
window.TIENG = (() => {
let AC = null, ra = null, nenL = [], henN = 0, tat = false; try { tat = localStorage.getItem('nguoi-giu-cua-tieng') === 'tat'; } catch (x) {}
const dung = c => { AC = c; const n = AC.createDynamicsCompressor(); ra = AC.createGain(); ra.gain.value = tat ? 0 : .8; ra.connect(n); n.connect(AC.destination); };
const bat = () => { try { if (!AC) dung(new AudioContext()); AC.resume().catch(() => {}); return true; } catch (x) { AC = null; return false; } };
const bien = (t0, to, len, dau = .006) => { const g = AC.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(to, t0 + dau); g.gain.exponentialRampToValueAtTime(.0008, t0 + len); g.connect(ra); return g; };
let on_ = null; const on = () => { if (on_?.sampleRate === AC.sampleRate) return on_; on_ = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const a = on_.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; return on_; };
const xi = (t, len, kieu, f, q, to, dau) => { const s = AC.createBufferSource(), b = AC.createBiquadFilter(); s.buffer = on(); b.type = kieu; b.frequency.setValueAtTime(f, t); b.Q.value = q; s.connect(b).connect(bien(t, to, len, dau)); s.start(t, Math.random()); s.stop(t + len + .05); return b; };
const note = (t, f, len, to, kieu = 'sine', truot = 0) => { const o = AC.createOscillator(); o.type = kieu; o.frequency.setValueAtTime(f * (1 + truot), t); o.frequency.exponentialRampToValueAtTime(f, t + .09); o.connect(bien(t, to, len)); o.start(t); o.stop(t + len + .05); };
const L = {
  thung: (t, k = 1) => { const o = AC.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(62, t + .16); o.connect(bien(t, .75 * k, .6)); o.start(t); o.stop(t + .7); xi(t, .06, 'lowpass', 900, .5, .25 * k); },
  cac: t => { xi(t, .075, 'bandpass', 1900, 2.5, 1.1, .002); note(t, 820, .05, .2, 'triangle'); },
  lat: t => { const b = xi(t, .22, 'bandpass', 1500, .8, .16, .05); b.frequency.exponentialRampToValueAtTime(4200, t + .2); },
  go: t => note(t, 210, .12, .28, 'triangle'),
  dung: t => [392, 523.3, 587.3, 784].forEach((f, i) => { const k = t + i * .17, d = i === 3 ? 1.7 : .8; note(k, f, d, .24, 'sine', -.05); note(k, f * 2, d * .5, .07, 'sine', -.05); }),
  buon: t => [587.3, 523.3, 440, 392, 293.7].forEach((f, i) => { const k = t + i * .55; note(k, f, 1.6, .2, 'sine', .04); note(k, f * 2, .7, .045); }),
  cua: t => { xi(t, 1.1, 'bandpass', 260, 5, .3, .35); for (const [d, k] of [[1.05, 1], [1.2, .5]]) { const o = AC.createOscillator(); o.frequency.setValueAtTime(95, t + d); o.frequency.exponentialRampToValueAtTime(38, t + d + .3); o.connect(bien(t + d, .9 * k, .9)); o.start(t + d); o.stop(t + d + 1); xi(t + d, .25, 'lowpass', 420, .7, .5 * k); } } };
const keu = (ten, tre = 0, k) => { if (AC && ra) L[ten](AC.currentTime + tre + .01, k); };
// nền đêm 1873: gió lửa trầm, tiếng nổ lách tách, trống dồn dần theo độ gấp (0..1)
let gap = 0; const nen = () => { if (!AC || nenL.length) return; const t = AC.currentTime; for (const [f, to] of [[170, .5], [620, .09]]) { const s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(), o = AC.createOscillator(), d = AC.createGain(); s.buffer = on(); s.loop = true; b.type = 'lowpass'; b.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + 2); o.frequency.value = .23 + f / 4000; d.gain.value = to * .35; o.connect(d).connect(g.gain); s.connect(b).connect(g).connect(ra); s.start(); o.start(); nenL.push([s, o, g]); }
  let trong = t + 1.2; henN = setInterval(() => { const n = AC.currentTime; if (Math.random() < .5) xi(n + Math.random() * .15, .03 + Math.random() * .05, 'highpass', 1800 + Math.random() * 2500, .7, .05 + Math.random() * .16, .002); if (n + .2 > trong) { trong = Math.max(trong, n); L.thung(trong, .34 + gap * .3); L.thung(trong + .24, .2 + gap * .2); trong += 2.1 - gap * 1.25; } }, 150); };
const thoiNen = () => { clearInterval(henN); if (AC) for (const [s, o, g] of nenL) { const t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .35); s.stop(t + 2); o.stop(t + 2); } nenL = []; };
return { bat, keu, nen, thoiNen, dung, L, set gap(v) { gap = Math.min(1, Math.max(0, v)); }, get tat() { return tat; }, doi() { tat = !tat; if (ra) ra.gain.setTargetAtTime(tat ? 0 : .8, AC.currentTime, .05); try { localStorage.setItem('nguoi-giu-cua-tieng', tat ? 'tat' : 'bat'); } catch (x) {} return tat; } };
})();
