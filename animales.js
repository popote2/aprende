// «Atrapa el animal»: animales dibujados y animados (galopan, saltan, andan o vuelan). Dibujos propios.
// Animales dibujados y animados para «Atrapa el animal».
// animalSVG(id, s): s = { ph: fase del paso, run: 0..1 (0 quieto, 1 en marcha), blink: 0..1, look: 0..1 (mira a quien lo toca) }
var ANIMALS = (function () {
  function f(n) { return (+n).toFixed(1); }
  function darker(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return 'rgb(' + Math.round(r * k) + ',' + Math.round(g * k) + ',' + Math.round(b * k) + ')';
  }
  // ojos: de lado un ojo; al mirarte, dos ojos de frente
  function eyes(s, x, y, gap, r) {
    var h = (r * 1.2) * (1 - s.blink) + 0.3, o = '';
    var x1 = x - s.look * gap * 0.5, x2 = x + gap * (0.35 + s.look * 0.15);
    o += '<ellipse cx="' + f(x1) + '" cy="' + y + '" rx="' + r + '" ry="' + f(h) + '" fill="#2b1a10"/>';
    o += '<ellipse cx="' + f(x2) + '" cy="' + y + '" rx="' + f(r * (0.7 + 0.3 * s.look)) + '" ry="' + f(h) + '" fill="#2b1a10"/>';
    if (s.blink < 0.5) o += '<circle cx="' + f(x1 + r * 0.35) + '" cy="' + f(y - r * 0.4) + '" r="' + f(r * 0.35) + '" fill="#fff"/>';
    return o;
  }
  function leg(x, y, p, sp, far, front, run) {
    var a = run * (front ? sp.swingF : sp.swingB) * Math.sin(p);
    var air = Math.max(0, Math.cos(p));
    var b = run * (front ? -sp.kneeF : sp.kneeB) * air + (front ? -3 : 5) * (1 - run);
    var col = far ? darker(sp.leg, 0.82) : sp.leg, w = sp.legW, L1 = sp.L1, L2 = sp.L2;
    var paw = sp.hoof ? '<rect x="' + f(-w * 0.55) + '" y="' + f(L2 - 1) + '" width="' + f(w * 1.1) + '" height="5" rx="1.5" fill="' + sp.hoof + '"/>'
                      : '<ellipse cx="' + f(w * 0.25) + '" cy="' + f(L2 + 1) + '" rx="' + f(w * 0.75) + '" ry="' + f(w * 0.42) + '" fill="' + (far ? darker(sp.paw || sp.leg, 0.82) : (sp.paw || sp.leg)) + '"/>';
    return '<g transform="translate(' + f(x) + ',' + f(y) + ') rotate(' + f(a) + ')">' +
      '<path d="M' + f(-w * 0.7) + ' -4 Q' + f(-w * 0.8) + ' ' + f(L1 / 2) + ' ' + f(-w * 0.5) + ' ' + L1 + ' L' + f(w * 0.5) + ' ' + L1 + ' Q' + f(w * 0.8) + ' ' + f(L1 / 2) + ' ' + f(w * 0.7) + ' -4 Z" fill="' + col + '"/>' +
      '<g transform="translate(0,' + L1 + ') rotate(' + f(b) + ')"><path d="M' + f(-w * 0.5) + ' -2 L' + f(-w * 0.45) + ' ' + L2 + ' L' + f(w * 0.45) + ' ' + L2 + ' L' + f(w * 0.5) + ' -2 Z" fill="' + col + '"/>' + paw + '</g></g>';
  }
  // cuadrúpedo genérico: galope (o paso lento si sp.slow)
  function quad(sp, s) {
    var run = s.run, ph = s.ph;
    var bob = -sp.bob * run * Math.abs(Math.sin(ph)), pitch = sp.pitch * run * Math.sin(ph * 2);
    var o = '<g transform="translate(0,' + f(bob) + ') rotate(' + f(pitch) + ' 100 70)">';
    var F = sp.front, B = sp.back;
    o += leg(F[0] + 3, F[1] - 2, ph + Math.PI * 1.3, sp, true, true, run) + leg(B[0] + 3, B[1] - 2, ph + Math.PI * 0.3, sp, true, false, run);
    if (sp.tail) o += sp.tail(s, Math.sin(ph * 0.5 + 1) * (0.4 + run * 0.6), run);
    o += sp.body(s);
    o += leg(F[0], F[1], ph + Math.PI, sp, false, true, run) + leg(B[0], B[1], ph, sp, false, false, run);
    var hb = sp.headBob * run * Math.sin(ph * 2 + 1);
    o += '<g transform="translate(' + f(sp.head[0] + s.look * 2) + ',' + f(sp.head[1] + hb) + ')">' + sp.headSVG(s) + '</g>';
    return o + '</g>';
  }
  var A = {};
  // ---- LEÓN ----
  A.leon = { kind: 'quad', bob: 5, pitch: 4, headBob: 2.5, swingF: 34, swingB: 30, kneeF: 55, kneeB: 60, legW: 10, L1: 19, L2: 19, leg: '#eab04c', paw: '#f3c06a',
    front: [127, 82], back: [69, 82], head: [148, 46],
    tail: function (s, w, run) { return '<g transform="translate(54,62) rotate(' + f(18 * w - 25 * run) + ')"><path d="M0 0 Q-22 -6 -34 -22" stroke="#eab04c" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-36" cy="-25" rx="6" ry="8" fill="#a8551b" transform="rotate(-35 -36 -25)"/></g>'; },
    body: function () { return '<ellipse cx="100" cy="68" rx="50" ry="23" fill="#eab04c"/><ellipse cx="100" cy="78" rx="38" ry="10" fill="#f6cf85" opacity=".7"/>'; },
    headSVG: function (s) {
      var m = '', k, sc = 1 + 0.04 * s.run * Math.sin(s.ph * 2);
      for (k = 0; k < 14; k++) { var an = k / 14 * Math.PI * 2; m += 'L' + f(Math.cos(an - 0.22) * 26) + ' ' + f(Math.sin(an - 0.22) * 26) + ' Q' + f(Math.cos(an) * 33) + ' ' + f(Math.sin(an) * 33) + ' ' + f(Math.cos(an + 0.22) * 26) + ' ' + f(Math.sin(an + 0.22) * 26) + ' '; }
      var lk = s.look * 7;
      return '<g transform="scale(' + sc.toFixed(3) + ')"><path d="M' + m.slice(1) + 'Z" fill="#b5651d"/><circle r="25" fill="#c9752a"/></g>' +
        '<circle cx="-10" cy="-17" r="6" fill="#eab04c"/><circle cx="-10" cy="-17" r="3" fill="#c98a2e"/><circle cx="9" cy="-18" r="6" fill="#eab04c"/><circle cx="9" cy="-18" r="3" fill="#c98a2e"/>' +
        '<ellipse cx="2" cy="1" rx="18" ry="17" fill="#eab04c"/><ellipse cx="' + f(9 - lk) + '" cy="8" rx="11" ry="8" fill="#f8dca0"/>' +
        '<path d="M' + f(11 - lk) + ' 2 l4 0 l-2 3.5 Z" fill="#5a2d12"/>' +
        '<path d="M' + f(12 - lk) + ' 7 q-2 4 -6 3 M' + f(12 - lk) + ' 7 q2 4 6 3" stroke="#5a2d12" stroke-width="1.3" fill="none" stroke-linecap="round"/>' + eyes(s, 4, -5, 10, 2.6);
    } };
  // ---- GATO ----
  A.gato = { kind: 'quad', bob: 5, pitch: 5, headBob: 2, swingF: 36, swingB: 32, kneeF: 60, kneeB: 62, legW: 7, L1: 17, L2: 17, leg: '#f2a65a', paw: '#fff1e0',
    front: [128, 80], back: [72, 80], head: [146, 50],
    tail: function (s, w, run) { return '<g transform="translate(56,62) rotate(' + f(14 * w - 10 * run) + ')"><path d="M0 0 Q-18 -4 -24 -22 Q-28 -34 -20 -40" stroke="#f2a65a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-24 -26 Q-28 -34 -20 -40" stroke="#c97b35" stroke-width="6" fill="none" stroke-linecap="round"/></g>'; },
    body: function () { return '<ellipse cx="100" cy="68" rx="44" ry="17" fill="#f2a65a"/><path d="M84 52 q4 8 0 16 M98 51 q4 9 0 18 M112 52 q4 8 0 16" stroke="#c97b35" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="102" cy="77" rx="30" ry="7" fill="#fff1e0"/>'; },
    headSVG: function (s) {
      var lk = s.look * 6;
      return '<path d="M-14 -10 L-12 -30 L-1 -16 Z" fill="#f2a65a"/><path d="M-11 -14 L-11 -25 L-4 -16 Z" fill="#ffb3c1"/><path d="M4 -16 L14 -30 L17 -9 Z" fill="#f2a65a"/><path d="M7 -15 L13 -25 L15 -12 Z" fill="#ffb3c1"/>' +
        '<ellipse cx="1" cy="0" rx="19" ry="16" fill="#f2a65a"/><path d="M-6 -14 q2 5 0 9 M2 -15 q2 5 0 9" stroke="#c97b35" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="' + f(10 - lk) + '" cy="7" rx="9" ry="6" fill="#fff1e0"/><path d="M' + f(10 - lk) + ' 3 l3 0 l-1.5 2.5 Z" fill="#e5737f"/>' +
        '<path d="M' + f(16 - lk) + ' 6 l10 -2 M' + f(16 - lk) + ' 8 l10 1 M' + f(4 - lk) + ' 6 l-10 -2 M' + f(4 - lk) + ' 8 l-10 1" stroke="#7a5a40" stroke-width=".7"/>' +
        '<path d="M' + f(11 - lk) + ' 6 q-2 3 -5 2 M' + f(11 - lk) + ' 6 q2 3 5 2" stroke="#7a4a2a" stroke-width="1.1" fill="none"/>' + eyes(s, 3, -3, 10, 2.6).replace(/#2b1a10/g, '#2f6b2f');
    } };
  // ---- TIGRE ----
  A.tigre = { kind: 'quad', bob: 5, pitch: 4, headBob: 2.5, swingF: 34, swingB: 30, kneeF: 55, kneeB: 60, legW: 10, L1: 19, L2: 19, leg: '#f08a24', paw: '#fff3e0',
    front: [127, 82], back: [69, 82], head: [148, 48],
    tail: function (s, w, run) { return '<g transform="translate(54,62) rotate(' + f(16 * w - 20 * run) + ')"><path d="M0 0 Q-22 -4 -36 -18" stroke="#f08a24" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-14 -3 l1 -6 M-24 -8 l2 -6 M-33 -15 l3 -4" stroke="#222" stroke-width="2.5"/></g>'; },
    body: function () { return '<ellipse cx="100" cy="68" rx="50" ry="22" fill="#f08a24"/><ellipse cx="100" cy="80" rx="38" ry="9" fill="#fff3e0"/>' +
      '<path d="M70 50 q6 9 1 18 M86 47 q6 10 1 20 M102 46 q6 10 1 20 M118 47 q6 10 1 20 M132 52 q5 7 1 14" stroke="#222" stroke-width="4" fill="none" stroke-linecap="round"/>'; },
    headSVG: function (s) {
      var lk = s.look * 7;
      return '<circle cx="-12" cy="-16" r="6" fill="#f08a24"/><circle cx="-12" cy="-16" r="3" fill="#fff"/><circle cx="9" cy="-18" r="6" fill="#f08a24"/><circle cx="9" cy="-18" r="3" fill="#fff"/>' +
        '<ellipse cx="0" cy="0" rx="21" ry="18" fill="#f08a24"/><path d="M-4 -17 l2 6 M3 -18 l0 6 M-16 -4 l6 1 M-17 3 l6 0" stroke="#222" stroke-width="2.5" stroke-linecap="round"/>' +
        '<ellipse cx="' + f(9 - lk) + '" cy="8" rx="12" ry="8" fill="#fff3e0"/><path d="M' + f(10 - lk) + ' 2 l4 0 l-2 3.5 Z" fill="#5a2d12"/>' +
        '<path d="M' + f(12 - lk) + ' 7 q-2 4 -6 3 M' + f(12 - lk) + ' 7 q2 4 6 3" stroke="#5a2d12" stroke-width="1.3" fill="none"/>' + eyes(s, 3, -5, 10, 2.6);
    } };
  // ---- OSO ----
  A.oso = { kind: 'quad', bob: 4, pitch: 3, headBob: 2, swingF: 26, swingB: 24, kneeF: 40, kneeB: 45, legW: 14, L1: 15, L2: 15, leg: '#8b5a2b', paw: '#6b3f1a',
    front: [130, 84], back: [70, 84], head: [150, 52],
    tail: function () { return '<circle cx="48" cy="60" r="6" fill="#8b5a2b"/>'; },
    body: function () { return '<ellipse cx="100" cy="66" rx="54" ry="28" fill="#8b5a2b"/><ellipse cx="104" cy="78" rx="38" ry="10" fill="#a06a35"/>'; },
    headSVG: function (s) {
      var lk = s.look * 6;
      return '<circle cx="-12" cy="-16" r="7" fill="#8b5a2b"/><circle cx="-12" cy="-16" r="3.5" fill="#d9a066"/><circle cx="8" cy="-19" r="7" fill="#8b5a2b"/><circle cx="8" cy="-19" r="3.5" fill="#d9a066"/>' +
        '<circle cx="0" cy="0" r="20" fill="#8b5a2b"/><ellipse cx="' + f(11 - lk) + '" cy="7" rx="11" ry="8" fill="#d9a066"/><ellipse cx="' + f(13 - lk) + '" cy="3" rx="4" ry="3" fill="#2b1a10"/>' +
        '<path d="M' + f(13 - lk) + ' 6 v3 q-3 3 -6 1 M' + f(13 - lk) + ' 9 q3 3 6 1" stroke="#2b1a10" stroke-width="1.2" fill="none"/>' + eyes(s, 2, -5, 10, 2.4);
    } };
  // ---- PANDA ----
  A.panda = { kind: 'quad', bob: 4, pitch: 3, headBob: 2, swingF: 24, swingB: 22, kneeF: 38, kneeB: 42, legW: 14, L1: 15, L2: 14, leg: '#222222', paw: '#111111',
    front: [130, 84], back: [70, 84], head: [150, 52],
    tail: function () { return '<circle cx="48" cy="60" r="6" fill="#fff"/>'; },
    body: function () { return '<ellipse cx="100" cy="66" rx="54" ry="28" fill="#fafafa" stroke="#ddd" stroke-width="1"/><path d="M112 40 Q132 44 138 66 Q128 88 108 90 Q118 66 112 40 Z" fill="#222"/>'; },
    headSVG: function (s) {
      var lk = s.look * 6;
      return '<circle cx="-12" cy="-16" r="7.5" fill="#222"/><circle cx="8" cy="-19" r="7.5" fill="#222"/><circle cx="0" cy="0" r="20" fill="#fafafa" stroke="#ddd" stroke-width="1"/>' +
        '<ellipse cx="' + f(3 - s.look * 4) + '" cy="-4" rx="5.5" ry="7" fill="#222" transform="rotate(-20 3 -4)"/>' + (s.look > 0.3 ? '<ellipse cx="' + f(12 - lk * 0.3) + '" cy="-4" rx="5.5" ry="7" fill="#222" transform="rotate(20 12 -4)"/>' : '') +
        '<ellipse cx="' + f(13 - lk) + '" cy="7" rx="9" ry="6.5" fill="#fff"/><ellipse cx="' + f(14 - lk) + '" cy="4" rx="3.5" ry="2.5" fill="#222"/>' +
        '<path d="M' + f(14 - lk) + ' 6.5 v2.5 q-3 2 -5 0 M' + f(14 - lk) + ' 9 q3 2 5 0" stroke="#222" stroke-width="1.1" fill="none"/>' + eyes(s, 3, -4, 9, 1.8).replace(/#2b1a10/g, '#fff').replace(/fill="#fff"\/>$/, 'fill="#222"/>');
    } };
  // ---- ELEFANTE ----
  A.elefante = { kind: 'quad', slow: true, bob: 3, pitch: 2, headBob: 1.5, swingF: 20, swingB: 18, kneeF: 25, kneeB: 28, legW: 17, L1: 18, L2: 18, leg: '#9aa5b1', paw: '#c9d1d9',
    front: [128, 82], back: [68, 82], head: [150, 48],
    tail: function (s, w) { return '<g transform="translate(46,58) rotate(' + f(20 * w + 10) + ')"><path d="M0 0 Q-6 12 -4 22" stroke="#8a95a1" stroke-width="3" fill="none"/><ellipse cx="-4" cy="24" rx="3" ry="4" fill="#6b7480"/></g>'; },
    body: function () { return '<ellipse cx="98" cy="62" rx="56" ry="32" fill="#9aa5b1"/>'; },
    headSVG: function (s) {
      var tr = 12 * Math.sin(s.ph) * (0.3 + s.run * 0.7) + 6 * (1 - s.run) * Math.sin(s.ph * 0.5);
      var ear = 1 + 0.08 * Math.sin(s.ph * 1.5);
      return '<g transform="translate(-6,-2) scale(' + ear.toFixed(3) + ',1)"><path d="M0 -20 Q-26 -22 -24 4 Q-20 22 0 16 Z" fill="#8a95a1"/><path d="M-4 -14 Q-20 -14 -18 4 Q-14 14 -3 10 Z" fill="#f4b6c2" opacity=".6"/></g>' +
        '<circle cx="4" cy="-2" r="20" fill="#9aa5b1"/>' +
        '<g transform="translate(18,6) rotate(' + f(tr) + ')"><path d="M-6 -4 Q8 6 6 22 Q4 34 12 38 L16 34 Q10 30 12 20 Q14 2 4 -8 Z" fill="#9aa5b1"/></g>' +
        '<path d="M14 12 q6 2 8 -2" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' + eyes(s, 8, -6, 9, 2.4);
    } };
  // ---- TORO ----
  A.toro = { kind: 'quad', bob: 4, pitch: 3, headBob: 2, swingF: 30, swingB: 28, kneeF: 50, kneeB: 52, legW: 11, L1: 19, L2: 19, leg: '#3a2a22', hoof: '#111',
    front: [128, 82], back: [70, 82], head: [152, 54],
    tail: function (s, w, run) { return '<g transform="translate(50,58) rotate(' + f(25 * w + 20 - 30 * run) + ')"><path d="M0 0 Q-10 14 -8 26" stroke="#3a2a22" stroke-width="3" fill="none"/><ellipse cx="-8" cy="28" rx="4" ry="6" fill="#1a120e"/></g>'; },
    body: function () { return '<ellipse cx="100" cy="66" rx="52" ry="25" fill="#3a2a22"/><ellipse cx="126" cy="58" rx="22" ry="20" fill="#3a2a22"/>'; },
    headSVG: function (s) {
      var lk = s.look * 5;
      return '<path d="M-10 -14 Q-24 -20 -22 -32 Q-14 -22 -4 -18 Z" fill="#f3ead8"/><path d="M8 -16 Q20 -22 22 -34 Q26 -20 12 -10 Z" fill="#f3ead8"/>' +
        '<ellipse cx="-12" cy="-8" rx="7" ry="4" fill="#3a2a22" transform="rotate(-20 -12 -8)"/>' +
        '<path d="M-14 -12 Q0 -22 14 -12 Q20 6 14 16 Q0 22 -10 14 Q-18 2 -14 -12 Z" fill="#3a2a22"/>' +
        '<ellipse cx="' + f(8 - lk) + '" cy="12" rx="11" ry="7" fill="#c98a7a"/><circle cx="' + f(5 - lk) + '" cy="12" r="1.6" fill="#3a2a22"/><circle cx="' + f(11 - lk) + '" cy="12" r="1.6" fill="#3a2a22"/>' +
        eyes(s, 2, -3, 10, 2.4).replace(/#2b1a10/g, '#fff').replace(/r="([\d.]+)" fill="#fff"\/>/g, 'r="$1" fill="#3a2a22"/>');
    } };
  // ---- TORTUGA ----
  A.tortuga = { kind: 'quad', slow: true, bob: 1.5, pitch: 1, headBob: 2, swingF: 22, swingB: 22, kneeF: 18, kneeB: 18, legW: 11, L1: 8, L2: 8, leg: '#7cb342', paw: '#689f38',
    front: [126, 82], back: [74, 82], head: [146, 70],
    tail: function () { return '<path d="M58 80 L46 84 L58 86 Z" fill="#7cb342"/>'; },
    body: function () { return '<path d="M52 84 Q54 40 100 38 Q146 40 148 84 Z" fill="#8d6e3f"/><path d="M60 82 Q62 50 100 48 Q138 50 140 82" fill="none" stroke="#6d522c" stroke-width="2.5"/>' +
      '<path d="M80 48 L76 82 M100 46 V82 M120 48 L124 82 M64 66 H136" stroke="#6d522c" stroke-width="2.5"/><rect x="50" y="80" width="100" height="7" rx="3.5" fill="#c8a165"/>'; },
    headSVG: function (s) {
      var stretch = 3 * Math.sin(s.ph) * s.run;
      return '<path d="M-14 4 Q-6 -2 ' + f(4 + stretch) + ' -4 L' + f(4 + stretch) + ' 8 Q-6 10 -14 12 Z" fill="#7cb342"/>' +
        '<g transform="translate(' + f(10 + stretch) + ',0)"><ellipse cx="0" cy="0" rx="13" ry="11" fill="#7cb342"/><path d="M4 4 q4 2 7 -1" stroke="#33691e" stroke-width="1.4" fill="none"/>' + eyes(s, 2, -3, 7, 2.2) + '</g>';
    } };
  A.leon.name = 'leon'; A.gato.name = 'gato';
  // ---- CONEJO (salta) ----
  A.conejo = { kind: 'hop', draw: function (s) {
    var p = s.ph % (Math.PI * 2), run = s.run;
    var air = Math.max(0, Math.sin(p));                    // en el aire durante la mitad del ciclo
    var up = -26 * air * run, tilt = -14 * Math.cos(p) * air * run;
    var lk = s.look * 5;
    var legs = 30 * air * run;                             // las patas de atrás se estiran al saltar
    return '<g transform="translate(0,' + f(up) + ') rotate(' + f(tilt) + ' 100 80)">' +
      '<g transform="translate(76,84) rotate(' + f(legs) + ')"><ellipse cx="6" cy="0" rx="18" ry="7" fill="#d8cfc4"/></g>' +
      '<circle cx="66" cy="70" r="8" fill="#fff"/>' +
      '<ellipse cx="98" cy="68" rx="34" ry="22" fill="#c4b8aa"/><ellipse cx="102" cy="78" rx="22" ry="9" fill="#efe9e1"/>' +
      '<g transform="translate(118,84) rotate(' + f(-legs * 0.6) + ')"><rect x="-4" y="-6" width="8" height="14" rx="4" fill="#c4b8aa"/></g>' +
      '<g transform="translate(130,52)">' +
      '<g transform="rotate(' + f(-20 + 15 * air * run + s.look * 15) + ' -4 -12)"><ellipse cx="-8" cy="-34" rx="6" ry="20" fill="#c4b8aa"/><ellipse cx="-8" cy="-34" rx="3" ry="15" fill="#f4b6c2"/></g>' +
      '<g transform="rotate(' + f(-5 + 10 * air * run - s.look * 10) + ' 4 -12)"><ellipse cx="4" cy="-34" rx="6" ry="20" fill="#c4b8aa"/><ellipse cx="4" cy="-34" rx="3" ry="15" fill="#f4b6c2"/></g>' +
      '<ellipse cx="0" cy="0" rx="18" ry="16" fill="#c4b8aa"/><ellipse cx="' + f(9 - lk) + '" cy="6" rx="8" ry="6" fill="#efe9e1"/><path d="M' + f(11 - lk) + ' 2 l3 0 l-1.5 2.5 Z" fill="#e5737f"/>' +
      '<path d="M' + f(12 - lk) + ' 5 v2 q-2 2 -4 1 M' + f(12 - lk) + ' 7 q2 2 4 1" stroke="#7a5a40" stroke-width="1" fill="none"/>' + eyes(s, 2, -3, 9, 2.4) + '</g></g>';
  } };
  // ---- PATO (anda balanceándose) ----
  A.pato = { kind: 'waddle', draw: function (s) {
    var run = s.run, p = s.ph, rock = 8 * Math.sin(p) * run, lk = s.look * 5;
    function foot(a, ph2) { var lift = Math.max(0, Math.sin(ph2)) * 8 * run; return '<g transform="translate(' + a + ',96)"><rect x="-2" y="' + f(-16 - lift) + '" width="4" height="' + f(16) + '" fill="#ff9800"/><path d="M-4 ' + f(-lift) + ' L12 ' + f(-lift) + ' L10 ' + f(-5 - lift) + ' Z" fill="#ff9800"/></g>'; }
    return foot(96, p + Math.PI) + '<g transform="rotate(' + f(rock) + ' 100 92)">' +
      '<path d="M58 66 L44 58 L56 74 Z" fill="#fff"/><ellipse cx="96" cy="72" rx="38" ry="22" fill="#fff" stroke="#e3e3e3"/>' +
      '<path d="M78 66 Q96 58 112 70 Q98 82 80 76 Z" fill="#eceff1" stroke="#cfd8dc"/>' +
      '<path d="M124 64 Q130 40 128 34" stroke="#fff" stroke-width="16" stroke-linecap="round" fill="none"/>' +
      '<g transform="translate(130,30)"><circle r="15" fill="#fff" stroke="#e3e3e3"/><path d="M' + f(8 - lk) + ' 2 Q' + f(24 - lk) + ' 0 ' + f(26 - lk) + ' 6 Q' + f(18 - lk) + ' 10 ' + f(6 - lk) + ' 8 Z" fill="#ff9800"/>' + eyes(s, 0, -4, 8, 2.2) + '</g></g>' + foot(108, p);
  } };
  // ---- MARIPOSA (vuela) ----
  A.mariposa = { kind: 'fly', draw: function (s) {
    var flap = s.run > 0.1 ? Math.abs(Math.sin(s.ph * 2.2)) : 0.8 + 0.2 * Math.sin(s.ph);
    var k = 0.25 + 0.75 * flap, up = -6 * Math.sin(s.ph) * s.run;
    function wing(sx) {
      return '<g transform="translate(100,70) scale(' + f(sx * k) + ',1)"><path d="M0 0 Q30 -48 58 -34 Q66 -10 4 2 Z" fill="#ff8a00" stroke="#4a2a10" stroke-width="2"/>' +
        '<path d="M2 4 Q44 6 44 30 Q30 44 2 10 Z" fill="#ffb300" stroke="#4a2a10" stroke-width="2"/><circle cx="40" cy="-26" r="5" fill="#fff"/><circle cx="26" cy="22" r="4" fill="#fff"/></g>';
    }
    return '<g transform="translate(0,' + f(up) + ')">' + wing(-1) + wing(1) +
      '<ellipse cx="100" cy="72" rx="5" ry="22" fill="#4a2a10"/><circle cx="100" cy="48" r="7" fill="#4a2a10"/>' +
      '<path d="M98 42 Q92 28 86 26 M102 42 Q108 28 114 26" stroke="#4a2a10" stroke-width="1.6" fill="none"/>' +
      (s.look > 0.3 ? '<circle cx="97" cy="47" r="1.6" fill="#fff"/><circle cx="103" cy="47" r="1.6" fill="#fff"/>' : '') + '</g>';
  } };
  var SPEED = { leon: [2.1, 1.5], gato: [2.4, 1.6], tigre: [2.1, 1.5], oso: [1.7, 1.1], panda: [1.4, 0.8], elefante: [1.1, 0.6], toro: [2, 1.4],
                tortuga: [0.9, 0.25], conejo: [1.6, 1.4], pato: [2.2, 0.55], mariposa: [1.2, 0.9] };
  function svg(id, s) {
    var a = A[id], inner = a.kind === 'quad' ? quad(a, s) : a.draw(s);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 150" overflow="visible">' + inner + '</svg>';
  }
  return { svg: svg, speed: function (id) { return SPEED[id]; }, ids: Object.keys(SPEED), fly: function (id) { return A[id].kind === 'fly'; } };
})();
if (typeof module !== 'undefined') module.exports = ANIMALS;
