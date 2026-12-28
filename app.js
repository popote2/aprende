(function () {
  'use strict';

  // ---------- Ajustes ----------
  var ROUND_MS = 20000;      // tiempo por operación (20 s)
  var LOCK_MS = 500;         // bloqueo anti doble pulsación
  var NEXT_OK_MS = 1800;     // pausa tras acierto
  var NEXT_FAIL_MS = 3000;   // pausa tras fallo / tiempo agotado
  var STORAGE_KEY = 'sumas.aciertos';
  // Ajustes del rincón de padres (se guardan en este dispositivo)
  var SETTINGS_KEY = 'sumas.ajustes';
  var settings = { timer: 20, maxNum: 10, letters: null, hiddenModes: [], myVoice: true, dictLevel: 0, roach: true, engTheme: 0, review: true, lower: false };
  try {
    var savedSettings = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    if (savedSettings) Object.keys(settings).forEach(function (k) {
      if (savedSettings[k] !== undefined) settings[k] = savedSettings[k];
    });
  } catch (e) {}
  function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }
  // «Leer en minúsculas» (rincón de padres): los juegos de leer pasan a minúscula (lo hace el CSS con la clase .lower)
  function applyLower() { document.body.classList.toggle('lower', !!settings.lower); }
  applyLower();
  // nombres propios: en minúsculas, con la primera letra en mayúscula («Inés»)
  var PROPER_NAMES = ['INES'];
  function properCls(w, i) { return i === 0 && w && PROPER_NAMES.indexOf(String(w.text || '').replace(/[ÁÉÍÓÚ]/g, function (c) { return 'AEIOU'.charAt('ÁÉÍÓÚ'.indexOf(c)); })) >= 0 ? ' proper' : ''; }

  // Lo que más falla: { math: { '3 + 4': [aciertos, fallos] }, syl: {...}, word: {...} }
  var STATS_KEY = 'sumas.fallos';
  var stats = { math: {}, syl: {}, word: {}, build: {}, trace: {}, write: {}, miss: {}, color: {}, english: {}, body: {}, ennum: {}, spell: {}, count: {}, lower: {} };
  try {
    var savedStats = JSON.parse(localStorage.getItem(STATS_KEY));
    if (savedStats) ['math', 'syl', 'word', 'build', 'trace', 'write', 'miss', 'color', 'english', 'body', 'ennum', 'spell', 'count', 'lower'].forEach(function (k) { if (savedStats[k]) stats[k] = savedStats[k]; });
  } catch (e) {}
  function record(cat, key, ok) {
    var e = stats[cat][key] || (stats[cat][key] = [0, 0]);
    e[ok ? 0 : 1]++;
    try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch (err) {}
  }

  // Repaso: lo que ha fallado sale más a menudo (3 de cada 10 veces), hasta que lo
  // acierta 3 veces por cada fallo
  function weakOf(cat, key) {
    var e = stats[cat] && stats[cat][key];
    return e && e[1] > 0 && e[0] < e[1] * 3;
  }
  function pickReview(list, cat, keyFn) {
    if (settings.review !== false && Math.random() < 0.3) {
      var weak = list.filter(function (x) { return weakOf(cat, keyFn(x)); });
      if (weak.length) return pick(weak);
    }
    return pick(list);
  }

  var WORDS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];

  // ---------- Elementos ----------
  var elA = document.getElementById('a');
  var elB = document.getElementById('b');
  var elMsg = document.getElementById('msg');
  var elScore = document.getElementById('score');
  var elScoreBox = elScore.parentNode;
  var elTimer = document.getElementById('timerFill');
  var elStart = document.getElementById('start');
  var elOp = document.getElementById('op');
  var elHome = document.getElementById('home');
  var elHome2 = document.getElementById('home2');
  var elGame = document.getElementById('game');
  var elReader = document.getElementById('reader');
  var elPic = document.getElementById('pic');
  var elPicEmoji = document.getElementById('picEmoji');
  var elSyls = document.getElementById('syls');
  var elNextWord = document.getElementById('nextWord');
  var elHome3 = document.getElementById('home3');
  var elSylScreen = document.getElementById('sylScreen');
  var elLetterC = document.getElementById('letterC');
  var elLetterV = document.getElementById('letterV');
  var elBigSyl = document.getElementById('bigSyl');
  var elExamples = document.getElementById('examples');
  var elSum = document.querySelector('.sum');
  var elHelpBtn = document.getElementById('helpBtn');
  var elHelp = document.getElementById('helpPanel');
  var elHelpOp = document.getElementById('helpOp');
  var elDots = document.getElementById('dots');
  var modeButtons = Array.prototype.slice.call(document.querySelectorAll('.mode[data-mode]'));
  var buttons = Array.prototype.slice.call(document.querySelectorAll('#options .opt'));

  // ---------- Estado ----------
  var state = 'idle';        // idle | playing | feedback
  var mode = 'sum';          // sum | sub | read | syl | sylq | wordq | build | trace
  var current = null;        // { a, b, result }
  var lockUntil = 0;
  var roundTimer = null;
  var nextTimer = null;
  var score = loadScore();
  var elScore2 = document.getElementById('score2');
  var elScore3 = document.getElementById('score3');
  var elScore4 = document.getElementById('score4');
  var elScore5 = document.getElementById('score5');
  var elScore6 = document.getElementById('score6');
  var elScore7 = document.getElementById('score7');
  var elScore8 = document.getElementById('score8');
  var elScore9 = document.getElementById('score9');
  var elScore10 = document.getElementById('score10');
  var elScore11 = document.getElementById('score11');
  var elScore12 = document.getElementById('score12');
  var elScore13 = document.getElementById('score13');
  var elScore14 = document.getElementById('score14');
  var elScore15 = document.getElementById('score15');
  var elScore16 = document.getElementById('score16');
  var elScore17 = document.getElementById('score17');
  var elScore18 = document.getElementById('score18');
  var elScore19 = document.getElementById('score19');
  var elScore20 = document.getElementById('score20');
  var elScore21 = document.getElementById('score21');
  var elScore22 = document.getElementById('score22');
  var elScore23 = document.getElementById('score23');
  var elScore24 = document.getElementById('score24');
  elScore.textContent = elScore2.textContent = elScore3.textContent = elScore4.textContent = elScore5.textContent = elScore6.textContent = elScore7.textContent = elScore8.textContent = elScore9.textContent = elScore10.textContent = elScore11.textContent = elScore12.textContent = elScore13.textContent = elScore14.textContent = elScore15.textContent = elScore16.textContent = elScore17.textContent = elScore18.textContent = elScore19.textContent = elScore20.textContent = elScore21.textContent = elScore22.textContent = elScore23.textContent = elScore24.textContent = score;

  // Todas las operaciones posibles, para elegir de forma uniforme
  //  sumas:  a + b con resultado 0-10
  //  restas: a − b con a de 0 a 10 y b <= a (resultado 0-10, nunca negativo)
  var PAIRS = { sum: [], sub: [] };
  for (var i = 0; i <= 10; i++) {
    for (var j = 0; i + j <= 10; j++) PAIRS.sum.push([i, j]);
    for (var k2 = 0; k2 <= i; k2++) PAIRS.sub.push([i, k2]);
  }

  // ---------- Utilidades ----------
  function randInt(max) { return Math.floor(Math.random() * max); }

  function shuffle(arr) {
    for (var k = arr.length - 1; k > 0; k--) {
      var r = randInt(k + 1);
      var t = arr[k]; arr[k] = arr[r]; arr[r] = t;
    }
    return arr;
  }

  function loadScore() {
    try { return parseInt(localStorage.getItem(STORAGE_KEY), 10) || 0; } catch (e) { return 0; }
  }

  // ---------- Premios: una pegatina nueva cada 10 estrellas, en álbumes (premios.js) ----------
  // Al llenar un álbum empieza el siguiente. A veces la pegatina sale dorada.
  var STARS_PER_STICKER = 10;
  var GOLD_CHANCE = 0.2;              // más o menos 1 de cada 5
  var ALBUMES = [], STICKERS = [];    // STICKERS: todas seguidas { e, clip, album }
  (window.ALBUMES || []).forEach(function (a, ai) {
    var al = { name: a[0], icon: a[1], start: STICKERS.length, n: a[2].length };
    a[2].forEach(function (st) { STICKERS.push({ e: st[0], clip: window.premioClip(st[1]), album: ai }); });
    ALBUMES.push(al);
  });
  var PRIZE_KEY = 'sumas.premios';
  var prizes = null;                  // { got: pegatinas ganadas, stars: estrellas hacia la siguiente, gold: [índices] }
  try { prizes = JSON.parse(localStorage.getItem(PRIZE_KEY)); } catch (e) {}
  if (!prizes || typeof prizes.got !== 'number') {
    // antes solo había el álbum de animales: se respeta lo que ya tenía
    var firstN = ALBUMES.length ? ALBUMES[0].n : 0;
    var gotOld = Math.min(Math.floor(score / STARS_PER_STICKER), firstN);
    prizes = { got: gotOld, stars: gotOld >= firstN ? 0 : score % STARS_PER_STICKER, gold: [] };
    savePrizes();
  }
  if (!prizes.gold) prizes.gold = [];
  // Dibujo de una pegatina: emoji o imagen propia (premios/*.svg)
  function stickerArt(e) {
    if (!/\.svg$/.test(e)) return document.createTextNode(e);
    var img = document.createElement('img');
    img.className = 'st-img';
    img.src = e;
    img.alt = '';
    img.draggable = false;
    img.style.width = img.style.height = '1.15em';   // tamaño de un emoji, aunque falte el CSS
    return img;
  }
  function savePrizes() { try { localStorage.setItem(PRIZE_KEY, JSON.stringify(prizes)); } catch (e) {} }
  function stickersOwned() { return Math.min(prizes.got, STICKERS.length); }
  function albumDone(ai) { return prizes.got >= ALBUMES[ai].start + ALBUMES[ai].n; }
  function currentAlbum() {   // el primero que no está completo (o el último)
    for (var i = 0; i < ALBUMES.length; i++) if (!albumDone(i)) return i;
    return ALBUMES.length - 1;
  }

  // Un acierto más: el contador es el mismo en todos los juegos.
  // Devuelve la pegatina nueva si con esta estrella se gana una.
  // Qué pegatinas son de oro: fijo para cada pegatina (≈1 de cada 5), así es igual en todos los aparatos
  function isGold(k) {
    var x = Math.imul(k + 7, 0x9e3779b1) >>> 0;
    x ^= x >>> 15; x = Math.imul(x, 0x45d9f3b) >>> 0; x ^= x >>> 16;
    return (x >>> 0) % 100 < GOLD_CHANCE * 100;
  }
  // own: undefined = cuenta para las estrellas de siempre; true/false = el juego lleva su propia cuenta
  // (true: toca premio ahora; false: suma el acierto pero sin premio ni estrella del álbum)
  function addPoint(own) {
    score++;
    saveScore();
    var prize = null;
    if (prizes.got < STICKERS.length && (own === undefined ? ++prizes.stars >= STARS_PER_STICKER : own)) {
      if (own === undefined) prizes.stars = 0;
      var k = prizes.got++;
      var gold = isGold(k);
      if (gold) prizes.gold.push(k);
      var st = STICKERS[k], al = ALBUMES[st.album];
      prize = { e: st.e, clip: st.clip, gold: gold, done: k === al.start + al.n - 1 ? st.album : -1 };
    }
    savePrizes();
    updateAlbumDots();
    [elScore, elScore2, elScore3, elScore4, elScore5, elScore6, elScore7, elScore8, elScore9, elScore10, elScore11, elScore12, elScore13, elScore14, elScore15, elScore16, elScore17, elScore18, elScore19, elScore20, elScore21, elScore22, elScore23, elScore24].forEach(function (el) {
      el.textContent = score;
      var box = el.parentNode;
      box.classList.remove('bump');
      void box.offsetWidth;
      box.classList.add('bump');
    });
    return prize;
  }

  function saveScore() {
    try { localStorage.setItem(STORAGE_KEY, String(score)); } catch (e) { /* sin almacenamiento */ }
  }

  // ---------- Sonido: grabaciones reales (si existen) o voz sintética ----------
  // Si en la carpeta audio/ hay grabaciones, se usan; si falta alguna, esa frase
  // se dice con la voz del sistema. Ver audio/LEEME.txt.
  var CLIPS = { 'muy-bien': '¡Muy bien Inés!', 'uy': '¡Casi!' };
  CLIPS['quedan'] = 'Quedan...';
  CLIPS['son'] = 'Son...';
  // Leer: una grabación por palabra y por sílaba (ver palabras.js)
  var PALABRAS = window.PALABRAS || [];
  PALABRAS.forEach(function (p) {
    var sils = p[0].split('-');
    CLIPS[window.palabraClip(p[0])] = sils.join('').toLowerCase();
    sils.forEach(function (s, i) { CLIPS[window.silabaClip(sils, i)] = s.toLowerCase(); });
  });
  // Sílabas: "La eme con la a, ma." + "Como en..." + palabra de ejemplo + letras sueltas
  var SILABAS = window.SILABAS || [];
  var LETRAS = { a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', m: 'eme', p: 'pe', l: 'ele', s: 'ese',
                 t: 'te', n: 'ene', d: 'de', b: 'be', c: 'ce', f: 'efe', g: 'ge', r: 'erre',
                 v: 'uve', j: 'jota', 'ñ': 'eñe', z: 'zeta', ll: 'elle', ch: 'che', y: 'i griega',
                 h: 'hache' };
  (window.MAS_PALABRAS || []).concat(window.PALABRAS_LARGAS || [], window.NUMEROS_PALABRAS || []).forEach(function (p) {
    CLIPS[window.palabraClip(p[0])] = p[0].replace(/-/g, '').toLowerCase();
  });
  CLIPS['como-en'] = 'Como en...';
  CLIPS['y'] = 'y';
  CLIPS['premio'] = '¡Un premio para ti!';
  CLIPS['premio-oro'] = '¡Una pegatina de oro!';
  CLIPS['colores'] = 'Lleva cada color a su nombre.';
  CLIPS['ingles'] = 'Escucha en inglés y toca el dibujo.';
  if (window.dineroTextos) {
    var dnT = window.dineroTextos();
    Object.keys(dnT).forEach(function (k) { CLIPS[k] = dnT[k]; });
    var biT = window.bichosTextos ? window.bichosTextos() : {};
    Object.keys(biT).forEach(function (k) { CLIPS[k] = biT[k]; });
  }
  CLIPS['cuerpo'] = 'Escucha en inglés y toca esa parte del cuerpo.';
  (window.CUERPO || []).forEach(function (p) {
    CLIPS['bt-' + p[0]] = 'Touch your ' + p[0] + '!';
    CLIPS['bn-' + p[0]] = p[0];
    CLIPS['be-' + p[0]] = (p[2] ? 'son ' : 'es ') + p[1] + '.';
  });
  (window.INGLES || []).forEach(function (t) {
    t[2].forEach(function (w) { CLIPS[window.inglesClip(w[0])] = w[0]; CLIPS[window.esClip(w[1])] = 'es ' + w[1] + '.'; });
  });
  CLIPS['cucaracha'] = '¡Ay! ¡Ay! ¡Una cucaracha!';
  CLIPS['readpic'] = 'Lee la palabra y toca su dibujo.';
  CLIPS['memory'] = 'Busca las parejas: el dibujo y su palabra.';
  CLIPS['fish'] = 'Pesca el pez que tiene el nombre del dibujo.';
  CLIPS['sino'] = 'Lee la frase. ¿Es verdad? Toca sí o no.';
  CLIPS['elves'] = '¡Ayuda al elfo! Mete en el saco los regalos de la suma. Luego toca listo.';
  CLIPS['mas'] = 'más';
  CLIPS['lcount'] = 'Lee la frase, cuenta, y escribe el número con el dedo.';
  CLIPS['no-entiendo'] = 'No lo entiendo. Escríbelo otra vez.';
  CLIPS['paint'] = 'Lee la frase. Toca el personaje, y luego su color.';
  CLIPS['elige-personaje'] = 'Primero toca un personaje.';
  CLIPS['place'] = 'Lee la frase, y pon los personajes que dice. Luego toca listo.';
  CLIPS['pn-faltan'] = 'Faltan.';
  CLIPS['pn-sobran'] = 'Sobran.';
  CLIPS['elige-color'] = 'Primero elige un color.';
  CLIPS['reyes'] = 'Lee la carta de los Reyes, y mete en el saco los regalos que pide. Luego toca listo.';
  CLIPS['quiero'] = 'Quiero';
  CLIPS['arbol'] = 'Lee la frase, y decora el árbol. Luego toca listo.';
  CLIPS['arbol-lleno'] = '¡Qué árbol tan bonito!';
  CLIPS['donde'] = 'Lee dónde está el elfo, y toca ese sitio.';
  CLIPS['elfcol'] = 'Lee el color y toca el elfo de ese color.';
  CLIPS['elf-faltan'] = 'Faltan regalos.';
  CLIPS['elf-sobran'] = 'Sobran regalos.';
  CLIPS['jojojo'] = '¡Jo, jo, jo!';
  CLIPS['sorpresa-elfo'] = '¡Hola Inés! ¡Soy un elfo de Papá Noel!';
  CLIPS['sorpresa-noel'] = '¡Jo, jo, jo! ¡Feliz Navidad, Inés!';
  CLIPS['spell'] = 'Escucha la palabra y toca sus letras.';
  CLIPS['spellani'] = 'Atrapa el animal tocándolo, y escribe su nombre.';
  CLIPS['ennum'] = 'Escucha el número en inglés y toca su cuadro.';
  (window.MAS_NUMEROS || []).forEach(function (w) { CLIPS[window.inglesClip(w[0])] = w[0]; CLIPS[window.esClip(w[1])] = 'es ' + w[1] + '.'; });
  CLIPS['sorpresa-zapatero'] = '¡Mira! ¡Un zapatero!';
  CLIPS['sorpresa-palometa'] = '¡Uy! ¡Una palometa!';
  CLIPS['album-completo'] = '¡Álbum completo! ¡Muy bien Inés!';
  CLIPS['album-nuevo'] = '¡Empieza un álbum nuevo!';
  // Nombres de las pegatinas (si no, nunca se descargan y no suenan)
  (window.ALBUMES || []).forEach(function (a) {
    a[2].forEach(function (st) { CLIPS[window.premioClip(st[1])] = st[1] + '.'; });
  });
  SILABAS.forEach(function (x) {
    var syl = x[0].toLowerCase(), ls = window.letrasDe(syl);
    CLIPS[window.silabaClip([x[0]], 0)] = 'La ' + (LETRAS[ls[0]] || ls[0]) + ' con la ' + ls[1] + ', ' + syl + '.';
    x[1].forEach(function (ex) { CLIPS[window.palabraClip(ex[0])] = ex[0].replace(/-/g, '').toLowerCase(); });
    ls.forEach(function (l) { CLIPS[window.letraClip(l)] = 'La ' + (LETRAS[l] || l) + '.'; });
    if (ls[0] !== 'h') CLIPS['q-' + window.clipNorm(syl)] = syl + '.';   // juego: solo la sílaba
  });
  for (var n = 0; n <= 10; n++) {
    CLIPS['era-' + n] = 'Era el ' + WORDS[n] + '.';
    CLIPS['si-a-' + n] = 'Si a ' + WORDS[n] + ',';       // ayuda de restas
    CLIPS['quito-' + n] = 'le quito ' + WORDS[n] + ',';
    CLIPS['pongo-' + n] = 'le pongo ' + WORDS[n] + ',';     // ayuda de sumas
  }

  // En iOS el AudioContext debe crearse dentro de un toque del usuario, así que
  // aquí solo se descargan los archivos; se decodifican al pulsar + o −.
  var AC = window.AudioContext || window.webkitAudioContext;
  var audioCtx = null;
  var raw = {};              // nombre -> ArrayBuffer descargado
  var buffers = {};          // nombre -> AudioBuffer ya decodificado
  var available = {};        // nombre -> true si existe el archivo
  var currentSource = null;
  var htmlAudio = null;      // reproductor de respaldo (<audio>), desbloqueado en el toque
  var playToken = 0;         // invalida secuencias anteriores
  // Grabaciones de los padres ("Tu voz", ahora desactivado: necesita https://).
  // Si myRaw/myUrl tienen algo, se usa en lugar de las de audio/
  var myRaw = {}, myBuf = {}, myUrl = {};
  function useMine(item) { return item.mine || settings.myVoice !== false; }

  function clipUrl(name) { return 'audio/' + name + '.mp3'; }

  var clipAsked = {};
  function loadClips() {   // se llama al principio y otra vez al final (los juegos de más abajo añaden sus frases)
    if (!window.fetch) return;
    Object.keys(CLIPS).forEach(function (name) {
      if (clipAsked[name]) return;
      clipAsked[name] = true;
      fetch(clipUrl(name))
        .then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function (data) { raw[name] = data; available[name] = true; decodeClip(name); })
        .catch(function () { /* no hay grabación: se usará la voz sintética */ });
    });
  }

  function decodeClip(name) {
    if (!audioCtx || !raw[name] || buffers[name]) return;
    var data = raw[name].slice(0);   // decodeAudioData "consume" el buffer
    try {
      var p = audioCtx.decodeAudioData(data,
        function (buf) { buffers[name] = buf; },
        function () { /* no se pudo decodificar: se usará el respaldo */ });
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  // Quita el silencio del principio y del final y sube un poco el volumen si se grabó flojo
  function trimBuffer(buf) {
    try {
      var d = buf.getChannelData(0), n = d.length, max = 0, k;
      for (k = 0; k < n; k++) { var v = Math.abs(d[k]); if (v > max) max = v; }
      if (!max) return buf;
      var th = max * 0.04, a = 0, b = n - 1;
      while (a < n && Math.abs(d[a]) < th) a++;
      while (b > a && Math.abs(d[b]) < th) b--;
      var sr = buf.sampleRate;
      a = Math.max(0, a - Math.round(sr * 0.08));
      b = Math.min(n, b + Math.round(sr * 0.15));
      var gain = Math.min(4, 0.9 / max);
      var out = audioCtx.createBuffer(buf.numberOfChannels, b - a, sr);
      for (var c = 0; c < buf.numberOfChannels; c++) {
        var src = buf.getChannelData(c), dst = out.getChannelData(c);
        for (k = 0; k < b - a; k++) dst[k] = src[a + k] * gain;
      }
      return out;
    } catch (e) { return buf; }
  }
  function decodeMine(name) {
    if (!audioCtx || !myRaw[name] || myBuf[name]) return;
    var raw0 = myRaw[name];
    try {
      var p = audioCtx.decodeAudioData(raw0.slice(0),
        function (buf) { if (myRaw[name] === raw0) myBuf[name] = trimBuffer(buf); },
        function () { /* se usará el reproductor <audio> */ });
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  function resumeCtx() {
    if (audioCtx && audioCtx.state !== 'running') {   // 'suspended' o 'interrupted' (iOS)
      try { var p = audioCtx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
  }

  // Voz sintética: se elige la más natural disponible
  var synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  var voice = null;

  function voiceScore(v) {
    var s = 0, name = v.name || '';
    if (/^es[-_]ES$/i.test(v.lang)) s += 4; else if (/^es/i.test(v.lang)) s += 2; else return -1;
    if (/natural|neural|premium|enhanced|mejorad|online/i.test(name)) s += 6;
    if (/google/i.test(name)) s += 4;
    if (/m[oó]nica|paulina|marisol|elvira|helena|laura|dalia|lucia|luc[ií]a/i.test(name)) s += 2;
    if (v.localService === false) s += 1;
    // voces de baja calidad o "de broma"
    if (/compact|espeak|eloquence|eddy|flo|grandma|grandpa|abuel|reed|rocko|sandy|shelley/i.test(name)) s -= 6;
    return s;
  }

  function pickVoice() {
    if (!synth) return;
    try {
      var best = null, bestScore = -1;
      (synth.getVoices() || []).forEach(function (v) {
        var sc = voiceScore(v);
        if (sc > bestScore) { best = v; bestScore = sc; }
      });
      voice = best;
    } catch (e) { voice = null; }
  }

  if (synth) {
    pickVoice();
    try { synth.addEventListener('voiceschanged', pickVoice); } catch (e) { synth.onvoiceschanged = pickVoice; }
  }

  function speak(text, pitch, rate, volume, done) {
    if (!synth || typeof SpeechSynthesisUtterance === 'undefined') { if (done) done(); return; }
    try {
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'es-ES';
      if (voice) u.voice = voice;
      u.pitch = pitch || 1;
      u.rate = rate || 1;
      if (volume !== undefined) u.volume = volume;
      if (done) { u.onend = done; u.onerror = done; }
      synth.speak(u);
    } catch (e) { if (done) done(); }
  }

  function stopSound() {
    playToken++;
    if (currentSource) { try { currentSource.stop(); } catch (e) {} currentSource = null; }
    if (htmlAudio) { try { htmlAudio.onended = htmlAudio.onerror = null; htmlAudio.pause(); } catch (e) {} }
    if (synth) { try { synth.cancel(); } catch (e) {} }
  }

  // Reproduce una lista de frases seguidas: [{ clip, pitch, rate }]
  // Orden de preferencia: Web Audio -> <audio> -> voz sintética
  var audioLog = [];          // últimos sonidos intentados (se ve en el Rincón de padres)
  function logAudio(t) { audioLog.push(t); if (audioLog.length > 6) audioLog.shift(); }
  function play(list, onDone) {
    stopSound();
    resumeCtx();
    var token = playToken;
    var i = 0;
    (function next() {
      if (token !== playToken) return;
      if (i >= list.length) { if (onDone) onDone(); return; }
      var item = list[i++];
      if (item.onStart) item.onStart();
      var buf = (useMine(item) && myBuf[item.clip]) || buffers[item.clip];
      var mineUrl = useMine(item) && myUrl[item.clip];
      if (mineUrl && !myBuf[item.clip]) buf = null;   // aún sin decodificar: mejor <audio> con tu voz

      if (buf && audioCtx && audioCtx.state === 'running') {
        try {
          var src = audioCtx.createBufferSource();
          src.buffer = buf;
          src.connect(audioCtx.destination);
          src.onended = next;
          currentSource = src;
          src.start(0);
          logAudio(item.clip + ':motor');
          return;
        } catch (e) { /* probamos el siguiente método */ }
      }

      if (htmlAudio && (mineUrl || available[item.clip])) {
        var done = false;
        var go = function () { if (!done) { done = true; next(); } };
        var fallback = function (err) {
          if (done) return; done = true;
          logAudio(item.clip + ':respaldo-falla(' + ((err && (err.name || err.type)) || '?') + ')→voz');
          speak(CLIPS[item.clip], item.pitch, item.rate, undefined, next);
        };
        try {
          htmlAudio.onended = go;
          htmlAudio.onerror = fallback;
          htmlAudio.src = mineUrl || clipUrl(item.clip);
          htmlAudio.muted = false;
          var p = htmlAudio.play();
          if (p && p.catch) p.catch(fallback);
          logAudio(item.clip + ':respaldo');
          return;
        } catch (e) { /* probamos la voz sintética */ }
      }

      logAudio(item.clip + ':voz(' + (available[item.clip] ? 'hay' : 'sin descargar') + ',' + (synth ? 'sí' : 'no') + ')');
      speak(CLIPS[item.clip], item.pitch, item.rate, undefined, next);
    })();
  }

  // Debe llamarse dentro de un toque del usuario (requisito de iOS/Safari y Chrome)
  function unlockSound() {
    // iOS 17+: que suene aunque el dispositivo esté en modo silencio
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}

    if (!audioCtx && AC) { try { audioCtx = new AC(); } catch (e) { audioCtx = null; } }
    if (audioCtx) {
      resumeCtx();
      try {   // sonido vacío: termina de "despertar" el audio en iOS
        var s = audioCtx.createBufferSource();
        s.buffer = audioCtx.createBuffer(1, 1, 22050);
        s.connect(audioCtx.destination);
        s.start(0);
      } catch (e) {}
      Object.keys(raw).forEach(decodeClip);
      Object.keys(myRaw).forEach(decodeMine);
    }

    // Reproductor <audio> de respaldo, desbloqueado con este mismo toque
    if (!htmlAudio && typeof Audio !== 'undefined') {
      try {
        htmlAudio = new Audio();
        htmlAudio.setAttribute('playsinline', '');
        htmlAudio.preload = 'auto';
        htmlAudio.muted = true;
        htmlAudio.src = clipUrl('uy');
        var p = htmlAudio.play();
        if (p && p.then) p.then(function () { htmlAudio.pause(); }, function () {});
      } catch (e) { htmlAudio = null; }
    }

    pickVoice();
    speak(' ', 1, 1, 0);
  }

  loadClips();

  // ---------- Temporizador visual ----------
  function startBar() {
    elTimer.classList.remove('run', 'paused');
    void elTimer.offsetWidth;            // reinicia la animación
    elTimer.style.animationDuration = ROUND_MS + 'ms';
    elTimer.style.setProperty('--round', ROUND_MS + 'ms');
    elTimer.classList.add('run');
  }

  function pauseBar() { elTimer.classList.add('paused'); }

  // ---------- Ayuda: círculos que se juntan (sumas) o se quitan (restas) ----------
  var helpTimers = [];
  var helpToken = 0;
  var helpUsed = false;

  function clearHelp() {
    helpToken++;
    helpTimers.forEach(clearTimeout);
    helpTimers = [];
  }

  function resetHelp() {
    clearHelp();
    helpUsed = false;
    elSum.classList.remove('helping');
    elHelp.hidden = true;
    elDots.innerHTML = '';
  }

  function later(ms, fn) {
    var tok = helpToken;
    helpTimers.push(setTimeout(function () { if (tok === helpToken) fn(); }, ms));
  }

  // Dice una frase y sigue cuando ha terminado Y han pasado al menos minMs
  function sayThen(clip, minMs, cb) {
    var tok = helpToken, t0 = Date.now(), fired = false;
    function go() {
      if (fired || tok !== helpToken) return;
      fired = true;
      later(Math.max(0, minMs - (Date.now() - t0)) + 250, cb);
    }
    play([{ clip: clip, pitch: 1, rate: 0.9 }], go);
    later(Math.max(minMs, 4000), go);   // por si el audio no avisa al terminar
  }

  function startHelp() {
    if (mode !== 'sub' || state !== 'playing' || helpUsed) return;
    helpUsed = true;
    clearTimeout(roundTimer);            // con ayuda no hay prisa: se para el tiempo
    pauseBar();
    elHelpBtn.hidden = true;
    clearHelp();

    var a = current.a, b = current.b, isSum = mode === 'sum';
    elHelpOp.innerHTML = '<span class="ha">' + a + '</span> ' + (isSum ? '+' : '−') +
                         ' <span class="hb">' + b + '</span>';
    elDots.innerHTML = '';
    elDots.style.setProperty('--cols', Math.max(1, Math.min(isSum ? a + b : a, 5)));
    var dots = [];
    function addDot(cls, delay) {
      var d = document.createElement('span');
      d.className = 'dot' + (cls ? ' ' + cls : '');
      d.style.animationDelay = delay + 'ms';
      elDots.appendChild(d);
      dots.push(d);
      return d;
    }
    for (var k = 0; k < a; k++) addDot('', k * 90);
    elSum.classList.add('helping');
    elHelp.hidden = false;

    if (isSum) {
      // 1) "Si a dos," aparecen los azules  2) "le pongo tres," llegan los rojos uno a uno
      // 3) saltan todos y "Son..." (Inés los cuenta y contesta)
      sayThen('si-a-' + a, a * 90 + 400, function () {
        for (var q = 0; q < b; q++) later(300 + q * 450, function () { addDot('add', 0); });
        sayThen('pongo-' + b, 300 + b * 450 + 200, function () {
          dots.forEach(function (dot, k) {
            dot.style.animationDelay = (k * 120) + 'ms';
            dot.classList.add('stay');
          });
          play([{ clip: 'son', pitch: 1, rate: 0.9 }]);
        });
      });
      return;
    }

    // 1) "Si a cinco," mientras aparecen los círculos
    sayThen('si-a-' + a, a * 90 + 400, function () {
      // 2) "le quito tres," y se van quitando uno a uno (desde el final)
      for (var q = 0; q < b; q++) {
        (function (dot, q) {
          later(300 + q * 450, function () {
            dot.style.animationDelay = '0ms';
            dot.classList.add('gone');
          });
        })(dots[a - 1 - q], q);
      }
      sayThen('quito-' + b, 300 + b * 450 + 200, function () {
        // 3) los que quedan saltan y "Quedan..." (Inés los cuenta y contesta)
        dots.slice(0, a - b).forEach(function (dot, k) {
          dot.style.animationDelay = (k * 120) + 'ms';
          dot.classList.add('stay');
        });
        play([{ clip: 'quedan', pitch: 1, rate: 0.9 }]);
      });
    });
  }

  // ---------- Rondas ----------
  // 4 opciones: la correcta y 3 cercanas (±1, ±2; ±3 solo si hace falta en 0, 1, 9, 10)
  var N_OPTIONS = 4;
  function makeOptions(result) {
    function near(d) {
      return [result - d, result + d].filter(function (n) { return n >= 0 && n <= 10; });
    }
    var wrong = shuffle(near(1).concat(near(2)));
    if (wrong.length < N_OPTIONS - 1) wrong = wrong.concat(shuffle(near(3)));
    return shuffle([result].concat(wrong.slice(0, N_OPTIONS - 1)));
  }

  function newRound() {
    clearTimeout(roundTimer);
    clearTimeout(nextTimer);

    // solo operaciones con números hasta el máximo elegido (5 o 10)
    var list = PAIRS[mode].filter(function (p) {
      return (mode === 'sum' ? p[0] + p[1] : p[0]) <= settings.maxNum;
    });
    var pair;
    do { pair = pickReview(list, 'math', function (q) { return q[0] + (mode === 'sum' ? ' + ' : ' − ') + q[1]; }); }
    while (current && list.length > 1 && pair[0] === current.a && pair[1] === current.b);

    var result = mode === 'sum' ? pair[0] + pair[1] : pair[0] - pair[1];
    current = { a: pair[0], b: pair[1], result: result };
    var opts = makeOptions(current.result);

    elA.textContent = current.a;
    elB.textContent = current.b;
    elOp.textContent = mode === 'sum' ? '+' : '−';
    elOp.setAttribute('aria-label', mode === 'sum' ? 'más' : 'menos');
    elMsg.hidden = true;
    resetHelp();
    elHelpBtn.hidden = mode === 'sum';   // en sumas, sin ayuda (solo en restas)
    buttons.forEach(function (btn, idx) {
      btn.className = 'opt';
      btn.textContent = opts[idx];
      btn.dataset.value = opts[idx];
      btn.setAttribute('aria-label', WORDS[opts[idx]]);
    });

    state = 'playing';
    lockUntil = Date.now() + LOCK_MS;
    ROUND_MS = settings.timer * 1000;
    elTimer.parentNode.style.visibility = ROUND_MS ? '' : 'hidden';   // "sin tiempo": no hay barra
    if (ROUND_MS) {
      startBar();
      roundTimer = setTimeout(function () { finish(null, null); }, ROUND_MS);
    }
  }

  function finish(value, pressed) {
    if (state !== 'playing') return;
    state = 'feedback';
    clearTimeout(roundTimer);
    pauseBar();
    clearHelp();                // los círculos se quedan a la vista, pero se para la animación
    elHelpBtn.hidden = true;
    lockUntil = Date.now() + LOCK_MS;

    var ok = value === current.result;
    record('math', current.a + (mode === 'sum' ? ' + ' : ' − ') + current.b, ok);

    buttons.forEach(function (btn) {
      var v = Number(btn.dataset.value);
      if (v === current.result) btn.classList.add('correct');
      else if (btn === pressed) btn.classList.add('wrong');
      else btn.classList.add('dim');
    });

    elMsg.className = 'msg' + (ok ? '' : ' almost');
    elMsg.textContent = ok ? '¡Muy bien Inés!' : '¡Casi!';
    elMsg.hidden = false;

    var prize = null;
    if (ok) {
      prize = addPoint();
      play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }]);
    } else {
      play([
        { clip: 'uy', pitch: 1.1, rate: 0.95 },
        { clip: 'era-' + current.result, pitch: 1, rate: 0.95 }
      ]);
    }

    if (prize) nextTimer = setTimeout(function () { showReward(prize, newRound); }, NEXT_OK_MS);
    else nextTimer = setTimeout(newRound, ok ? NEXT_OK_MS : NEXT_FAIL_MS);
  }

  // ---------- Eventos ----------
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (state !== 'playing' || Date.now() < lockUntil) return;
      finish(Number(btn.dataset.value), btn);
    });
  });

  // Inicio: elegir sumas, restas o leer
  modeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      mode = btn.dataset.mode;
      current = null;
      elStart.hidden = true;
      elStart.style.display = 'none';   // por si el navegador tuviera un CSS antiguo
      unlockSound();
      elGame.hidden = elReader.hidden = elSylScreen.hidden = elQuiz.hidden = elTrace.hidden = elColors.hidden = elBodyG.hidden = elMoney.hidden = elEnNum.hidden = elSpell.hidden = elMemo.hidden = elFish.hidden = elSino.hidden = elElves.hidden = elElfCol.hidden = elLCount.hidden = elPaint.hidden = elPlace.hidden = elReyes.hidden = elArbol.hidden = elDonde.hidden = elCarta.hidden = elBebes.hidden = elTren.hidden = elGlobos.hidden = true;
      if (mode === 'globos') {
        startGlobos();
      } else if (mode === 'tren') {
        startTren();
      } else if (mode === 'bebes') {
        startBebes();
      } else if (mode === 'tcarta') {
        startCarta();
      } else if (mode === 'donde') {
        startDonde();
      } else if (mode === 'arbol') {
        startArbol();
      } else if (mode === 'reyes') {
        startReyes();
      } else if (mode === 'paint') {
        startPaint();
      } else if (mode === 'place') {
        startPlace();
      } else if (mode === 'lcount') {
        startLCount();
      } else if (mode === 'elves') {
        startElves();
      } else if (mode === 'elfcol') {
        startElfCol();
      } else if (mode === 'sino') {
        startSino();
      } else if (mode === 'memory') {
        startMemo();
      } else if (mode === 'fish') {
        startFish();
      } else if (mode === 'spell' || mode === 'spellani') {
        startSpell(mode === 'spellani');
      } else if (mode === 'ennum') {
        startEnNum();
      } else if (mode === 'money' || mode === 'bugs') {
        startMoney(mode);
      } else if (mode === 'colors') {
        startColors();
      } else if (mode === 'body') {
        startBody();
      } else if (mode === 'sylq' || mode === 'wordq' || mode === 'readpic' || mode === 'build' || mode === 'english') {
        startQuiz(mode);
      } else if (mode === 'trace' || mode === 'tlow' || mode === 'tword' || mode === 'tmiss') {
        startTrace(mode);
      } else if (mode === 'read') {
        elReader.hidden = false;
        showWord();
      } else if (mode === 'syl') {
        elSylScreen.hidden = false;
        if (!sylAllowed(sylIndex)) stepSyl(1); else showSyl();
      } else {
        if (mode !== 'sub') mode = 'sum';
        elGame.hidden = false;
        newRound();
      }
    });
  });

  elHelpBtn.addEventListener('click', startHelp);

  // Casita: volver a la pantalla de elegir
  function goHome() {
    clearTimeout(roundTimer);
    clearTimeout(nextTimer);
    stopSound();
    pauseBar();
    resetHelp();
    elHelpBtn.hidden = true;
    state = 'idle';
    elReader.hidden = true;
    elSylScreen.hidden = true;
    clearSylTimers();
    stopQuiz();
    stopTrace();
    stopColors();
    stopBody();
    stopMoney();
    stopEnNum();
    stopSpell();
    stopMemo();
    stopFish();
    stopSino();
    stopElves();
    stopElfCol();
    stopLCount();
    stopPaint();
    stopPlace();
    stopReyes();
    stopArbol();
    stopDonde();
    stopCarta();
    stopBebes();
    stopTren();
    stopGlobos();
    elAlbum.hidden = true;
    elParents.hidden = true;
    applyModes();
    elGame.hidden = false;
    elStart.style.display = '';
    elStart.hidden = false;
  }
  elHome.addEventListener('click', goHome);
  elHome2.addEventListener('click', goHome);
  elHome3.addEventListener('click', goHome);
  document.getElementById('home4').addEventListener('click', goHome);
  document.getElementById('home5').addEventListener('click', goHome);

  // ---------- Leer: palabras por sílabas ----------
  var deck = [];
  var word = null;            // { sils: [...], emoji, clip }
  var nextSyl = 0;            // sílaba que toca si se leen en orden

  function showWord() {
    stopSound();
    if (!PALABRAS.length) return;
    if (!deck.length) {
      deck = shuffle(PALABRAS.slice());
      if (word && deck.length > 1 && deck[0][0] === word.text) deck.push(deck.shift());
    }
    var p = deck.shift();
    word = { text: p[0], sils: p[0].split('-'), emoji: p[1], clip: window.palabraClip(p[0]) };
    nextSyl = 0;

    elPicEmoji.textContent = word.emoji;
    elPic.classList.remove('cheer', 'revealed');   // el dibujo empieza oculto: sin pistas
    elSyls.innerHTML = '';
    elSyls.style.setProperty('--n', word.sils.length);
    word.sils.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'syl' + properCls({ text: word.sils.join('') }, i);
      b.textContent = s;                    // con su tilde (LE-ÓN)
      b.setAttribute('aria-label', s.toLowerCase());
      b.addEventListener('click', function () { tapSyl(i, b); });
      elSyls.appendChild(b);
    });
  }

  function noTildes(s) {
    return s.replace(/[ÁÉÍÓÚ]/g, function (c) { return 'AEIOU'.charAt('ÁÉÍÓÚ'.indexOf(c)); });
  }

  function bounce(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }

  function sayWord() {
    bounce(elPic, 'cheer');
    Array.prototype.forEach.call(elSyls.children, function (b, k) {
      b.style.animationDelay = (k * 80) + 'ms';
      bounce(b, 'lit');
    });
    play([{ clip: word.clip, pitch: 1, rate: 0.9 }]);
  }

  function tapSyl(i, btn) {
    btn.style.animationDelay = '0ms';
    bounce(btn, 'lit');
    var clip = window.silabaClip(word.sils, i);

    // Si se han tocado todas en orden, al final se dice la palabra entera
    nextSyl = (i === nextSyl) ? nextSyl + 1 : (i === 0 ? 1 : 0);
    if (nextSyl === word.sils.length) {
      nextSyl = 0;
      var w = word;
      play([{ clip: clip, pitch: 1, rate: 0.9 }], function () {
        setTimeout(function () { if (word === w) sayWord(); }, 250);
      });
    } else {
      play([{ clip: clip, pitch: 1, rate: 0.9 }]);
    }
  }

  // Altavoz: dice la palabra y entonces se muestra el dibujo
  elPic.addEventListener('click', function () {
    if (!word) return;
    nextSyl = 0;
    elPic.classList.add('revealed');
    sayWord();
  });
  elNextWord.addEventListener('click', showWord);

  // ---------- Sílabas: la M con la A, MA, como en MANO ----------
  var SYL_KEY = 'sumas.silaba';
  var sylIndex = 0;
  try { sylIndex = parseInt(localStorage.getItem(SYL_KEY), 10) || 0; } catch (e) {}

  function sylItem() { return SILABAS[sylIndex]; }

  // "La eme con la a, ma. Como en... mano y mamá" (cada dibujo salta cuando se nombra)
  function explainSyl() {
    var x = sylItem(), btns = elExamples.children;
    bounce(elBigSyl, 'lit');
    var list = [
      { clip: window.silabaClip([x[0]], 0), pitch: 1, rate: 0.9 },
      { clip: 'como-en', pitch: 1, rate: 0.9 }
    ];
    x[1].forEach(function (ex, k) {
      if (k > 0) list.push({ clip: 'y', pitch: 1, rate: 0.9 });
      list.push({ clip: window.palabraClip(ex[0]), pitch: 1, rate: 0.9,
                  onStart: function () { if (btns[k]) bounce(btns[k], 'lit'); } });
    });
    play(list);
  }

  // temporizador sencillo que se cancela al cambiar de sílaba o salir
  var sylTimers = [];
  function later2(ms, fn) { sylTimers.push(setTimeout(fn, ms)); }
  function clearSylTimers() { sylTimers.forEach(clearTimeout); sylTimers = []; }

  function showSyl() {
    if (!SILABAS.length) return;
    sylIndex = ((sylIndex % SILABAS.length) + SILABAS.length) % SILABAS.length;
    try { localStorage.setItem(SYL_KEY, String(sylIndex)); } catch (e) {}
    clearSylTimers();
    stopSound();

    var x = sylItem(), syl = x[0], ls = window.letrasDe(syl);
    elLetterC.textContent = ls[0];
    elLetterV.textContent = ls[1];
    elLetterC.setAttribute('aria-label', 'la ' + (LETRAS[ls[0].toLowerCase()] || ''));
    elLetterV.setAttribute('aria-label', 'la ' + ls[1].toLowerCase());
    elBigSyl.textContent = syl;

    // palabras de ejemplo, con la sílaba resaltada; se pueden tocar para oírlas
    elExamples.innerHTML = '';
    x[1].forEach(function (ex) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'example';
      btn.setAttribute('aria-label', ex[0].replace(/-/g, '').toLowerCase());
      var em = document.createElement('span');
      em.className = 'ex-emoji';
      em.textContent = ex[1];
      var word = document.createElement('span');
      word.className = 'ex-word';
      var marked = false;
      ex[0].split('-').forEach(function (part) {
        var txt = part;
        if (!marked && noTildes(txt).indexOf(syl) === 0) {
          var hl = document.createElement('span');
          hl.className = 'hl';
          hl.textContent = txt.slice(0, syl.length);
          word.appendChild(hl);
          txt = txt.slice(syl.length);
          marked = true;
        }
        if (txt) word.appendChild(document.createTextNode(txt));
      });
      btn.appendChild(em);
      btn.appendChild(word);
      btn.addEventListener('click', function () {
        clearSylTimers();
        bounce(btn, 'lit');
        play([{ clip: window.palabraClip(ex[0]), pitch: 1, rate: 0.9 }]);
      });
      elExamples.appendChild(btn);
    });

    elSylScreen.classList.remove('revealed');   // sin pistas hasta tocar la sílaba
  }

  elLetterC.addEventListener('click', function () {
    bounce(elLetterC, 'lit');
    play([{ clip: window.letraClip(window.letrasDe(sylItem()[0])[0]), pitch: 1, rate: 0.9 }]);
  });
  elLetterV.addEventListener('click', function () {
    bounce(elLetterV, 'lit');
    play([{ clip: window.letraClip(window.letrasDe(sylItem()[0])[1]), pitch: 1, rate: 0.9 }]);
  });
  // Al tocar la sílaba: suena la explicación y aparecen las letras y el ejemplo
  elBigSyl.addEventListener('click', function () {
    clearSylTimers();
    elSylScreen.classList.add('revealed');
    explainSyl();
  });
  // Con letras elegidas en el rincón de padres, se saltan las demás
  function sylAllowed(i) {
    if (!settings.letters || !settings.letters.length) return true;
    var x = SILABAS[((i % SILABAS.length) + SILABAS.length) % SILABAS.length];
    return settings.letters.indexOf(window.letrasDe(x[0])[0]) >= 0;
  }
  function stepSyl(d) {
    for (var k = 0; k < SILABAS.length; k++) {
      sylIndex += d;
      if (sylAllowed(sylIndex)) break;
    }
    showSyl();
  }
  document.getElementById('nextSyl').addEventListener('click', function () { stepSyl(1); });
  document.getElementById('prevSyl').addEventListener('click', function () { stepSyl(-1); });


  // ---------- Juegos: busca la sílaba que se oye y busca la palabra del dibujo ----------
  var elQuiz = document.getElementById('quiz');
  var elQuizEar = document.getElementById('quizEar');
  var elQuizPic = document.getElementById('quizPic');
  var elQuizMsg = document.getElementById('quizMsg');
  var elQuizAsk = document.getElementById('quizAsk');
  var elBuildSlots = document.getElementById('buildSlots');

  // El altavoz y el dibujo se ajustan al hueco real que queda entre la barra y los botones
  function fitQuiz() {
    if (elQuiz.hidden) return;
    var h = elQuizAsk.clientHeight, w = elQuizAsk.clientWidth;
    if (!w) return;
    var ear = Math.round(Math.max(50, Math.min(h * 0.78, w * 0.6, 300)));
    elQuizEar.style.width = elQuizEar.style.height = ear + 'px';
    if (quizMode === 'build') {
      // arriba el dibujo, abajo los huecos para las sílabas
      elQuizPic.style.fontSize = Math.round(Math.max(36, Math.min(h * 0.46, w * 0.5))) + 'px';
      var ns = quizItem ? quizItem.answer.sils.length : 2;
      elBuildSlots.style.fontSize = Math.round(Math.max(24, Math.min(h * 0.3, w * (ns > 3 ? 0.1 : ns > 2 ? 0.13 : 0.17)))) + 'px';
    } else {
      elQuizPic.style.fontSize = Math.round(Math.max(40, Math.min(h * 0.72, w * 0.6))) + 'px';
    }
    if (quizMode === 'readpic' && quizItem) {   // la palabra, lo más grande que quepa
      var nl = quizItem.answer.text.length + quizItem.answer.sils.length * 0.5;
      elQuizPic.style.fontSize = Math.round(Math.max(30, Math.min(h * 0.6, w * 1.5 / nl))) + 'px';
    }
  }
  // Reduce la letra de cada botón hasta que la palabra cabe entera
  function fitButtons() {
    quizButtons.forEach(function (btn) {
      if (btn.hidden) return;
      btn.style.fontSize = '';
      var fs = parseFloat(window.getComputedStyle(btn).fontSize) || 40;
      for (var k = 0; k < 30 && btn.scrollWidth > btn.clientWidth + 1 && fs > 12; k++) {
        fs *= 0.92;
        btn.style.fontSize = fs + 'px';
      }
    });
  }
  window.addEventListener('resize', function () { fitQuiz(); fitButtons(); });
  window.addEventListener('orientationchange', function () { setTimeout(function () { fitQuiz(); fitButtons(); }, 300); });
  var quizButtons = Array.prototype.slice.call(document.querySelectorAll('#quizOpts .opt'));
  var QUIZ_LEVEL_KEY = 'sumas.nivelSilabas';
  var QUIZ_PER_LEVEL = 10;          // aciertos para pasar a la siguiente letra
  var quizMode = null;              // sylq | wordq | build
  var quizState = 'idle';           // idle | playing | feedback
  var quizItem = null;
  var quizLast = null;
  var quizLock = 0;
  var quizTimers = [];
  function quizLater(ms, fn) { quizTimers.push(setTimeout(fn, ms)); }
  function stopQuiz() {
    quizTimers.forEach(clearTimeout); quizTimers = [];
    quizState = 'idle';
    elQuiz.hidden = true;
  }
  function pick(arr) { return arr[randInt(arr.length)]; }

  // Sílabas agrupadas por consonante, en el orden de palabras.js (sin la H, que no suena)
  var SYL_GROUPS = [];
  SILABAS.forEach(function (x) {
    var c = window.letrasDe(x[0])[0];
    if (c === 'H') return;
    var g = SYL_GROUPS[SYL_GROUPS.length - 1];
    if (!g || g.c !== c) SYL_GROUPS.push(g = { c: c, sils: [] });
    g.sils.push(x[0]);
  });
  // Cómo suena: BA y VA, YA y LLA, GE y JE suenan igual; nunca salen juntas
  function soundOf(syl) {
    return noTildes(syl).toLowerCase().replace(/^v/, 'b').replace(/^ll/, 'y').replace(/^g([ei])/, 'j$1');
  }
  var quizLevel = { groups: 3, hits: 0 };   // empieza con M, P y L
  try {
    var saved = JSON.parse(localStorage.getItem(QUIZ_LEVEL_KEY));
    if (saved && saved.groups) quizLevel = saved;
  } catch (e) {}
  function saveLevel() { try { localStorage.setItem(QUIZ_LEVEL_KEY, JSON.stringify(quizLevel)); } catch (e) {} }

  // Letras elegidas en el rincón de padres (o null = automático)
  function chosenGroups() {
    if (!settings.letters || !settings.letters.length) return null;
    var g = SYL_GROUPS.filter(function (x) { return settings.letters.indexOf(x.c) >= 0; });
    return g.length ? g : null;
  }

  function sylRound() {
    var groups = chosenGroups();
    var auto = !groups;
    if (auto) groups = SYL_GROUPS.slice(0, Math.min(Math.max(quizLevel.groups, 1), SYL_GROUPS.length));
    var n = groups.length;
    var pool = [];
    groups.forEach(function (g) { pool = pool.concat(g.sils); });
    // en automático, la mitad de las veces sale una sílaba de la última letra aprendida
    var target;
    do {
      target = (auto && n > 1 && Math.random() < 0.5) ? pick(groups[n - 1].sils) : pick(pool);
    } while (target === quizLast && pool.length > 1);
    var used = [soundOf(target)];
    var opts = [target];
    function tryAdd(list) {
      list = shuffle(list.slice());
      for (var k = 0; k < list.length; k++) {
        if (used.indexOf(soundOf(list[k])) < 0) { opts.push(list[k]); used.push(soundOf(list[k])); return; }
      }
    }
    var c = window.letrasDe(target)[0], v = window.letrasDe(target)[1];
    tryAdd(pool.filter(function (x) { return window.letrasDe(x)[0] === c; }));   // misma letra: MA / MO
    tryAdd(pool.filter(function (x) { return window.letrasDe(x)[1] === v; }));   // misma vocal: MA / PA
    for (var t = 0; t < 4 && opts.length < 4; t++) tryAdd(pool);
    return { answer: target, options: shuffle(opts), clip: 'q-' + window.clipNorm(target) };
  }

  // Palabras para el juego del dibujo: las de leer y las de los ejemplos de sílabas
  var QUIZ_WORDS = [];
  (function () {
    var seen = {};
    function add(w, emoji) {
      var text = noTildes(w.replace(/-/g, ''));
      if (seen[text] || text.length > 8 || w.split('-').length > 3) return;
      seen[text] = true;
      QUIZ_WORDS.push({ text: text, sils: w.split('-'), emoji: emoji, clip: window.palabraClip(w) });   // text sin tildes; sils, con
    }
    (window.PALABRAS || []).forEach(function (p) { add(p[0], p[1]); });
    SILABAS.forEach(function (x) { x[1].forEach(function (ex) { add(ex[0], ex[1]); }); });
  })();
  // Números del 1 al 10: la cifra es el dibujo; salen una de cada cuatro veces
  var QUIZ_NUMS = (window.NUMEROS_PALABRAS || []).map(function (p) {
    return { text: noTildes(p[0].replace(/-/g, '')), sils: p[0].split('-'), emoji: p[1], num: true, clip: window.palabraClip(p[0]) };
  });

  // Lee y toca: la palabra escrita, sin voz, y 4 dibujos (los mismos parecidos que en «Mira y lee»)
  var readIntro = false;
  function readpicRound() {
    var r = wordRound(), seen = {};
    r.options = r.options.filter(function (o) { if (seen[o.emoji]) return false; seen[o.emoji] = true; return true; });
    return r;
  }
  function wordRound() {
    var target, pool = QUIZ_NUMS.length && Math.random() < 0.25 ? QUIZ_NUMS : QUIZ_WORDS;
    do { target = pickReview(pool, 'word', function (w) { return w.text; }); } while (target === quizLast && pool.length > 1);
    // con un número, las otras opciones también son números (CUATRO / CINCO, SEIS / SIETE...)
    var others = pool.filter(function (w) { return w !== target && w.emoji !== target.emoji && w.text !== target.text; });
    var opts = [target];
    function tryAdd(list) {
      list = shuffle(list.filter(function (w) { return opts.indexOf(w) < 0; }));
      if (list.length) opts.push(list[0]);
    }
    // palabras parecidas, para que haya que leerlas: CASA / CAMA / CAJA
    tryAdd(others.filter(function (w) { return w.sils[0] === target.sils[0]; }));
    tryAdd(others.filter(function (w) {
      return w.sils[w.sils.length - 1] === target.sils[target.sils.length - 1] || w.text.charAt(0) === target.text.charAt(0);
    }));
    while (opts.length < 4 && opts.length <= others.length) tryAdd(others);
    return { answer: target, options: shuffle(opts), clip: target.clip };
  }

  // Forma palabras: palabras de 3 y 4 sílabas cortas (PA-LO-MA, MA-RI-PO-SA, CA-NO-A...)
  var BUILD_WORDS = [];
  (function () {
    var seen = {};
    function add(w, emoji) {
      var sils = w.split('-'), text = noTildes(sils.join(''));
      if (seen[text] || sils.length < 3 || sils.length > 4) return;
      if (!sils.every(function (s) { return s.length <= 2; })) return;
      seen[text] = true;
      BUILD_WORDS.push({ text: text, sils: sils, emoji: emoji, clip: window.palabraClip(w) });
    }
    (window.PALABRAS || []).forEach(function (p) { add(p[0], p[1]); });
    SILABAS.forEach(function (x) { x[1].forEach(function (ex) { add(ex[0], ex[1]); }); });
    (window.PALABRAS_LARGAS || []).forEach(function (p) { add(p[0], p[1]); });
  })();
  var BUILD_POOL = [];   // sílabas para despistar (solo las que tienen su audio)
  SYL_GROUPS.forEach(function (g) { g.sils.forEach(function (s) { if (s.length === 2) BUILD_POOL.push(s); }); });

  function buildRound() {
    var target;
    do { target = pickReview(BUILD_WORDS, 'build', function (w) { return w.text; }); } while (target === quizLast && BUILD_WORDS.length > 1);
    var sounds = target.sils.map(soundOf);
    // nunca una que suene igual que una de las buenas (VA / BA)
    var cand = BUILD_POOL.filter(function (s) { return sounds.indexOf(soundOf(s)) < 0; });
    var similar = cand.filter(function (s) {
      return target.sils.some(function (t) { return t.charAt(0) === s.charAt(0) || t.charAt(1) === s.charAt(1); });
    });
    var extra = [], nExtra = Math.max(0, 4 - target.sils.length);   // siempre 4 botones grandes
    [shuffle(similar), shuffle(cand)].forEach(function (list) {
      for (var k = 0; k < list.length && extra.length < nExtra; k++) {
        if (extra.indexOf(list[k]) < 0) { extra.push(list[k]); break; }
      }
    });
    for (var k = 0; k < cand.length && extra.length < nExtra; k++) if (extra.indexOf(cand[k]) < 0) extra.push(cand[k]);
    return { answer: target, options: shuffle(target.sils.concat(extra)), step: 0, misses: 0, clip: target.clip };
  }

  // Sonido de la sílaba al colocarla (la R suave y la H no tienen grabación sola)
  function buildSylClip(w, i) {
    if (window.silabaClip(w.sils, i).indexOf('-suave') > 0) return null;
    var c = 'q-' + window.clipNorm(w.sils[i]);
    return CLIPS[c] ? c : null;
  }

  function sayBuildWord() {
    bounce(elQuizPic, 'cheer');
    play([{ clip: quizItem.answer.clip, pitch: 1, rate: 0.9 }]);
  }

  function buildTap(btn) {
    if (quizState !== 'playing' || Date.now() < quizLock || btn.classList.contains('used')) return;
    quizLock = Date.now() + 250;
    var item = quizItem, w = item.answer;
    if (btn.quizValue !== w.sils[item.step]) {
      item.misses++;
      bounce(btn, 'nope');
      play([{ clip: 'uy', pitch: 1.1, rate: 1 }]);
      if (item.misses >= 2) {          // ayuda: brilla la que toca
        var need = w.sils[item.step];
        quizButtons.some(function (b) {
          if (!b.hidden && !b.classList.contains('used') && b.quizValue === need) { b.classList.add('hint'); return true; }
        });
      }
      return;
    }
    btn.classList.remove('hint');
    btn.classList.add('used');
    var slot = elBuildSlots.children[item.step];
    slot.textContent = w.sils[item.step];
    slot.classList.add('filled');
    bounce(slot, 'lit');
    var clip = buildSylClip(w, item.step);
    item.step++;
    if (item.step < w.sils.length) {
      if (clip) play([{ clip: clip, pitch: 1, rate: 0.9 }]);
      return;
    }
    // palabra completa
    quizState = 'feedback';
    record('build', w.text, item.misses === 0);
    quizButtons.forEach(function (b) { b.classList.remove('hint'); if (!b.classList.contains('used')) b.classList.add('dim'); });
    elBuildSlots.classList.add('done');
    elQuizMsg.className = 'msg';
    elQuizMsg.textContent = '¡Muy bien Inés!';
    elQuizMsg.hidden = false;
    var prize = addPoint();
    var done = false;
    function next() {
      if (done || quizState !== 'feedback') return;
      done = true;
      if (prize) showReward(prize, quizRound); else quizRound();
    }
    var list = [{ clip: w.clip, pitch: 1, rate: 0.9, onStart: function () { bounce(elQuizPic, 'cheer'); } },
                { clip: 'muy-bien', pitch: 1.1, rate: 1 }];
    if (clip) list.unshift({ clip: clip, pitch: 1, rate: 0.9 });
    play(list, function () { quizLater(700, next); });
    quizLater(7000, next);
  }

  function startQuiz(m) {
    quizMode = m;
    quizLast = null;
    elQuiz.hidden = false;
    elQuiz.classList.toggle('words', m === 'wordq');
    elQuiz.classList.toggle('build', m === 'build');
    elQuiz.classList.toggle('english', m === 'english');
    elQuiz.classList.toggle('readpic', m === 'readpic');
    engIntro = m === 'english';
    readIntro = m === 'readpic';
    quizRound();
  }

  function quizRound() {
    quizTimers.forEach(clearTimeout); quizTimers = [];
    stopSound();
    quizItem = quizMode === 'sylq' ? sylRound() : quizMode === 'build' ? buildRound() : quizMode === 'english' ? engRound() : quizMode === 'readpic' ? readpicRound() : wordRound();
    quizLast = quizItem.answer;
    elQuizMsg.hidden = true;
    var earMode = quizMode === 'sylq' || quizMode === 'english';
    elQuizEar.hidden = !earMode;
    elQuizPic.hidden = earMode;
    elBuildSlots.hidden = quizMode !== 'build';
    if (quizMode === 'build') {
      elBuildSlots.className = 'build-slots';
      elBuildSlots.innerHTML = '';
      quizItem.answer.sils.forEach(function () {
        var sp = document.createElement('span');
        sp.className = 'bslot';
        elBuildSlots.appendChild(sp);
      });
    }
    if (quizMode === 'readpic') {
      // arriba, la palabra escrita (por sílabas); abajo, los dibujos
      elQuizPic.innerHTML = '';
      quizItem.answer.sils.forEach(function (sy, si) {
        var sp = document.createElement('span');
        sp.className = 'qsyl' + properCls(quizItem.answer, si);
        sp.textContent = sy;
        elQuizPic.appendChild(sp);
      });
      elQuizPic.classList.remove('qnum');
      elQuizPic.classList.add('qword');
      bounce(elQuizPic, 'cheer');
    } else if (!earMode) {
      elQuizPic.classList.remove('qword');
      elQuizPic.textContent = quizItem.answer.emoji;
      elQuizPic.classList.toggle('qnum', !!quizItem.answer.num);
      bounce(elQuizPic, 'cheer');
    }
    quizButtons.forEach(function (btn, k) {
      var o = quizItem.options[k];
      btn.className = 'opt';
      btn.hidden = !o;
      if (!o) return;
      if (quizMode === 'readpic') {   // un dibujo (o una cifra)
        btn.innerHTML = '<span class="eng-pic' + (o.num ? ' num' : '') + '">' + o.emoji + '</span>';
        btn.setAttribute('aria-label', o.text.toLowerCase());
        btn.style.setProperty('--len', o.num ? Math.max(o.emoji.length, 1.4) : 1.4);
        btn.quizValue = o;
        return;
      }
      if (quizMode === 'english') {   // un dibujo: emoji, cifra o mancha de color
        btn.innerHTML = engArt(o);
        btn.setAttribute('aria-label', o.es);
        btn.style.setProperty('--len', o.kind === 'num' ? Math.max(o.pic.length, 1.4) : 1.4);
        btn.quizValue = o;
        return;
      }
      var text = quizMode === 'wordq' ? o.text : o;
      btn.textContent = '';
      if (quizMode === 'wordq') {
        // separada en sílabas, cada una con su arco debajo: CA‿SA
        o.sils.forEach(function (sy, si) {
          var sp = document.createElement('span');
          sp.className = 'qsyl' + properCls(o, si);
          sp.textContent = sy;
          btn.appendChild(sp);
        });
        btn.setAttribute('aria-label', text);
      } else {
        btn.textContent = text;
        btn.removeAttribute('aria-label');
      }
      btn.style.setProperty('--len', Math.max(text.length + (quizMode === 'wordq' ? (o.sils.length - 1) * 0.4 : 0), 3));
      btn.quizValue = o;
    });
    quizState = 'playing';
    quizLock = Date.now() + LOCK_MS;
    fitQuiz();
    fitButtons();
    if (quizMode === 'sylq') askSyl();
    if (quizMode === 'english') askEng();
    if (quizMode === 'readpic' && readIntro) { readIntro = false; play([{ clip: 'readpic', pitch: 1, rate: 1 }]); }
    if (quizMode === 'build' || quizMode === 'wordq') sayBuildWord();   // dice la palabra del dibujo
  }

  function askSyl() {
    bounce(elQuizEar, 'lit');
    play([{ clip: quizItem.clip, pitch: 1, rate: 0.9 }]);
  }

  function quizAnswer(btn) {
    if (quizState !== 'playing' || Date.now() < quizLock) return;
    quizState = 'feedback';
    quizLock = Date.now() + LOCK_MS;
    var ok = btn.quizValue === quizItem.answer;
    if (quizMode === 'sylq') record('syl', quizItem.answer, ok);
    else if (quizMode === 'english') record('english', quizItem.answer.en, ok);
    else record('word', quizItem.answer.text, ok);
    quizButtons.forEach(function (b) {
      if (b.quizValue === quizItem.answer) b.classList.add('correct');
      else if (b === btn) b.classList.add('wrong');
      else b.classList.add('dim');
    });
    elQuizMsg.className = 'msg' + (ok ? '' : ' almost');
    elQuizMsg.textContent = ok ? '¡Muy bien Inés!' : '¡Casi!';
    elQuizMsg.hidden = false;

    var list;
    if (quizMode === 'sylq') {
      // al fallar se explica la buena: "La eme con la a, ma."
      list = ok ? [{ clip: 'muy-bien', pitch: 1.1, rate: 1 }]
                : [{ clip: 'uy', pitch: 1.1, rate: 0.95 },
                   { clip: window.silabaClip([quizItem.answer], 0), pitch: 1, rate: 0.9 }];
      if (ok && !chosenGroups() && ++quizLevel.hits >= QUIZ_PER_LEVEL && quizLevel.groups < SYL_GROUPS.length) {
        quizLevel.groups++;      // una letra nueva
        quizLevel.hits = 0;
      }
      saveLevel();
    } else if (quizMode === 'english') {
      // "¡Muy bien Inés! Cat... es gato."  (al fallar: "¡Casi! Cat... es gato.")
      var a = quizItem.answer;
      list = [{ clip: ok ? 'muy-bien' : 'uy', pitch: 1.1, rate: 1 },
              { clip: a.clip, pitch: 1, rate: 0.9 }, { clip: a.esClip, pitch: 1, rate: 0.95 }];
      if (ok && !settings.engTheme && ++eng.hits >= ENG_PER_LEVEL && eng.lvl < ENG_THEMES.length) {
        eng.lvl++;               // tema nuevo
        eng.hits = 0;
      }
      saveEng();
    } else {
      list = [{ clip: ok ? 'muy-bien' : 'uy', pitch: 1.1, rate: 1 },
              { clip: quizItem.answer.clip, pitch: 1, rate: 0.9 }];
    }
    var prize = ok ? addPoint() : null;
    // siguiente cuando acabe el audio (o, si algo falla, a los pocos segundos)
    var done = false;
    function next() {
      if (done || quizState !== 'feedback') return;
      done = true;
      if (prize) showReward(prize, quizRound); else quizRound();
    }
    play(list, function () { quizLater(ok ? 500 : 900, next); });
    quizLater(ok ? 4000 : 6000, next);
  }

  quizButtons.forEach(function (btn) {
    btn.addEventListener('click', function () { if (quizMode === 'build') buildTap(btn); else quizAnswer(btn); });
  });
  elQuizPic.addEventListener('click', function () {
    if (quizState === 'playing' && (quizMode === 'build' || quizMode === 'wordq')) sayBuildWord();
  });
  elQuizEar.addEventListener('click', function () {
    if (quizState !== 'playing') return;
    if (quizMode === 'english') askEng(); else askSyl();
  });

  document.addEventListener('visibilitychange', function () {
    if (quizState === 'idle' || rewardOpen) return;
    if (document.hidden) {
      quizTimers.forEach(clearTimeout); quizTimers = [];
      stopSound();
      quizState = 'feedback';
    } else {
      resumeCtx();
      quizRound();
    }
  });


  // ---------- Traza letras: repasar la letra con el dedo ----------
  // Cada letra son trazos en una caja de 100x100 (y hacia abajo), en el orden en que se escriben.
  function arc(cx, cy, rx, ry, a0, a1) {
    var pts = [], n = Math.max(8, Math.ceil(Math.abs(a1 - a0) / 6));
    for (var k = 0; k <= n; k++) {
      var a = (a0 + (a1 - a0) * k / n) * Math.PI / 180;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return pts;
  }
  function path() {   // une puntos sueltos y arcos en un solo trazo
    var out = [];
    Array.prototype.forEach.call(arguments, function (p) {
      if (typeof p[0] === 'number') out.push(p); else out = out.concat(p);
    });
    return out;
  }
  var tilde = [];
  for (var tk = 0; tk <= 20; tk++) tilde.push([30 + 40 * tk / 20, 13 - 5 * Math.sin(2 * Math.PI * tk / 20)]);
  var P_BOWL = path([28, 10], [52, 10], arc(52, 30, 22, 20, -90, 90), [28, 50]);
  var LETTER_STROKES = {
    A: [[[50, 10], [18, 90]], [[50, 10], [82, 90]], [[31, 62], [69, 62]]],
    E: [[[28, 10], [28, 90]], [[28, 10], [74, 10]], [[28, 50], [66, 50]], [[28, 90], [74, 90]]],
    I: [[[50, 10], [50, 90]]],
    O: [arc(50, 50, 32, 40, -90, -450)],
    U: [path([22, 10], arc(50, 58, 28, 32, 180, 0), [78, 10])],
    M: [[[18, 10], [18, 90]], [[18, 10], [50, 62], [82, 10], [82, 90]]],
    P: [[[28, 10], [28, 90]], P_BOWL],
    L: [[[30, 10], [30, 90], [74, 90]]],
    S: [path(arc(50, 30, 24, 20, -30, -270), arc(50, 70, 24, 20, -90, 150))],
    T: [[[18, 10], [82, 10]], [[50, 10], [50, 90]]],
    N: [[[22, 10], [22, 90]], [[22, 10], [78, 90], [78, 10]]],
    D: [[[28, 10], [28, 90]], path([28, 10], [42, 10], arc(42, 50, 36, 40, -90, 90), [28, 90])],
    B: [[[28, 10], [28, 90]], path([28, 10], [50, 10], arc(50, 29, 20, 19, -90, 90), [28, 48]),
        path([28, 48], [54, 48], arc(54, 69, 22, 21, -90, 90), [28, 90])],
    C: [arc(54, 50, 34, 40, -40, -320)],
    F: [[[28, 10], [28, 90]], [[28, 10], [74, 10]], [[28, 50], [64, 50]]],
    G: [path(arc(52, 50, 34, 40, -40, -360), [60, 50])],
    R: [[[28, 10], [28, 90]], P_BOWL, [[46, 50], [78, 90]]],
    V: [[[18, 10], [50, 90], [82, 10]]],
    J: [[[36, 10], [82, 10]], path([66, 10], arc(44, 64, 22, 26, 0, 170))],   // con raya, como la letra de arriba
    Z: [[[20, 10], [80, 10], [20, 90], [80, 90]]],
    'Ñ': [[[22, 24], [22, 92]], [[22, 24], [78, 92], [78, 24]], tilde],
    Y: [[[18, 10], [50, 50]], [[82, 10], [50, 50], [50, 90]]],
    H: [[[22, 10], [22, 90]], [[78, 10], [78, 90]], [[22, 50], [78, 50]]]
  };
  var VOWELS = ['A', 'E', 'I', 'O', 'U'];
  var TRACE_ORDER = VOWELS.concat(['M', 'P', 'L', 'S', 'T', 'N', 'D', 'B', 'C', 'F', 'G', 'R', 'V', 'J', 'Z', 'Ñ', 'Y', 'H']);
  // puntos cada 2 unidades, para seguir el dedo
  function densify(pts) {
    var out = [pts[0]];
    for (var k = 1; k < pts.length; k++) {
      var a = pts[k - 1], b = pts[k], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 2));
      for (var s = 1; s <= n; s++) out.push([a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n]);
    }
    return out;
  }
  Object.keys(LETTER_STROKES).forEach(function (l) { LETTER_STROKES[l] = LETTER_STROKES[l].map(densify); });
  // Vocales minúsculas (pauta: arriba de la a en 40, renglón en 90). Un trazo de un solo punto es el punto de la i.
  var LOWER_STROKES = {
    a: [arc(48, 65, 21, 25, -25, -385), [[69, 40], [69, 90]]],
    e: [path([27, 66], [73, 66], arc(50, 66, 23, 24, 0, -305))],
    i: [[[50, 42], [50, 90]], [[50, 22]]],
    o: [arc(50, 65, 23, 25, -90, -450)],
    u: [path([28, 40], arc(48, 67, 20, 23, 180, 0), [68, 40]), [[68, 40], [68, 90]]]
  };
  Object.keys(LOWER_STROKES).forEach(function (l) { LOWER_STROKES[l] = LOWER_STROKES[l].map(densify); });
  var LOWER_ORDER = ['a', 'e', 'i', 'o', 'u'];
  var LOW_KEY = 'sumas.trazo.min';
  var lowIndex = 0;
  try { lowIndex = parseInt(localStorage.getItem(LOW_KEY), 10) || 0; } catch (e) {}
  function guided() { return tmode === 'trace' || tmode === 'tlow'; }
  function wordMode() { return tmode === 'tword'; }
  // Otras formas de escribir la misma letra que también valen al escribir sin guía
  var LETTER_VARIANTS = {
    J: [[path([66, 10], arc(44, 64, 22, 26, 0, 170))]],                    // J sin raya
    I: [[[[50, 10], [50, 90]], [[34, 10], [66, 10]], [[34, 90], [66, 90]]]]   // I con rayas arriba y abajo
  };
  Object.keys(LETTER_VARIANTS).forEach(function (l) {
    LETTER_VARIANTS[l] = LETTER_VARIANTS[l].map(function (v) { return v.map(densify); });
  });

  var TRACE_KEY = 'sumas.trazo';
  var TRACE_TOL = 11;                 // cuánto puede separarse del camino y seguir contando como bien
  var STROKE_COLORS = ['#1e6fe0', '#e63946', '#8338c9', '#e07b00'];
  var elTrace = document.getElementById('trace');
  var elTraceArea = document.getElementById('traceArea');
  var elTraceCanvas = document.getElementById('traceCanvas');
  var elTraceMsg = document.getElementById('traceMsg');
  var elTraceFace = document.getElementById('traceFace');
  var tctx = elTraceCanvas.getContext ? elTraceCanvas.getContext('2d') : null;
  var traceIndex = 0;
  try { traceIndex = parseInt(localStorage.getItem(TRACE_KEY), 10) || 0; } catch (e) {}
  var tr = null;                      // { letter, strokes, s, inks, ink, bad, fails, state }
  var traceBox = { x: 0, y: 0, k: 1 };
  var traceTimers = [];
  var traceRaf = 0;
  var faceTimer = null;
  var demo = null;                    // { t0 } animación del dedo-guía
  var tracking = false;
  var lastTouch = 0;
  var tmode = 'trace';                // trace (letras) | tlow (vocales minúsculas) | tword (escribe palabras) | tmiss (la letra que falta)
  var wItem = null;                   // palabra de tword / tmiss: { text, letters, emoji, clip, pos, fails }
  var elTraceTarget = document.getElementById('traceTarget');
  var elTraceClear = document.getElementById('traceClear');
  var elPrevTrace = document.getElementById('prevTrace');
  // Dictado: nivel 1 copia (ve la palabra), 2 dictado de 2 sílabas, 3 dictado de 3 sílabas.
  // En automático sube tras 3 palabras seguidas sin ayuda y baja tras 3 seguidas con ayuda.
  var DICT_KEY = 'sumas.dictado';
  var dict = { lvl: 1, good: 0, bad: 0 };
  try {
    var dictSaved = JSON.parse(localStorage.getItem(DICT_KEY));
    if (dictSaved && dictSaved.lvl >= 1 && dictSaved.lvl <= 3) dict = dictSaved;
  } catch (e) {}
  function saveDict() { try { localStorage.setItem(DICT_KEY, JSON.stringify(dict)); } catch (e) {} }
  function dictLevel() { return settings.dictLevel || dict.lvl; }
  var DICT_NAMES = { 1: 'sílabas y palabras cortas', 2: 'dictado de palabras de 2 sílabas', 3: 'dictado de palabras de 3 sílabas' };
  var FREE_WAIT_MS = 1800;            // sin tocar este tiempo: se corrige la letra escrita a mano
  // «Escribe tu carta a los Reyes»: regalos que se escriben como suenan
  var CARTA_WORDS = [['O-SO', '🧸', 'UN'], ['MO-TO', '🏍️', 'UNA'], ['TREN', '🚂', 'UN'], ['DA-DO', '🎲', 'UN'], ['PIA-NO', '🎹', 'UN'],
                     ['PUZ-LE', '🧩', 'UN'], ['LÁ-PIZ', '✏️', 'UN'], ['PE-LO-TA', '⚽', 'UNA'], ['CO-ME-TA', '🪁', 'UNA'],
                     ['MU-ÑE-CA', '🪆', 'UNA'], ['PA-TI-NES', '🛼', 'UNOS'], ['PA-TI-NE-TE', '🛴', 'UN']].map(function (x) {
    var t = x[0].replace(/-/g, '');
    return { text: noTildes(t), show: t, sils: noTildes(x[0]).split('-'), emoji: x[1], art: x[2], clip: window.palabraClip(x[0]), end: 'ct-' + window.clipNorm(t) };
  });
  CLIPS['tcarta'] = 'Escribe en la carta el regalo que quieres pedir a los Reyes.';
  CARTA_WORDS.forEach(function (w) { CLIPS[w.end] = 'Quiero ' + w.art.toLowerCase() + ' ' + w.show.toLowerCase() + '.'; });
  CLIPS[window.palabraClip('MU-ÑE-CA')] = 'muñeca';
  ['O', 'TREN', 'PIA', 'PUZ', 'PIZ', 'ÑE', 'NES'].forEach(function (x) { var k = 'q-' + window.clipNorm(x); if (!CLIPS[k]) CLIPS[k] = x.toLowerCase() + '.'; });
  var CARTA_KEY = 'sumas.carta';
  var carta = { lvl: 1, good: 0, bad: 0 };
  try { var cartaSaved = JSON.parse(localStorage.getItem(CARTA_KEY)); if (cartaSaved && cartaSaved.lvl) carta = cartaSaved; } catch (e) {}
  function saveCarta() { try { localStorage.setItem(CARTA_KEY, JSON.stringify(carta)); } catch (e) {} }

  function traceLetters() {
    if (!settings.letters || !settings.letters.length) return TRACE_ORDER;
    return TRACE_ORDER.filter(function (l) { return VOWELS.indexOf(l) >= 0 || settings.letters.indexOf(l) >= 0; });
  }
  function traceLater(ms, fn) { traceTimers.push(setTimeout(fn, ms)); }
  function stopTrace() {
    traceTimers.forEach(clearTimeout); traceTimers = [];
    if (tr) clearTimeout(tr.judgeTimer);
    wItem = null;
    if (traceRaf) cancelAnimationFrame(traceRaf);
    traceRaf = 0;
    tracking = false;
    tr = null;
    elTraceFace.hidden = true;
    elTrace.hidden = true;
  }

  function fitTrace() {
    if (elTrace.hidden || !tctx) return;
    var w = elTraceArea.clientWidth, h = elTraceArea.clientHeight;
    if (!w || !h) return;
    var dpr = window.devicePixelRatio || 1;
    elTraceCanvas.width = Math.round(w * dpr);
    elTraceCanvas.height = Math.round(h * dpr);
    elTraceCanvas.style.width = w + 'px';
    elTraceCanvas.style.height = h + 'px';
    var size = Math.min(w, h) * 0.92;
    traceBox = { x: (w - size) / 2, y: (h - size) / 2, k: size / 100, dpr: dpr };
  }
  window.addEventListener('resize', fitTrace);
  window.addEventListener('orientationchange', function () { setTimeout(fitTrace, 300); });

  function letterClip(l) { return window.letraClip(l); }

  // Carita: contenta si el trazo está bien, triste si no
  function showFace(ok, stay) {
    clearTimeout(faceTimer);
    elTraceFace.textContent = ok ? (stay ? '😄' : '😊') : '😟';
    elTraceFace.className = 'trace-face ' + (ok ? 'good' : 'bad');
    elTraceFace.hidden = false;
    bounce(elTraceFace, 'show');
    if (!stay) faceTimer = setTimeout(function () { elTraceFace.hidden = true; }, 1300);
  }

  // Palabras que empiezan por cada letra (la Ñ, que no empieza casi ninguna: que la lleven)
  var TRACE_WORDS = {};
  (function () {
    var all = [], seen = {};
    function add(w, emoji) {
      var text = w.replace(/-/g, '');
      if (seen[text]) return;
      seen[text] = true;
      all.push({ text: text, emoji: emoji, clip: window.palabraClip(w) });
    }
    (window.PALABRAS || []).forEach(function (p) { add(p[0], p[1]); });
    SILABAS.forEach(function (x) { x[1].forEach(function (ex) { add(ex[0], ex[1]); }); });
    (window.MAS_PALABRAS || []).forEach(function (p) { add(p[0], p[1]); });
    TRACE_ORDER.forEach(function (l) {
      TRACE_WORDS[l] = all.filter(function (w) {
        var t = noTildes(w.text);
        if (w.text.length > 9) return false;
        if (l === 'Ñ') return t.indexOf('Ñ') >= 0;
        if ((l === 'C' && /^CH/.test(t)) || (l === 'L' && /^LL/.test(t))) return false;
        return t.charAt(0) === l;
      });
    });
  })();
  var elTraceWords = document.getElementById('traceWords');

  function showTraceWords(letter) {
    var low = letter !== letter.toUpperCase();
    letter = letter.toUpperCase();
    var list = shuffle(TRACE_WORDS[letter].slice()), pickd = [];
    list.forEach(function (w) {
      if (pickd.length < 2 && !pickd.some(function (o) { return o.emoji === w.emoji; })) pickd.push(w);
    });
    elTraceWords.innerHTML = '';
    pickd.forEach(function (w) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'example';
      btn.setAttribute('aria-label', w.text.toLowerCase());
      var em = document.createElement('span');
      em.className = 'ex-emoji';
      em.textContent = w.emoji;
      var word = document.createElement('span');
      word.className = 'ex-word';
      var t = noTildes(w.text), at = t.indexOf(letter);   // la letra, resaltada
      var cs = function (x) { return low ? x.toLowerCase() : x; };
      var tt = w.text.replace(/-/g, '');
      word.appendChild(document.createTextNode(cs(tt.slice(0, at))));
      var hl = document.createElement('span');
      hl.className = 'hl';
      hl.textContent = cs(tt.charAt(at));
      word.appendChild(hl);
      word.appendChild(document.createTextNode(cs(tt.slice(at + 1))));
      btn.appendChild(em);
      btn.appendChild(word);
      btn.addEventListener('click', function () {
        if (!tr || tr.state !== 'playing') return;
        bounce(btn, 'lit');
        play([{ clip: w.clip, pitch: 1, rate: 0.9 }]);
      });
      btn.traceWord = w;
      elTraceWords.appendChild(btn);
    });
    if (tr) tr.words = pickd;
  }

  // Prepara el lienzo para una letra. free: sin guía (se escribe a mano y se corrige al final)
  function newLetter(letter, free) {
    if (tr) clearTimeout(tr.judgeTimer);
    tr = { letter: letter, strokes: LOWER_STROKES[letter] || LETTER_STROKES[letter], s: 0, inks: [], ink: null, bad: null, fails: 0,
           state: 'playing', free: !!free, hint: false, judgeTimer: null };
    tracking = false;
    demo = null;
    elTraceMsg.hidden = true;
    clearTimeout(faceTimer);
    elTraceFace.hidden = true;
    elTraceClear.hidden = !free;
    fitTrace();
  }

  function showTrace(d) {
    if (!guided()) { nextWriteRound(); return; }
    traceTimers.forEach(clearTimeout); traceTimers = [];
    var letter;
    if (tmode === 'tlow') {
      lowIndex = ((lowIndex + (d || 0)) % LOWER_ORDER.length + LOWER_ORDER.length) % LOWER_ORDER.length;
      try { localStorage.setItem(LOW_KEY, String(lowIndex)); } catch (e) {}
      letter = LOWER_ORDER[lowIndex];
    } else {
      var list = traceLetters();
      traceIndex = ((traceIndex + (d || 0)) % list.length + list.length) % list.length;
      try { localStorage.setItem(TRACE_KEY, String(traceIndex)); } catch (e) {}
      letter = list[traceIndex];
    }
    newLetter(letter, false);
    showTraceWords(letter);
    play([{ clip: letterClip(letter.toUpperCase()), pitch: 1, rate: 0.9 }]);
    startDemo(400);
  }

  // ---- Escribe palabras (letra a letra, con guía) y La letra que falta (sin guía) ----
  var WRITE_WORDS = [];
  (function () {
    var seen = {};
    function add(w, emoji) {
      var text = noTildes(w.replace(/-/g, ''));
      if (seen[text] || !/^[A-ZÑ]+$/.test(text)) return;
      seen[text] = true;
      WRITE_WORDS.push({ text: text, show: w.replace(/-/g, ''), emoji: emoji, clip: window.palabraClip(w), sils: noTildes(w).split('-'), nsyl: w.split('-').length });
    }
    (window.PALABRAS || []).forEach(function (p) { add(p[0], p[1]); });
    SILABAS.forEach(function (x) { x[1].forEach(function (ex) { add(ex[0], ex[1]); }); });
    (window.MAS_PALABRAS || []).forEach(function (p) { add(p[0], p[1]); });
    (window.PALABRAS_LARGAS || []).forEach(function (p) { add(p[0], p[1]); });
  })();
  function canWrite(text) {
    for (var k = 0; k < text.length; k++) if (!LETTER_STROKES[text.charAt(k)]) return false;
    return true;
  }
  // Dictado: solo palabras que se escriben como suenan (sin B/V, H, LL/Y, RR, R al principio,
  // G/J y C/Z delante de E/I, ni GU), para que el fallo sea de oído y no de ortografía
  function dictSafe(t) {
    if (/[BVHYKQWX]/.test(t) || /LL|RR|CH|GU/.test(t) || t.charAt(0) === 'R') return false;
    if (/[CGJZ][EI]/.test(t)) return false;
    return canWrite(t);
  }
  function writeItem() {
    var lvl = dictLevel(), list;
    if (lvl === 1) {
      // nivel 1: se oye una sílaba suelta («ma») o una palabra corta («pato»); no se ve escrita
      if (Math.random() < 0.5) {
        var syls = BUILD_POOL.filter(function (x) { return x.length === 2 && dictSafe(x) && CLIPS['q-' + window.clipNorm(x)]; });
        var syl = pick(syls);
        if (syl && (!wItem || wItem.text !== syl)) return { text: syl, emoji: '', clip: 'q-' + window.clipNorm(syl), sils: [syl] };
      }
      list = WRITE_WORDS.filter(function (w) { return w.nsyl === 2 && w.text.length <= 4 && dictSafe(w.text); });
    } else if (lvl === 2) {
      list = WRITE_WORDS.filter(function (w) { return w.nsyl === 2 && w.text.length <= 5 && dictSafe(w.text); });
    } else {
      list = WRITE_WORDS.filter(function (w) { return w.nsyl === 3 && w.text.length <= 7 && dictSafe(w.text); });
    }
    if (!list.length) list = WRITE_WORDS.filter(function (w) { return w.text.length <= 4 && canWrite(w.text); });
    var w;
    do { w = pickReview(list, 'write', function (x) { return x.text; }); } while (list.length > 1 && wItem && w.text === wItem.text);
    return w;
  }
  // Sílaba en la que está la letra pos, y si esa letra es la primera de su sílaba
  function sylAt(w, pos) {
    for (var i = 0, n = 0; i < w.sils.length; i++) { n += w.sils[i].length; if (pos < n) return i; }
    return w.sils.length - 1;
  }
  function sylStarts(w, pos) {
    for (var i = 0, n = 0; i < w.sils.length; i++) { if (n === pos) return true; n += w.sils[i].length; }
    return false;
  }
  // Sonido de la sílaba que está escribiendo ("ga..."); si no hay grabación, null
  function dictSylClip(w, pos) {
    if (w.sils.length < 2) return w.clip;
    return buildSylClip(w, sylAt(w, pos));
  }

  // La letra que falta: solo se quitan letras que se oyen sin dudas
  // (nunca B/V, H, Y, J ni G/C delante de E/I, ni una letra de LL, CH, RR, QU, GU)
  function missingPositions(t) {
    var out = [];
    for (var k = 0; k < t.length; k++) {
      var c = t.charAt(k), nx = t.charAt(k + 1), pv = t.charAt(k - 1);
      if (!LETTER_STROKES[c] || /[BVHYJ]/.test(c)) continue;
      if ((c === 'C' || c === 'G') && /[EI]/.test(nx)) continue;
      if ((c === 'L' && (nx === 'L' || pv === 'L')) || (c === 'R' && (nx === 'R' || pv === 'R'))) continue;
      if (c === 'C' && nx === 'H') continue;
      if (c === 'U' && /[QG]/.test(pv)) continue;
      out.push(k);
    }
    return out;
  }
  function missItem() {
    var list = WRITE_WORDS.filter(function (w) { return w.text.length >= 3 && w.text.length <= 7 && missingPositions(w.text).length; });
    var w;
    do { w = pickReview(list, 'miss', function (x) { return x.text; }); } while (wItem && w.text === wItem.text && list.length > 1);
    var ps = missingPositions(w.text);
    var pos = ps[0] === 0 && Math.random() < 0.6 ? 0 : pick(ps);   // muchas veces, la primera
    return { text: w.text, emoji: w.emoji, clip: w.clip, pos: pos };
  }

  function renderTarget() {
    elTraceTarget.innerHTML = '';
    var ear = document.createElement('button');
    ear.type = 'button';
    ear.className = 'tt-pic';
    ear.setAttribute('aria-label', 'Escuchar otra vez');
    ear.textContent = wItem.emoji || '👂';
    ear.addEventListener('click', function () {
      bounce(ear, 'lit');
      var list = [{ clip: wItem.clip, pitch: 1, rate: 0.9 }];
      if (wordMode() && wItem.pos < wItem.text.length && wItem.sils.length > 1) {
        var sc = dictSylClip(wItem, wItem.pos);
        if (sc) list.push({ clip: sc, pitch: 1, rate: 0.85 });
      }
      play(list);
    });
    elTraceTarget.appendChild(ear);
    var word = document.createElement('div');
    word.className = 'tt-word';
    word.style.setProperty('--n', wItem.text.length);
    for (var k = 0; k < wItem.text.length; k++) {
      var sl = document.createElement('span');
      sl.className = 'tslot';
      sl.textContent = (wItem.show || wItem.text).charAt(k);
      if (tmode === 'tmiss' && k === wItem.pos) { sl.className = 'tslot miss'; sl.textContent = '?'; }
      if (wordMode()) {
        sl.className = 'tslot' + (k < wItem.pos ? ' done' : k === wItem.pos ? ' cur' : '') +
          (k > 0 && sylStarts(wItem, k) ? ' gap' : '') + (wItem.copy && k >= wItem.pos ? ' ghost' : '');
        if (!wItem.copy && k >= wItem.pos) sl.textContent = '\u00a0';   // dictado: no se ve
      }
      word.appendChild(sl);
    }
    elTraceTarget.appendChild(word);
  }

  function nextWriteRound() {
    traceTimers.forEach(clearTimeout); traceTimers = [];
    if (tmode === 'tword') {
      var it = writeItem();
      wItem = { text: it.text, emoji: it.emoji, clip: it.clip, sils: it.sils, pos: 0, fails: 0, hinted: false,
                copy: false };   // siempre se oye, nunca se ve escrita
      renderTarget();
      newLetter(wItem.text.charAt(0), true);
      var first = [{ clip: wItem.clip, pitch: 1, rate: 0.9 }];
      var sc = wItem.sils.length > 1 ? dictSylClip(wItem, 0) : null;
      if (sc) first.push({ clip: sc, pitch: 1, rate: 0.85 });
      if (wItem.copy) first.push({ clip: letterClip(wItem.text.charAt(0)), pitch: 1, rate: 0.9 });
      play(first);
    } else {
      var m = missItem();
      wItem = { text: m.text, emoji: m.emoji, clip: m.clip, pos: m.pos, fails: 0 };
      renderTarget();
      newLetter(wItem.text.charAt(wItem.pos), true);
      play([{ clip: wItem.clip, pitch: 1, rate: 0.9 }]);
    }
  }

  // Termina una letra bien hecha; según el juego, sigue con la palabra o pasa a otra
  function letterDone() {
    tr.state = 'feedback';
    demo = null;
    elTraceClear.hidden = true;
    if (wordMode() && tr.hint) wItem.hinted = true;
    if (wordMode() && wItem.pos < wItem.text.length - 1) {
      // Todo lo que suena es de la letra que toca ahora (no de la que acaba de escribir):
      // si empieza otra sílaba, cómo suena ("to..."); en copia, además, el nombre de la letra.
      var said = [];
      wItem.pos++;
      showFace(true);
      renderTarget();
      bounce(elTraceTarget.querySelectorAll('.tslot')[wItem.pos - 1], 'lit');
      if (sylStarts(wItem, wItem.pos)) {
        var sc = dictSylClip(wItem, wItem.pos);
        if (sc) said.push({ clip: sc, pitch: 1, rate: 0.85 });
      }
      if (wItem.copy) said.push({ clip: letterClip(wItem.text.charAt(wItem.pos)), pitch: 1, rate: 0.9 });
      if (said.length) play(said);
      var nextL = wItem.text.charAt(wItem.pos), item = wItem;
      traceLater(700, function () {
        if (wItem !== item) return;
        newLetter(nextL, true);
      });
      return;
    }
    var ok1 = tr.fails === 0;
    if (tmode === 'trace') record('trace', tr.letter, ok1);
    else if (tmode === 'tlow') record('trace', tr.letter, ok1);
    else if (tmode === 'tword') {
      record('write', wItem.text, wItem.fails === 0);
      if (!wItem.hinted) { dict.good++; dict.bad = 0; } else { dict.bad++; dict.good = 0; }
      if (dict.good >= 3 && dict.lvl < 3) { dict.lvl++; dict.good = 0; }
      if (dict.bad >= 3 && dict.lvl > 1) { dict.lvl--; dict.bad = 0; }
      saveDict();
      wItem.pos = wItem.text.length;
    } else record('miss', wItem.text, wItem.fails === 0);
    if (!guided()) {
      renderTarget();
      var slots = elTraceTarget.querySelectorAll('.tslot');
      if (tmode === 'tmiss') {
        var sl = slots[wItem.pos];
        sl.className = 'tslot done';
        sl.textContent = (wItem.show || wItem.text).charAt(wItem.pos);
        bounce(sl, 'lit');
      }
    }
    showFace(true, true);
    elTraceMsg.className = 'msg';
    elTraceMsg.textContent = '¡Muy bien Inés!';
    elTraceMsg.hidden = false;
    var prize = guided() ? null : addPoint();   // trazar con guía es muy fácil: no da estrellas
    var done = false, item = tr;
    function next() {
      if (done || tr !== item) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elTrace.hidden) showTrace(1); });
      else showTrace(1);
    }
    var list = [{ clip: 'muy-bien', pitch: 1.1, rate: 1 }];
    if (guided()) {
      // "¡Muy bien Inés! La eme, como en... mano, y moto"
      list.push({ clip: letterClip(item.letter.toUpperCase()), pitch: 1, rate: 0.9 });
      var chips = Array.prototype.slice.call(elTraceWords.children);
      if (chips.length) list.push({ clip: 'como-en', pitch: 1, rate: 0.95 });
      chips.forEach(function (btn, k) {
        if (k > 0) list.push({ clip: 'y', pitch: 1, rate: 0.95 });
        list.push({ clip: btn.traceWord.clip, pitch: 1, rate: 0.9, onStart: function () { bounce(btn, 'lit'); } });
      });
    } else {
      list.push({ clip: wItem.clip, pitch: 1, rate: 0.9, onStart: function () { bounce(elTraceTarget, 'cheer'); } });
    }
    play(list, function () { traceLater(900, next); });
    traceLater(12000, next);
  }

  function startDemo(delay) {
    demo = { t0: Date.now() + (delay || 0) };
    lastTouch = Date.now();
  }

  function startTrace(m) {
    tmode = m || 'trace';
    wItem = null;
    elTrace.hidden = false;
    elTrace.classList.toggle('writing', !guided());
    elTraceWords.hidden = !guided();
    elTraceTarget.hidden = guided();
    elPrevTrace.hidden = !guided();
    elScore4.parentNode.hidden = guided();   // trazar no da estrellas: sin contador
    var list = traceLetters();
    if (traceIndex >= list.length) traceIndex = 0;
    elTraceWords.innerHTML = '';
    showTrace(0);
    if (!traceRaf) traceRaf = requestAnimationFrame(drawTrace);
  }

  function toBox(pt) { return [traceBox.x + pt[0] * traceBox.k, traceBox.y + pt[1] * traceBox.k]; }

  function strokeLine(pts, upto, width, color) {
    if (!pts || upto < 1) return;
    tctx.beginPath();
    var a = toBox(pts[0]);
    tctx.moveTo(a[0], a[1]);
    for (var k = 1; k <= upto && k < pts.length; k++) { var b = toBox(pts[k]); tctx.lineTo(b[0], b[1]); }
    tctx.lineWidth = width * traceBox.k;
    tctx.strokeStyle = color;
    tctx.stroke();
  }
  function dot(pt, r, fill, ring) {
    var c = toBox(pt);
    tctx.beginPath();
    tctx.arc(c[0], c[1], r * traceBox.k, 0, Math.PI * 2);
    tctx.fillStyle = fill;
    tctx.fill();
    if (ring) { tctx.lineWidth = 1.6 * traceBox.k; tctx.strokeStyle = ring; tctx.stroke(); }
  }
  function arrowHead(pts) {   // flecha que indica hacia dónde ir desde el punto verde
    var j = Math.min(10, pts.length - 1), h = Math.min(j + 3, pts.length - 1);
    if (h <= 0) return;
    var a = toBox(pts[j]), b = toBox(pts[h]);
    var ang = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 5 * traceBox.k;
    tctx.beginPath();
    tctx.moveTo(a[0] + Math.cos(ang) * s, a[1] + Math.sin(ang) * s);
    tctx.lineTo(a[0] + Math.cos(ang + 2.5) * s, a[1] + Math.sin(ang + 2.5) * s);
    tctx.lineTo(a[0] + Math.cos(ang - 2.5) * s, a[1] + Math.sin(ang - 2.5) * s);
    tctx.closePath();
    tctx.fillStyle = 'rgba(43, 178, 76, .85)';
    tctx.fill();
  }

  function drawTrace() {
    traceRaf = 0;
    if (elTrace.hidden || !tr || !tctx) return;
    traceRaf = requestAnimationFrame(drawTrace);
    var dpr = traceBox.dpr || 1, now = Date.now();
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, elTraceCanvas.width, elTraceCanvas.height);
    tctx.lineCap = 'round';
    tctx.lineJoin = 'round';
    var S = tr.strokes;
    if (tmode === 'tlow') {   // pauta de cuaderno: renglón abajo y línea de puntos a la altura de la a
      strokeLine([[-4, 90], [104, 90]], 1, 0.8, '#d9c58f');
      if (tctx.setLineDash) {
        tctx.setLineDash([2 * traceBox.k, 3 * traceBox.k]);
        strokeLine([[-4, 40], [104, 40]], 1, 0.6, '#e6d6a8');
        tctx.setLineDash([]);
      }
    }
    if (tr.free) {
      // pauta, como en el cuaderno: línea de arriba y de abajo
      [10, 90].forEach(function (y) { strokeLine([[-4, y], [104, y]], 1, 0.8, '#d9c58f'); });
      if (tctx.setLineDash) {
        tctx.setLineDash([2 * traceBox.k, 3 * traceBox.k]);
        strokeLine([[-4, 50], [104, 50]], 1, 0.6, '#e6d6a8');
        tctx.setLineDash([]);
      }
    }
    // guía: la letra en gris claro con una línea de puntos por el centro (sin guía si se escribe a mano)
    if (!tr.free || tr.hint) S.forEach(function (pts) {
      if (pts.length === 1) dot(pts[0], 8.5, '#ecdcb0');   // el punto de la i
      else strokeLine(pts, pts.length - 1, 17, tr.free ? 'rgba(236, 220, 176, .8)' : '#ecdcb0');
    });
    if ((!tr.free || tr.hint) && tctx.setLineDash) {
      tctx.setLineDash([2 * traceBox.k, 3 * traceBox.k]);
      S.forEach(function (pts) { strokeLine(pts, pts.length - 1, 1.2, '#c9a24a'); });
      tctx.setLineDash([]);
    }
    // lo que ha dibujado bien, con su color
    tr.inks.forEach(function (ink) {
      if (ink.dot) dot(ink.pts[0], 6, ink.color);
      else strokeLine(ink.pts, ink.pts.length - 1, 9, ink.color);
    });
    // el trazo mal hecho se borra poco a poco
    if (tr.bad) {
      var f = 1 - (now - tr.bad.t0) / 900;
      if (f <= 0) tr.bad = null;
      else {
        tctx.globalAlpha = f;
        (tr.bad.list || [tr.bad.pts]).forEach(function (pts) { strokeLine(pts, pts.length - 1, 9, '#9aa6b2'); });
        tctx.globalAlpha = 1;
      }
    }
    if (tr.state !== 'playing') return;
    if (tr.free) {
      if (tr.ink) strokeLine(tr.ink, tr.ink.length - 1, 9, STROKE_COLORS[tr.inks.length % STROKE_COLORS.length]);
      return;
    }
    var cur = S[tr.s];
    if (!tracking) {
      // si lleva un rato sin tocar, se vuelve a enseñar el camino
      if (!demo && now - lastTouch > 6000) startDemo(0);
      if (demo && now >= demo.t0) {
        var t = (now - demo.t0) / (cur.length * 22);
        if (t >= 1.25) demo = null;
        else {
          var gi = Math.min(cur.length - 1, Math.round(Math.min(t, 1) * (cur.length - 1)));
          strokeLine(cur, gi, 5, 'rgba(255, 194, 26, .7)');
          dot(cur[gi], 5, 'rgba(255, 194, 26, .95)');
        }
      }
      arrowHead(cur);
      dot(cur[0], 6.5 * (1 + 0.12 * Math.sin(now / 180)), '#2bb24c', '#fff');
    }
    // lo que está dibujando ahora (por donde quiera, también fuera)
    if (tr.ink) strokeLine(tr.ink, tr.ink.length - 1, 9, STROKE_COLORS[tr.s % STROKE_COLORS.length]);
  }

  function tracePoint(e) {
    var r = elTraceCanvas.getBoundingClientRect();
    return [(e.clientX - r.left - traceBox.x) / traceBox.k, (e.clientY - r.top - traceBox.y) / traceBox.k];
  }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function minDist(p, pts) {
    var m = Infinity;
    for (var k = 0; k < pts.length; k++) { var d = dist(p, pts[k]); if (d < m) m = d; }
    return m;
  }
  function inkLength(pts) {
    var l = 0;
    for (var k = 1; k < pts.length; k++) l += dist(pts[k - 1], pts[k]);
    return l;
  }

  // ¿Se parece el trazo al de la letra? Casi todo cerca del camino, el camino entero
  // recorrido, y empezando y acabando donde toca
  function judgeStroke(ink, path) {
    var near = 0, covered = 0, k;
    for (k = 0; k < ink.length; k++) if (minDist(ink[k], path) <= TRACE_TOL) near++;
    for (k = 0; k < path.length; k++) if (minDist(path[k], ink) <= TRACE_TOL) covered++;
    return near / ink.length >= 0.8 && covered / path.length >= 0.85 &&
      dist(ink[0], path[0]) <= TRACE_TOL * 1.6 && dist(ink[ink.length - 1], path[path.length - 1]) <= TRACE_TOL * 1.6;
  }

  // Letra escrita a mano (sin guía): se compara con todas las letras, sin importar dónde ni de qué
  // tamaño la haya escrito. Está bien si se parece a la buena y no se parece más a otra (E / F, P / R...)
  var TPL = {};
  Object.keys(LETTER_STROKES).forEach(function (l) {
    TPL[l] = [LETTER_STROKES[l]].concat(LETTER_VARIANTS[l] || []).map(function (st) { return [].concat.apply([], st); });
  });
  function bbox(a) {
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    a.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); });
    return b;
  }
  function shapeScore(ink, tpl) {   // distancia media en las dos direcciones (menos = más parecida)
    var bi = bbox(ink), bt = bbox(tpl);
    var hi = bi[3] - bi[1], wi = bi[2] - bi[0], ht = bt[3] - bt[1], wt = bt[2] - bt[0];
    var sc = hi >= wi * 0.5 ? ht / Math.max(hi, 1) : wt / Math.max(wi, 1);
    var cxi = (bi[0] + bi[2]) / 2, cyi = (bi[1] + bi[3]) / 2, cxt = (bt[0] + bt[2]) / 2, cyt = (bt[1] + bt[3]) / 2;
    var n = ink.map(function (p) { return [(p[0] - cxi) * sc + cxt, (p[1] - cyi) * sc + cyt]; });
    var a = 0, b = 0, k;
    for (k = 0; k < n.length; k++) a += minDist(n[k], tpl);
    for (k = 0; k < tpl.length; k++) b += minDist(tpl[k], n);
    return a / n.length + b / tpl.length;
  }
  // Margen al escribir sin guía: parecido máximo y cuánto más parecida a su letra que a otra
  var FREE_MAX = 16, FREE_RATIO = 1.4;
  function judgeFree() {
    var pts = [];
    tr.inks.forEach(function (ink) { pts = pts.concat(ink.pts); });
    if (pts.length < 4) return false;
    var bi = bbox(pts);
    if (Math.max(bi[3] - bi[1], bi[2] - bi[0]) < 12) return false;   // un garabato muy pequeño
    if (pts.length > 160) {   // menos puntos, mismo dibujo (más rápido)
      var step = pts.length / 160, red = [];
      for (var k = 0; k < 160; k++) red.push(pts[Math.floor(k * step)]);
      pts = red;
    }
    function score(l) { return Math.min.apply(null, TPL[l].map(function (t) { return shapeScore(pts, t); })); }
    var own = score(tr.letter), best = Infinity;
    Object.keys(TPL).forEach(function (l) { if (l !== tr.letter) best = Math.min(best, score(l)); });
    return own <= FREE_MAX && own <= best * FREE_RATIO;
  }
  function freeCheck() {
    if (!tr || tr.state !== 'playing' || !tr.free || !tr.inks.length) return;
    if (judgeFree()) { letterDone(); return; }
    tr.fails++;
    wItem.fails++;
    tr.bad = { list: tr.inks.map(function (i) { return i.pts; }), t0: Date.now() };
    tr.inks = [];
    showFace(false);
    // a la segunda, se enseña la letra y se dice su nombre
    var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
    if (tr.fails >= 2) { tr.hint = true; list.push({ clip: letterClip(tr.letter), pitch: 1, rate: 0.9 }); }
    else {
      // dictado: se repite la sílaba que está escribiendo; si no, la palabra
      var again = wordMode() ? dictSylClip(wItem, wItem.pos) : null;
      list.push({ clip: again || wItem.clip, pitch: 1, rate: 0.9 });
    }
    play(list);
  }

  function strokeEnd() {
    var ink = tr.ink;
    tr.ink = null;
    if (tr.free) {
      if (ink && inkLength(ink) >= 3) tr.inks.push({ pts: ink, color: STROKE_COLORS[tr.inks.length % STROKE_COLORS.length] });
      clearTimeout(tr.judgeTimer);
      if (tr.inks.length) tr.judgeTimer = setTimeout(freeCheck, FREE_WAIT_MS);
      return;
    }
    var want = tr.strokes[tr.s];
    if (want.length === 1) {   // el punto de la i: vale un toque (o un trazo cortito) encima
      var c = want[0];
      if (ink && minDist(c, ink) <= TRACE_TOL * 1.6 && inkLength(ink) < 30) {
        tr.inks.push({ pts: [c, [c[0] + 0.01, c[1]]], color: STROKE_COLORS[tr.s % STROKE_COLORS.length], dot: true });
        tr.s++;
        if (tr.s < tr.strokes.length) { showFace(true); startDemo(700); return; }
        letterDone();
        return;
      }
      if (!ink || inkLength(ink) < 6) { if (!demo) startDemo(0); return; }
    }
    if (!ink || inkLength(ink) < 6) { if (!demo) startDemo(0); return; }   // solo un toque
    if (!judgeStroke(ink, tr.strokes[tr.s])) {
      tr.fails++;
      tr.bad = { pts: ink, t0: Date.now() };
      showFace(false);
      play([{ clip: 'uy', pitch: 1.1, rate: 1 }]);
      startDemo(1000);
      return;
    }
    tr.inks.push({ pts: ink, color: STROKE_COLORS[tr.s % STROKE_COLORS.length] });
    tr.s++;
    if (tr.s < tr.strokes.length) { showFace(true); startDemo(700); return; }
    letterDone();
  }

  function addInk(e) {
    var q = tracePoint(e), ink = tr.ink;
    if (!ink.length || dist(q, ink[ink.length - 1]) > 0.8) ink.push(q);
  }
  function onTraceDown(e) {
    if (!tr || tr.state !== 'playing') return;
    e.preventDefault();
    lastTouch = Date.now();
    tracking = true;
    demo = null;
    clearTimeout(tr.judgeTimer);
    tr.ink = [tracePoint(e)];
    try { elTraceCanvas.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onTraceMove(e) {
    if (!tracking || !tr || !tr.ink) return;
    e.preventDefault();
    lastTouch = Date.now();
    // con el dedo rápido llegan pocos puntos: se usan también los intermedios
    var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (evs && evs.length) evs.forEach(addInk); else addInk(e);
  }
  function onTraceUp() {
    if (!tracking) return;
    tracking = false;
    lastTouch = Date.now();
    if (tr && tr.state === 'playing') strokeEnd();
  }
  elTraceCanvas.addEventListener('pointerdown', onTraceDown);
  elTraceCanvas.addEventListener('pointermove', onTraceMove);
  elTraceCanvas.addEventListener('pointerup', onTraceUp);
  elTraceCanvas.addEventListener('pointercancel', onTraceUp);
  // Safari: que no haga zoom, ni la lupa, ni se mueva la página al arrastrar
  elTraceCanvas.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });
  elTraceCanvas.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

  document.getElementById('nextTrace').addEventListener('click', function () { showTrace(1); });
  elTraceClear.addEventListener('click', function () {   // borrar lo escrito
    if (!tr || tr.state !== 'playing') return;
    clearTimeout(tr.judgeTimer);
    if (tr.inks.length) tr.bad = { list: tr.inks.map(function (i) { return i.pts; }), t0: Date.now() };
    tr.inks = [];
  });
  document.getElementById('prevTrace').addEventListener('click', function () { showTrace(-1); });
  document.getElementById('home6').addEventListener('click', goHome);

  document.addEventListener('visibilitychange', function () {
    if (elTrace.hidden || rewardOpen) return;
    if (document.hidden) { stopSound(); traceTimers.forEach(clearTimeout); traceTimers = []; }
    else if (tr && tr.state === 'feedback') showTrace(1);
  });

  // ---------- Premio nuevo y álbum ----------
  var elReward = document.getElementById('reward');
  var elRewardSticker = document.getElementById('rewardSticker');
  var elRewardOk = document.getElementById('rewardOk');
  var elConfetti = document.getElementById('confetti');
  var elAlbum = document.getElementById('album');
  var elAlbumGrid = document.getElementById('albumGrid');
  var elAlbumNext = document.getElementById('albumNext');
  var elAlbumDots = document.getElementById('albumDots');
  var rewardOpen = false;
  var rewardDone = null;
  var CONFETTI_COLORS = ['#1e6fe0', '#e5383b', '#ffc21a', '#1f9d45', '#8338c9', '#e0449a', '#12a1a8'];
  var GOLD_COLORS = ['#ffc21a', '#ffd95e', '#e0a100', '#fff1b8', '#f5b700'];
  var elAlbumShelf = document.getElementById('albumShelf');
  var elAlbumTitle = document.getElementById('albumTitle');

  function rewardScreen(emoji, cls, clips, onClose) {
    rewardOpen = true;
    rewardDone = onClose;
    elReward.className = 'reward' + (cls ? ' ' + cls : '');
    elRewardSticker.innerHTML = '';
    elRewardSticker.appendChild(stickerArt(emoji));
    elConfetti.innerHTML = '';
    var colors = cls ? GOLD_COLORS : CONFETTI_COLORS;
    for (var k = 0; k < 60; k++) {
      var c = document.createElement('i');
      c.style.left = (Math.random() * 100) + '%';
      c.style.background = colors[k % colors.length];
      c.style.animationDelay = (Math.random() * 1.2).toFixed(2) + 's';
      c.style.animationDuration = (2.2 + Math.random() * 1.8).toFixed(2) + 's';
      if (k % 3 === 0) c.style.borderRadius = '50%';
      elConfetti.appendChild(c);
    }
    elRewardOk.hidden = true;
    elReward.hidden = false;
    bounce(elRewardSticker, 'show');
    play(clips.map(function (c) { return { clip: c, pitch: 1, rate: c.indexOf('w-') === 0 ? 0.9 : 1 }; }));
    setTimeout(function () { elRewardOk.hidden = false; }, 1500);   // para no cerrarlo sin querer
  }
  // Pegatina nueva (dorada a veces); si completa un álbum, después sale la copa
  function showReward(sticker, onClose) {
    var then = onClose;
    if (sticker.done >= 0) then = function () {
      var more = sticker.done < ALBUMES.length - 1;
      rewardScreen('🏆', 'trophy', more ? ['album-completo', 'album-nuevo'] : ['album-completo'], onClose);
    };
    rewardScreen(sticker.e, sticker.gold ? 'gold' : '', [sticker.gold ? 'premio-oro' : 'premio', sticker.clip], then);
  }
  elRewardSticker.addEventListener('click', function () {
    bounce(elRewardSticker, 'show');
  });
  elRewardOk.addEventListener('click', function () {
    if (!rewardOpen) return;
    rewardOpen = false;
    elReward.hidden = true;
    elConfetti.innerHTML = '';
    stopSound();
    var fn = rewardDone;
    rewardDone = null;
    if (fn) fn();
  });

  // Puntitos que faltan para el próximo premio (en el botón del regalo y en el álbum)
  function dotsHtml(el) {
    el.innerHTML = '';
    var full = stickersOwned() >= STICKERS.length;
    el.hidden = full;
    if (full) return;
    var have = prizes.stars;
    for (var k = 0; k < STARS_PER_STICKER; k++) {
      var d = document.createElement('i');
      if (k < have) d.className = 'on';
      el.appendChild(d);
    }
  }
  function updateAlbumDots() {
    dotsHtml(elAlbumDots);
    dotsHtml(elAlbumNext);
  }

  // Álbum: arriba la estantería con todos los álbumes (🏆 los completos, 🔒 los que faltan)
  function showAlbum(ai) {
    var owned = stickersOwned(), cur = currentAlbum();
    if (ai === undefined || ai > cur) ai = cur;
    updateAlbumDots();
    elAlbumShelf.innerHTML = '';
    ALBUMES.forEach(function (a, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'shelf-btn' + (i === ai ? ' on' : '') + (albumDone(i) ? ' done' : '') + (i > cur ? ' locked' : '');
      b.setAttribute('aria-label', a.name);
      var e = document.createElement('span');
      e.textContent = i > cur ? '🔒' : a.icon;
      b.appendChild(e);
      if (i > cur) b.disabled = true;
      else b.addEventListener('click', function () { showAlbum(i); });
      elAlbumShelf.appendChild(b);
    });
    elAlbumGrid.innerHTML = '';
    var al = ALBUMES[ai];
    if (!al) return;
    // título: «Fantasía 12 / 21» (o con la copa si está completo)
    var have = Math.max(0, Math.min(owned - al.start, al.n));
    elAlbumTitle.innerHTML = '';
    elAlbumTitle.appendChild(document.createTextNode(al.icon + ' ' + al.name + ' '));
    var cnt = document.createElement('span');
    cnt.className = 'album-count';
    cnt.textContent = have >= al.n ? '🏆' : have + ' / ' + al.n;
    elAlbumTitle.appendChild(cnt);
    for (var k = 0; k < al.n; k++) (function (gi) {
      var st = STICKERS[gi];
      var b = document.createElement('button');
      b.type = 'button';
      var mine = gi < owned;
      b.className = 'sticker' + (mine ? '' : ' locked') + (mine && prizes.gold.indexOf(gi) >= 0 ? ' gold' : '');
      var e = document.createElement('span');
      e.appendChild(stickerArt(st.e));
      b.appendChild(e);
      if (mine) {
        b.addEventListener('click', function () {
          bounce(b, 'hop');
          play([{ clip: st.clip, pitch: 1, rate: 0.9 }]);
        });
      } else {
        b.disabled = true;
        b.setAttribute('aria-label', 'Premio sin conseguir');
      }
      elAlbumGrid.appendChild(b);
    })(al.start + k);
    elAlbumGrid.scrollTop = 0;
    elAlbum.hidden = false;
  }

  function openAlbum() {
    unlockSound();
    elStart.hidden = true;
    elStart.style.display = 'none';
    elGame.hidden = elReader.hidden = elSylScreen.hidden = elQuiz.hidden = true;
    showAlbum();
  }
  updateAlbumDots();


  // ---------- Rincón de padres ----------
  var elParents = document.getElementById('parents');
  var elAlbumBtn = document.getElementById('albumBtn');
  // [modo, nombre, explicación, grupo]
  var MODE_NAMES = [['sum', '➕ Sumas', '', 'Números'],
                    ['sub', '➖ Restas', '', 'Números'],
                    ['money', '💶 Mis euros', 'cuentas habladas: papá te da, te gastas…', 'Números'],
                    ['bugs', '🐞 Bichos', 'cuentas habladas: llegan y se van bichos', 'Números'],
                    ['syl', 'MA Sílabas', 'ver y oír cada sílaba', 'Leer palabras'],
                    ['read', 'CA SA Leer palabras', 'palabras por sílabas', 'Leer palabras'],
                    ['wordq', '🐱 Mira y lee', 've un dibujo y busca su palabra', 'Leer palabras'],
                    ['readpic', '📖 Lee y toca', 'lee la palabra (sin voz) y toca su dibujo', 'Leer palabras'],
                    ['memory', '🃏 Parejas', 'empareja cada dibujo con su palabra', 'Leer palabras'],
                    ['fish', '🎣 Pesca palabras', 'pesca el pez con el nombre del dibujo', 'Leer palabras'],
                    ['build', '🧩 Forma palabras', 'ordena las sílabas', 'Leer palabras'],
                    ['bebes', '👩‍🍼 Mamá letra y su bebé', 'busca la minúscula de cada mayúscula', 'Leer palabras'],
                    ['tren', '🚂 El tren de las letras', 'arrastra cada minúscula a su vagón', 'Leer palabras'],
                    ['globos', '🎈 Explota el globo', 'lee palabras en minúscula y explota la del dibujo', 'Leer palabras'],
                    ['sino', '👍 ¿Sí o no?', 'lee una frase corta y dice si es verdad', 'Leer frases'],
                    ['lcount', '🧜 Lee y cuenta', 'lee «sirenas azules», cuéntalas y escribe el número', 'Leer frases'],
                    ['paint', '🖌️ Pinta lo que dice', 'lee «un unicornio rosa» y píntalo', 'Leer frases'],
                    ['place', '🦄 Pon los que dice', 'lee «tres elfos verdes» y ponlos', 'Leer frases'],
                    ['trace', '☝️ Traza letras', 'repasa letras con el dedo', 'Escribir'],
                    ['tlow', '☝️ Vocales minúsculas', 'repasa a, e, i, o, u con el dedo', 'Escribir'],
                    ['tword', '✏️ Dictado', 'escribe lo que oye, letra a letra', 'Escribir'],
                    ['tmiss', '❓ Letra que falta', 'escribe la letra sin ayuda', 'Escribir'],
                    ['spell', '🔤 Escucha y escribe', 'oye una palabra y toca sus letras', 'Escribir'],
                    ['spellani', '🦁 Atrapa el animal', 'idea de Inés: atrapa al animal que corre y escribe su nombre', 'Escribir'],
                    ['english', '🔤 Inglés', 'escucha en inglés y toca el dibujo', 'Inglés'],
                    ['body', '👃 Touch your nose', 'inglés: toca esa parte del cuerpo', 'Inglés'],
                    ['ennum', '🔢 Numbers', 'inglés: oye un número y toca su cuadro', 'Inglés'],
                    ['colors', '🎨 Colores', 'lleva cada color a su nombre', 'Colores'],
                    ['elves', '🧝 Taller de los elfos', 'mete en el saco los regalos de la suma', 'Navidad'],
                    ['elfcol', '🧝 Elfos de colores', 'lee el color y toca el elfo de ese color', 'Navidad'],
                    ['reyes', '👑 La carta a los Reyes', 'lee la carta y mete en el saco los regalos que pide', 'Navidad'],
                    ['arbol', '🎄 Decora el árbol', 'lee «tres bolas rojas» y ponlas en el árbol', 'Navidad'],
                    ['donde', '🧝 ¿Dónde está el elfo?', 'lee «el elfo está debajo de la mesa» y toca el sitio', 'Navidad'],
                    ['tcarta', '✉️ Escribe tu carta', 'oye el regalo y escribe la palabra entera, una letra en cada recuadro', 'Navidad']];
  var ALL_LETTERS = [];
  SILABAS.forEach(function (x) {
    var c = window.letrasDe(x[0])[0];
    if (ALL_LETTERS.indexOf(c) < 0) ALL_LETTERS.push(c);
  });

  // Pantalla de inicio en carpetas: Números, Leer, Escribir, Inglés y Colores.
  // currentFolder: null = se ven las carpetas; si no, los juegos de esa carpeta.
  var currentFolder = null;
  var elFolderBack = document.getElementById('folderBack');
  var folderButtons = Array.prototype.slice.call(document.querySelectorAll('.folder[data-folder]'));
  var gameGroups = Array.prototype.slice.call(document.querySelectorAll('.group-games'));
  var elFolders = document.querySelector('.group-folders');
  function folderGames(f) {
    var g = document.querySelector('.group-games[data-folder="' + f + '"]');
    return g ? Array.prototype.slice.call(g.querySelectorAll('.mode[data-mode]')).filter(function (b) { return !b.hidden; }) : [];
  }
  function layoutGroup(g) {   // columnas y tamaño de las tarjetas según cuántas hay
    var vis = Array.prototype.slice.call(g.querySelectorAll('.mode:not([hidden])')), n = vis.length;
    vis.forEach(function (b) { b.classList.remove('span-last'); });
    var cols = n <= 3 ? n : n === 4 ? 2 : 3;
    var rows = Math.ceil(n / Math.max(cols, 1));
    g.style.setProperty('--cols', Math.max(cols, 1));
    g.style.setProperty('--cols-p', Math.max(1, Math.min(n, 2)));
    if (n > 1 && n % 2) vis[n - 1].classList.add('span-last');   // la que queda sola, centrada (vertical)
    var elModes = document.querySelector('.modes');
    elModes.style.setProperty('--lcols', Math.max(cols, 1));
    elModes.style.setProperty('--lrows', Math.max(rows, 1));
    elModes.style.setProperty('--prows', Math.max(Math.ceil(n / 2), 1));
  }
  function applyModes() {
    modeButtons.forEach(function (b) {
      b.hidden = settings.hiddenModes.indexOf(b.dataset.mode) >= 0;
    });
    // una carpeta sin juegos no sale
    folderButtons.forEach(function (f) { f.hidden = !folderGames(f.dataset.folder).length; });
    if (currentFolder && folderGames(currentFolder).length < 2) currentFolder = null;
    elFolders.hidden = !!currentFolder;
    gameGroups.forEach(function (g) { g.hidden = g.dataset.folder !== currentFolder; });
    elFolderBack.hidden = !currentFolder;
    layoutGroup(currentFolder ? document.querySelector('.group-games[data-folder="' + currentFolder + '"]') : elFolders);
  }
  folderButtons.forEach(function (f) {
    f.addEventListener('click', function () {
      var games = folderGames(f.dataset.folder);
      unlockSound();
      if (games.length === 1) { games[0].click(); return; }   // con un solo juego, se abre directamente
      currentFolder = f.dataset.folder;
      applyModes();
    });
  });
  elFolderBack.addEventListener('click', function () { currentFolder = null; applyModes(); });
  applyModes();

  // Toque corto en el regalo: álbum. Mantenerlo 3 segundos: rincón de padres.
  // Se gestiona a mano (sin "click") porque Safari cancela las pulsaciones largas en los botones.
  var holdTimer = null;
  var holdFired = false;
  var holdActive = false;
  var holdX = 0, holdY = 0;
  function holdStart(x, y) {
    clearTimeout(holdTimer);
    holdActive = true;
    holdFired = false;
    holdX = x; holdY = y;
    elAlbumBtn.classList.add('holding');
    holdTimer = setTimeout(function () {
      holdFired = true;
      holdActive = false;
      elAlbumBtn.classList.remove('holding');
      openParents();
    }, 3000);
  }
  function holdCancel() {
    clearTimeout(holdTimer);
    holdActive = false;
    elAlbumBtn.classList.remove('holding');
  }
  function holdEnd() {
    var wasTap = holdActive && !holdFired;
    holdCancel();
    if (wasTap) openAlbum();
  }
  function holdMove(x, y) {
    if (holdActive && (Math.abs(x - holdX) > 20 || Math.abs(y - holdY) > 20)) holdCancel();
  }
  // Dedos (iPhone, iPad, Android)
  elAlbumBtn.addEventListener('touchstart', function (e) {
    e.preventDefault();               // evita que Safari lo convierta en selección o menú
    var t = e.changedTouches[0];
    holdStart(t.clientX, t.clientY);
  }, { passive: false });
  elAlbumBtn.addEventListener('touchmove', function (e) {
    var t = e.changedTouches[0];
    holdMove(t.clientX, t.clientY);
  }, { passive: true });
  elAlbumBtn.addEventListener('touchend', function (e) { e.preventDefault(); holdEnd(); }, { passive: false });
  elAlbumBtn.addEventListener('touchcancel', holdCancel);
  // Ratón (ordenador)
  elAlbumBtn.addEventListener('mousedown', function (e) { if (e.button === 0) holdStart(e.clientX, e.clientY); });
  elAlbumBtn.addEventListener('mousemove', function (e) { holdMove(e.clientX, e.clientY); });
  elAlbumBtn.addEventListener('mouseup', holdEnd);
  elAlbumBtn.addEventListener('mouseleave', holdCancel);
  // Teclado (Intro / espacio): abre el álbum
  elAlbumBtn.addEventListener('click', function (e) { if (e.detail === 0) openAlbum(); });
  elAlbumBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  function openParents() {
    stopSound();
    elStart.hidden = true;
    elStart.style.display = 'none';
    elGame.hidden = elReader.hidden = elSylScreen.hidden = elQuiz.hidden = elAlbum.hidden = true;
    stopTrace();
    renderParents();
    elParents.hidden = false;
    elParents.scrollTop = 0;
  }
  document.getElementById('parentsBack').addEventListener('click', goHome);

  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  // Botones de "elegir uno" (tiempo, números hasta)
  function segmented(el, options, value, onPick) {
    el.innerHTML = '';
    options.forEach(function (o) {
      var b = mk('button', 'p-opt' + (o[0] === value ? ' on' : ''), o[1]);
      b.type = 'button';
      b.addEventListener('click', function () { onPick(o[0]); renderParents(); });
      el.appendChild(b);
    });
  }

  function renderParents() {
    // Estado del sonido (para averiguar por qué no suena algo)
    var names = Object.keys(CLIPS), got = names.filter(function (n) { return available[n]; }).length;
    var dec = names.filter(function (n) { return buffers[n]; }).length;
    var miss = ['en-', 'es-', 'bt-', 'bn-', 'be-', 'q-', 'w-'].map(function (pre) {
      var all = names.filter(function (n) { return n.indexOf(pre) === 0; });
      var no = all.filter(function (n) { return !available[n]; }).length;
      return no ? pre + ' ' + no + '/' + all.length : '';
    }).filter(Boolean);
    document.getElementById('pAudio').textContent = 'Sonido: ' + got + ' de ' + names.length + ' audios descargados, ' + dec +
      ' preparados · motor: ' + (audioCtx ? audioCtx.state : (AC ? 'sin iniciar' : 'no hay')) +
      (htmlAudio ? ' · respaldo: sí' : ' · respaldo: no') + (miss.length ? ' · faltan: ' + miss.join(', ') : ' · inglés: ok') +
      (audioLog.length ? ' · últimos: ' + audioLog.join(' ; ') : ' · aún no ha sonado nada');
    // Juegos activados
    var elModes = document.getElementById('pModes');
    elModes.innerHTML = '';
    var lastGroup = null;
    MODE_NAMES.forEach(function (m) {
      if (m[3] !== lastGroup) { lastGroup = m[3]; elModes.appendChild(mk('h3', '', m[3])); }
      var lab = mk('label', 'p-switch');
      var cb = mk('input');
      cb.type = 'checkbox';
      cb.setAttribute('role', 'switch');
      cb.checked = settings.hiddenModes.indexOf(m[0]) < 0;
      cb.addEventListener('change', function () {
        var hidden = settings.hiddenModes.filter(function (x) { return x !== m[0]; });
        if (!cb.checked) hidden.push(m[0]);
        if (hidden.length >= MODE_NAMES.length) { cb.checked = true; return; }   // al menos uno
        settings.hiddenModes = hidden;
        saveSettings();
        applyModes();
      });
      var txt = mk('span', 'p-switch-text');
      txt.appendChild(mk('b', '', m[1]));
      if (m[2]) txt.appendChild(mk('small', '', m[2]));
      lab.appendChild(txt);
      lab.appendChild(cb);
      lab.appendChild(mk('span', 'p-switch-ui'));
      elModes.appendChild(lab);
    });

    // Dictado
    segmented(document.getElementById('pDict'),
      [[0, 'Automático'], [1, 'Sílabas'], [2, '2 sílabas'], [3, '3 sílabas']], settings.dictLevel || 0,
      function (v) { settings.dictLevel = v; saveSettings(); });
    document.getElementById('pDictNote').textContent = settings.dictLevel
      ? 'Nivel fijo: ' + DICT_NAMES[settings.dictLevel] + '.'
      : 'Ahora está en: ' + DICT_NAMES[dict.lvl] + '. Sube tras 3 palabras seguidas sin ayuda y baja si necesita ayuda 3 veces seguidas.';

    // Inglés
    segmented(document.getElementById('pEng'),
      [[0, 'Automático']].concat(ENG_THEMES.map(function (t, i) { return [i + 1, t.name]; })), settings.engTheme || 0,
      function (v) { settings.engTheme = v; saveSettings(); renderParents(); });
    document.getElementById('pEngNote').textContent = settings.engTheme
      ? 'Tema fijo: ' + ENG_THEMES[settings.engTheme - 1].name.toLowerCase() + '.'
      : 'Ahora tiene: ' + ENG_THEMES.slice(0, Math.min(eng.lvl, ENG_THEMES.length)).map(function (t) { return t.name.toLowerCase(); }).join(', ') +
        '. Se abre un tema nuevo cada ' + ENG_PER_LEVEL + ' aciertos.';

    // Sumas y restas
    segmented(document.getElementById('pTimer'),
      [[10, '10 s'], [20, '20 s'], [30, '30 s'], [0, 'Sin tiempo']], settings.timer,
      function (v) { settings.timer = v; saveSettings(); });
    segmented(document.getElementById('pMax'),
      [[5, '5'], [10, '10']], settings.maxNum,
      function (v) { settings.maxNum = v; saveSettings(); });

    // Cucaracha sorpresa
    var elRoach = document.getElementById('pRoach');
    elRoach.checked = settings.roach !== false;
    elRoach.onchange = function () { settings.roach = elRoach.checked; saveSettings(); scheduleRoach(); };
    var elBugsShow = document.getElementById('pBugsShow');
    elBugsShow.checked = !!settings.bugsShow;
    elBugsShow.onchange = function () { settings.bugsShow = elBugsShow.checked; saveSettings(); };
    var elLowerCb = document.getElementById('pLower');
    elLowerCb.checked = !!settings.lower;
    elLowerCb.onchange = function () { settings.lower = elLowerCb.checked; saveSettings(); applyLower(); };
    var elReview = document.getElementById('pReview');
    elReview.checked = settings.review !== false;
    elReview.onchange = function () { settings.review = elReview.checked; saveSettings(); };
    document.getElementById('pRoachNow').onclick = function () { roachRun(); };
    document.getElementById('pRoachPalo').onclick = function () { roachRun('palometa'); };
    document.getElementById('pRoachZapa').onclick = function () { roachRun('zapatero'); };
    document.getElementById('pRoachElfo').onclick = function () { roachRun('elfo'); };
    document.getElementById('pRoachNoel').onclick = function () { roachRun('noel'); };
    document.getElementById('pRoachVoice').onclick = function () {
      play(SURPRISES.map(function (x) { return { clip: x.clip, pitch: x.pitch, rate: x.rate }; }));
    };

    // Letras
    var auto = !settings.letters || !settings.letters.length;
    var elAuto = document.getElementById('pAuto');
    elAuto.checked = auto;
    elAuto.onchange = function () {
      if (elAuto.checked) settings.letters = null;
      else {   // empieza con las letras que ya tiene en automático
        settings.letters = SYL_GROUPS.slice(0, Math.max(quizLevel.groups, 1)).map(function (g) { return g.c; });
      }
      saveSettings();
      renderParents();
    };
    var have = SYL_GROUPS.slice(0, Math.min(quizLevel.groups, SYL_GROUPS.length)).map(function (g) { return g.c; });
    document.getElementById('pLevel').textContent = auto
      ? 'Ahora practica: ' + have.join(', ') +
        (quizLevel.groups < SYL_GROUPS.length
          ? '. Le faltan ' + (QUIZ_PER_LEVEL - quizLevel.hits) + ' aciertos para la siguiente letra.'
          : '. Ya tiene todas las letras.')
      : 'Toca las letras para elegir cuáles salen.';
    var elLetters = document.getElementById('pLetters');
    elLetters.innerHTML = '';
    elLetters.classList.toggle('off', auto);
    ALL_LETTERS.forEach(function (c) {
      var on = auto ? have.indexOf(c) >= 0 : settings.letters.indexOf(c) >= 0;
      var b = mk('button', 'p-chip' + (on ? ' on' : ''), c);
      b.type = 'button';
      b.disabled = auto;
      b.addEventListener('click', function () {
        var l = settings.letters.slice();
        var i = l.indexOf(c);
        if (i >= 0) { if (l.length === 1) return; l.splice(i, 1); }   // al menos una
        else l.push(c);
        settings.letters = ALL_LETTERS.filter(function (x) { return l.indexOf(x) >= 0; });
        saveSettings();
        renderParents();
      });
      elLetters.appendChild(b);
    });
    var noteH = settings.letters && settings.letters.length === 1 && settings.letters[0] === 'H';
    if (noteH) document.getElementById('pLevel').textContent =
      'La H no suena, así que en «Busca la sílaba» se usará el modo automático.';

    // Premios: todos los álbumes, con lo que tiene y lo que le falta
    var elPA = document.getElementById('pAlbums');
    elPA.innerHTML = '';
    var nGold = prizes.gold.filter(function (k) { return k < prizes.got; }).length;
    document.getElementById('pPrizeNote').textContent =
      'Tiene ' + stickersOwned() + ' de ' + STICKERS.length + ' pegatinas' +
      (nGold ? ' (' + nGold + (nGold === 1 ? ' dorada)' : ' doradas)') : '') +
      (stickersOwned() < STICKERS.length
        ? '. Le faltan ' + (STARS_PER_STICKER - prizes.stars) + ' estrellas para la siguiente.'
        : '. ¡Lo tiene todo!') + ' Toca una pegatina para oír su nombre.';
    ALBUMES.forEach(function (al) {
      var have = Math.max(0, Math.min(stickersOwned() - al.start, al.n));
      elPA.appendChild(mk('h3', '', al.icon + ' ' + al.name + ' · ' + (have >= al.n ? 'completo 🏆' : have + ' / ' + al.n)));
      var grid = mk('div', 'p-stickers');
      for (var k = 0; k < al.n; k++) (function (gi) {
        var st = STICKERS[gi], mine = gi < prizes.got;
        var b = mk('button', 'p-sticker' + (mine ? '' : ' missing') + (mine && prizes.gold.indexOf(gi) >= 0 ? ' gold' : ''));
        b.type = 'button';
        b.appendChild(stickerArt(st.e));
        b.addEventListener('click', function () { play([{ clip: st.clip, pitch: 1, rate: 0.9 }]); });
        grid.appendChild(b);
      })(al.start + k);
      elPA.appendChild(grid);
    });

    // Lo que más falla
    var elStats = document.getElementById('pStats');
    elStats.innerHTML = '';
    var any = false;
    [['math', 'Sumas y restas'], ['syl', 'Sílabas'], ['word', 'Palabras'], ['build', 'Formar palabras'], ['trace', 'Trazar letras'], ['write', 'Dictado'], ['miss', 'La letra que falta'], ['color', 'Colores'], ['english', 'Inglés'], ['body', 'Touch your nose'], ['ennum', 'Números en inglés'], ['spell', 'Escucha y escribe'], ['count', 'Lee y cuenta'], ['lower', 'Minúsculas']].forEach(function (c) {
      var rows = Object.keys(stats[c[0]]).map(function (k) { return [k, stats[c[0]][k][0], stats[c[0]][k][1]]; })
        .filter(function (r) { return r[2] > 0; })
        .sort(function (a, b) { return (b[2] - a[2]) || (b[2] / (b[1] + b[2]) - a[2] / (a[1] + a[2])); })
        .slice(0, 8);
      if (!rows.length) return;
      any = true;
      elStats.appendChild(mk('h3', '', c[1]));
      var ul = mk('ul', 'p-fails');
      rows.forEach(function (r) {
        var li = mk('li');
        li.appendChild(mk('b', '', r[0]));
        li.appendChild(mk('span', '', 'falla ' + r[2] + ' de ' + (r[1] + r[2])));
        ul.appendChild(li);
      });
      elStats.appendChild(ul);
    });
    if (!any) elStats.appendChild(mk('p', 'p-note', 'Todavía no hay fallos apuntados.'));
  }

  // Botones de borrar: hay que tocarlos dos veces
  Array.prototype.forEach.call(document.querySelectorAll('[data-reset]'), function (b) {
    var label = b.textContent, armed = null;
    b.addEventListener('click', function () {
      if (!armed) {
        b.textContent = '¿Seguro? Toca otra vez';
        b.classList.add('armed');
        armed = setTimeout(function () { armed = null; b.textContent = label; b.classList.remove('armed'); }, 3000);
        return;
      }
      clearTimeout(armed); armed = null;
      b.classList.remove('armed');
      var what = b.dataset.reset;
      if (what === 'stats') {
        stats = { math: {}, syl: {}, word: {}, build: {}, trace: {}, write: {}, miss: {}, color: {}, english: {}, body: {}, ennum: {}, spell: {} };
        try { localStorage.removeItem(STATS_KEY); } catch (e) {}
      } else if (what === 'stars') {
        score = 0;
        saveScore();
        prizes = { got: 0, stars: 0, gold: [] };
        savePrizes();
        elScore.textContent = elScore2.textContent = elScore3.textContent = elScore4.textContent = elScore5.textContent = elScore6.textContent = elScore7.textContent = elScore8.textContent = elScore9.textContent = elScore10.textContent = elScore11.textContent = elScore12.textContent = elScore13.textContent = elScore14.textContent = elScore15.textContent = elScore16.textContent = elScore17.textContent = elScore18.textContent = elScore19.textContent = elScore20.textContent = elScore21.textContent = elScore22.textContent = elScore23.textContent = elScore24.textContent = score;
        updateAlbumDots();
      } else if (what === 'body') {
        body = { lvl: 1, hits: 0 };
        saveBody();
      } else if (what === 'globos') {
        glLvl = { n: 1, hits: 0 };
        saveGlLvl();
      } else if (what === 'tren') {
        trLvl = { n: 1, clean: 0 };
        saveTrLvl();
      } else if (what === 'bebes') {
        bbLvl = { n: 1, hits: 0 };
        saveBbLvl();
      } else if (what === 'carta') {
        carta = { lvl: 1, good: 0, bad: 0 };
        saveCarta();
      } else if (what === 'donde') {
        dnLvl = { n: 1, streak: 0, bad: 0 };
        saveDnLvl();
      } else if (what === 'arbol') {
        arLvl = { n: 1, streak: 0, bad: 0 };
        saveArLvl();
      } else if (what === 'reyes') {
        rgLvl = { n: 1, streak: 0, bad: 0 };
        saveRgLvl();
      } else if (what === 'elfcol') {
        elfLvl = { n: ELF_MIN, streak: 0, bad: 0 };
        saveElfLvl();
      } else if (what === 'eng') {
        eng = { lvl: 1, hits: 0 };
        saveEng();
      } else if (what === 'dict') {
        dict = { lvl: 1, good: 0, bad: 0 };
        saveDict();
      } else if (what === 'level') {
        quizLevel = { groups: 3, hits: 0 };
        saveLevel();
      }
      b.textContent = 'Hecho ✓';
      setTimeout(function () { b.textContent = label; }, 1500);
      renderParents();
    });
  });

  // ---------- Pasar el progreso a otro aparato: un número de 6 cifras (123-456), sin servidor ----------
  // Como no hay servidor, todo tiene que caber en el propio número: pegatinas, estrellas sueltas
  // y los niveles (sílabas, dictado, inglés y cuerpo). No caben los ajustes ni la lista de fallos.
  // Los números se "barajan" (multiplicando módulo un millón) para que parezcan al azar
  // y para que un error al teclearlo dé casi siempre un número que no vale.
  var CODE_MUL = 382547, CODE_INV = 313883, CODE_MOD = 1000000;
  function codeRadix() {
    return [STICKERS.length + 1, STARS_PER_STICKER, Math.max(ENG_THEMES.length, 1), 2, 3, Math.max(SYL_GROUPS.length, 1)];
  }
  function codeCap() { return codeRadix().reduce(function (a, b) { return a * b; }, 1); }
  function clampInt(v, lo, hi) { v = Math.floor(Number(v) || 0); return Math.min(Math.max(v, lo), hi); }
  function makeCode() {
    var r = codeRadix();
    var d = [clampInt(prizes.got, 0, r[0] - 1), clampInt(prizes.stars, 0, r[1] - 1), clampInt(eng.lvl, 1, r[2]) - 1,
             clampInt(body.lvl, 1, r[3]) - 1, clampInt(dict.lvl, 1, r[4]) - 1, clampInt(quizLevel.groups, 1, r[5]) - 1];
    var v = 0;
    for (var k = r.length - 1; k >= 0; k--) v = v * r[k] + d[k];
    var c = String((v * CODE_MUL) % CODE_MOD);
    while (c.length < 6) c = '0' + c;
    return c.slice(0, 3) + '-' + c.slice(3);
  }
  function readCode(text) {   // devuelve el progreso o null si el número no vale
    var t = String(text || '').replace(/\D/g, '');
    if (t.length !== 6 || codeCap() > CODE_MOD) return null;
    var v = (Number(t) * CODE_INV) % CODE_MOD;
    if (v >= codeCap()) return null;
    var r = codeRadix(), d = [];
    for (var k = 0; k < r.length; k++) { d.push(v % r[k]); v = Math.floor(v / r[k]); }
    return { got: d[0], stars: d[1], eng: d[2] + 1, body: d[3] + 1, dict: d[4] + 1, groups: d[5] + 1 };
  }
  function nStars(n) { return n + (n === 1 ? ' estrella' : ' estrellas'); }
  function nStick(n) { return n + (n === 1 ? ' pegatina' : ' pegatinas'); }
  (function () {
    var elExp = document.getElementById('pExport'), elExpCode = document.getElementById('pExportCode'),
        elExpNote = document.getElementById('pExportNote'), elImpCode = document.getElementById('pImportCode'),
        elImp = document.getElementById('pImport'), elImpNote = document.getElementById('pImportNote');
    function note(el, text) { el.textContent = text; el.hidden = false; }
    elExp.addEventListener('click', function () {
      elExpCode.textContent = makeCode();
      elExpCode.hidden = false;
      note(elExpNote, 'Lleva ' + nStick(prizes.got) + ', ' + nStars(prizes.stars) + ' hacia la siguiente y los niveles. ' +
        'Si sigue jugando aquí, el número cambia: apúntalo justo antes de pasarlo.');
    });
    var armed = null, label = elImp.textContent;
    function disarm() { clearTimeout(armed); armed = null; elImp.textContent = label; elImp.classList.remove('armed'); }
    elImpCode.addEventListener('input', function () {
      var t = elImpCode.value.replace(/\D/g, '').slice(0, 6);   // pone el guion solo
      var f = t.length > 3 ? t.slice(0, 3) + '-' + t.slice(3) : t;
      if (f !== elImpCode.value) elImpCode.value = f;
      disarm(); elImpNote.hidden = true;
    });
    elImp.addEventListener('click', function () {
      var c = readCode(elImpCode.value);
      if (!c) { disarm(); note(elImpNote, 'Ese número no vale. Comprueba las 6 cifras.'); return; }
      if (!armed) {
        note(elImpNote, 'El número trae ' + nStick(c.got) + ' y ' + nStars(c.stars) + ' hacia la siguiente. ' +
          'Sustituirá a lo que hay en este aparato (' + nStick(prizes.got) + ').');
        elImp.textContent = '¿Seguro? Toca otra vez';
        elImp.classList.add('armed');
        armed = setTimeout(disarm, 8000);
        return;
      }
      disarm();
      var gold = [];
      for (var k = 0; k < c.got; k++) if (isGold(k)) gold.push(k);
      prizes = { got: c.got, stars: c.stars, gold: gold };
      score = c.got * STARS_PER_STICKER + c.stars;
      quizLevel = { groups: c.groups, hits: 0 };
      dict = { lvl: c.dict, good: 0, bad: 0 };
      eng = { lvl: c.eng, hits: 0 };
      body = { lvl: c.body, hits: 0 };
      savePrizes(); saveScore(); saveLevel(); saveDict(); saveEng(); saveBody();
      note(elImpNote, 'Hecho ✓ Cargando…');
      setTimeout(function () { location.reload(); }, 600);
    });
  })();

  // ---------- «Mis euros»: una historia que sigue (tienes 2, papá te da 3, te gastas 1 en un globo...) ----------
  // Las cuentas son de oído: en pantalla solo sale quién da el dinero o qué se compra.
  // Al acertar se ve el monedero con las monedas que tiene.
  var elMoney = document.getElementById('money');
  var elMEar = document.getElementById('mEar');
  var elMPic = document.getElementById('mPic');
  var elMPurse = document.getElementById('mPurse');
  var mButtons = Array.prototype.slice.call(document.querySelectorAll('#mOpts .opt'));
  var DN = window.DINERO || { personas: [], cosas: [], maxDa: 5 };
  var BI = window.BICHOS || [];
  var m = null, mTimers = [], mIntro = false, mLastWho = null, mKind = 'money', mLastBug = null;
  // nombres de los audios según el tipo de historia
  function mClip(what, n) {
    if (mKind === 'bugs') {   // "Hay 3 arañas" es de cada bicho; la pregunta y la respuesta, de "bichos"
      if (what === 'st') return 'bi-' + m.bug[0] + '-st-' + n;
      return 'bi-' + what + (n !== undefined ? '-' + n : '');
    }
    return 'dn-' + what + (n !== undefined ? '-' + n : '');
  }

  function mMax() { return window.CUENTAS_MAX || 20; }   // estas historias llegan hasta 20
  function stopMoney() {
    mTimers.forEach(clearTimeout); mTimers = [];
    m = null;
    elMoney.hidden = true;
  }
  function startMoney(kind) {
    mKind = kind === 'bugs' ? 'bugs' : 'money';
    elMoney.classList.toggle('bugs', mKind === 'bugs');
    elMoney.classList.toggle('show-bugs', !!settings.bugsShow);   // rincón de padres: ver los bichos de arriba
    elMoney.hidden = false;
    mIntro = true;
    mShown = 0;
    newStory(false);
  }
  function newStory(again) {
    var max = mMax();
    m = { total: 1 + randInt(10), steps: 5 + randInt(2), step: 0, first: true, again: again };
    if (mKind === 'bugs') {   // empieza con unos bichos; luego llegan otros (mezclados)
      do { m.bug = pick(BI); } while (BI.length > 1 && m.bug[0] === mLastBug);
      mLastBug = m.bug[0];
      m.total = 1 + randInt(5);
      m.list = [];
      for (var k = 0; k < m.total; k++) m.list.push(m.bug);
      mShown = 0;
    }
    moneyStep();
  }
  function moneyStep() {
    mTimers.forEach(clearTimeout); mTimers = [];
    var max = mMax(), t = m.total;
    var spend = DN.cosas.filter(function (c) { return c[1] <= t; });
    var canGive = t < max;
    // a veces da, a veces gasta (sin repetir mucho lo mismo)
    var give = canGive && (!spend.length || (m.last === 'spend' ? Math.random() < 0.7 : m.last === 'give' ? Math.random() < 0.3 : Math.random() < 0.5));
    var it;
    if (mKind === 'bugs') {   // llegan bichos (de cualquier clase) o se van algunos de los que hay
      var come = t < max && (t === 0 || (m.last === 'spend' ? Math.random() < 0.7 : m.last === 'give' ? Math.random() < 0.3 : Math.random() < 0.5));
      var sp, n;
      if (come) {
        do { sp = pick(BI); } while (BI.length > 2 && sp === m.lastSp);   // casi siempre, uno distinto al anterior
        n = 1 + randInt(Math.min(5, max - t));
      } else {
        var here = BI.filter(function (b) { return m.list.indexOf(b) >= 0; });
        sp = pick(here);
        n = 1 + randInt(Math.min(5, m.list.filter(function (b) { return b === sp; }).length));
      }
      m.lastSp = sp;
      it = come ? { clip: 'bi-' + sp[0] + '-lle-' + n, answer: t + n, key: t + ' + ' + n, move: 'arrive' }
                : { clip: 'bi-' + sp[0] + '-van-' + n, answer: t - n, key: t + ' − ' + n, move: 'leave' };
      it.sp = sp; it.n = n;
      it.pic = '<span class="m-bug">' + sp[4] + '</span>';
      m.last = come ? 'give' : 'spend';
    } else if (give) {
      var who;
      do { who = pick(DN.personas); } while (DN.personas.length > 1 && who[0] === mLastWho);
      mLastWho = who[0];
      var k = 1 + randInt(Math.min(DN.maxDa, max - t));
      it = { clip: 'dn-da-' + who[0] + '-' + k, pic: who[2], answer: t + k, key: t + ' + ' + k };
      m.last = 'give';
    } else {
      var c = pick(spend);
      it = { clip: 'dn-gasta-' + c[0], pic: c[3], answer: t - c[1], key: t + ' − ' + c[1] };
      m.last = 'spend';
    }
    it.misses = 0;
    it.busy = false;
    m.it = it;
    elMPic.innerHTML = it.pic;   // emoji o dibujo (la bola del vaivén)
    elMPic.className = 'm-pic';
    bounce(elMPic, it.move || 'lit');
    showPurse(t);   // arriba, las monedas que tiene ahora
    // tres números seguidos alrededor de la respuesta
    var lo = Math.max(0, Math.min(it.answer - randInt(3), max - 2));
    var vals = [lo, lo + 1, lo + 2];
    mButtons.forEach(function (b, i) {
      b.textContent = vals[i];
      b.mValue = vals[i];
      b.className = 'opt';
      b.disabled = false;
    });
    askMoney(true);
  }
  function askMoney(full) {
    if (!m || !m.it) return;
    bounce(elMEar, 'lit');
    var list = [];
    if (full && mIntro) { list.push({ clip: mClip('intro'), pitch: 1, rate: 1 }); mIntro = false; }
    if (full && m.again && m.first) list.push({ clip: 'dn-otra', pitch: 1.1, rate: 1 });
    if (m.first) list.push({ clip: mClip('st', m.total), pitch: 1, rate: 0.95 });
    list.push({ clip: m.it.clip, pitch: 1, rate: 0.95 }, { clip: mClip('cuantos'), pitch: 1, rate: 1 });
    play(list);
  }
  var mShown = 0;
  function showPurse(n) {   // solo "saltan" las monedas nuevas
    var h = '';
    var bugs = mKind === 'bugs' && m && m.list;
    for (var k = 0; k < n; k++) {
      h += bugs ? '<span class="m-tbug' + (k >= mShown ? ' new' : '') + '">' + (bugs[k] ? bugs[k][4] : '') + '</span>'
                : '<span class="m-coin' + (k >= mShown ? ' new' : '') + '">1€</span>';
    }
    elMPurse.innerHTML = n ? h : '<span class="m-q">' + (bugs ? '0' : '0 €') + '</span>';
    elMPurse.classList.toggle('many', n > 10);   // con muchos, más pequeños
    mShown = n;
  }
  elMEar.addEventListener('click', function () {
    unlockSound();
    if (m && m.it && !m.it.busy) askMoney(false);
  });
  mButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!m || !m.it || m.it.busy || b.disabled) return;
      unlockSound();
      var it = m.it, story = m;
      if (b.mValue !== it.answer) {
        it.misses++;
        b.classList.add('wrong');
        b.disabled = true;
        if (it.misses >= 2) mButtons.forEach(function (x) { if (x.mValue === it.answer) x.classList.add('hint'); });
        play([{ clip: 'uy', pitch: 1.1, rate: 1 }, { clip: it.clip, pitch: 1, rate: 0.95 }, { clip: mClip('cuantos'), pitch: 1, rate: 1 }]);
        return;
      }
      it.busy = true;
      b.classList.remove('hint');
      b.classList.add('correct');
      mButtons.forEach(function (x) { if (x !== b) x.classList.add('dim'); });
      record('math', it.key + (mKind === 'bugs' ? ' bichos' : ' €'), it.misses === 0);
      var prize = addPoint();
      story.total = it.answer;
      if (story.list && it.sp) {   // los bichos de arriba: llegan al final, se van los últimos de esa clase
        if (it.move === 'arrive') for (var q = 0; q < it.n; q++) story.list.push(it.sp);
        else for (var r = 0; r < it.n; r++) story.list.splice(story.list.lastIndexOf(it.sp), 1);
      }
      story.first = false;
      story.step++;
      showPurse(story.total);
      var done = false;
      function next() {
        if (done || story !== m) return;
        done = true;
        var go = function () {
          if (story !== m) return;
          if (story.step >= story.steps) newStory(true); else moneyStep();
        };
        if (prize) showReward(prize, function () { if (!elMoney.hidden) go(); });
        else go();
      }
      play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: mClip('ahora', story.total), pitch: 1, rate: 0.95 }],
        function () { mTimers.push(setTimeout(next, 900)); });
      mTimers.push(setTimeout(next, 7000));
    });
  });
  document.getElementById('home9').addEventListener('click', goHome);

  // ---------- «Touch your nose!»: oye una parte del cuerpo en inglés y la toca en el dibujo ----------
  var elBodyG = document.getElementById('bodyGame');
  var elBFig = document.getElementById('bFig');
  var elBRings = elBFig.querySelector('.b-rings');
  var elBEar = document.getElementById('bEar');
  var elBMsg = document.getElementById('bMsg');
  var elBWord = document.getElementById('bWord');
  var BODY_PARTS = (window.CUERPO || []).map(function (p) { return { en: p[0], es: p[1], lvl: p[3] }; });
  var BODY_KEY = 'sumas.cuerpo';
  var BODY_PER_LEVEL = 12;           // aciertos para añadir el resto de partes
  // dónde brilla cada parte (centros en el dibujo; dos si son pares)
  var BODY_SPOTS = { nose: [[100, 86, 10]], eyes: [[82, 70, 13], [118, 70, 13]], mouth: [[100, 103, 16]],
    hands: [[26, 206, 18], [174, 206, 18]], feet: [[78, 294, 20], [122, 294, 20]], tummy: [[100, 172, 30]],
    hair: [[100, 30, 26]], ears: [[52, 74, 14], [148, 74, 14]], arms: [[44, 162, 16], [156, 162, 16]],
    legs: [[85, 256, 16], [115, 256, 16]] };
  var body = { lvl: 1, hits: 0 };
  try {
    var bodySaved = JSON.parse(localStorage.getItem(BODY_KEY));
    if (bodySaved && bodySaved.lvl >= 1) body = bodySaved;
  } catch (e) {}
  function saveBody() { try { localStorage.setItem(BODY_KEY, JSON.stringify(body)); } catch (e) {} }
  var bRound = null, bLast = null, bTimers = [];

  function stopBody() {
    bTimers.forEach(clearTimeout); bTimers = [];
    bRound = null;
    elBodyG.hidden = true;
  }
  function startBody() {
    elBodyG.hidden = false;
    bodyRound(true);
  }
  function bodyRound(first) {
    bTimers.forEach(clearTimeout); bTimers = [];
    elBMsg.hidden = true;
    elBWord.hidden = true;
    elBEar.hidden = false;
    elBRings.innerHTML = '';
    var pool = BODY_PARTS.filter(function (p) { return p.lvl <= body.lvl; });
    var t;
    do { t = pick(pool); } while (bLast && t.en === bLast && pool.length > 1);
    bLast = t.en;
    bRound = { part: t, misses: 0, busy: false };
    askBody(first);
  }
  function askBody(intro) {
    if (!bRound) return;
    bounce(elBEar, 'lit');
    var list = [];
    if (intro) list.push({ clip: 'cuerpo', pitch: 1, rate: 1 });
    list.push({ clip: 'bt-' + bRound.part.en, pitch: 1, rate: 0.9 });
    play(list);
  }
  function bodyRings(part, cls) {   // círculos que brillan sobre la parte
    elBRings.innerHTML = '';
    (BODY_SPOTS[part] || []).forEach(function (c) {
      var r = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      r.setAttribute('cx', c[0]); r.setAttribute('cy', c[1]); r.setAttribute('r', c[2]);
      r.setAttribute('class', 'b-ring ' + cls);
      elBRings.appendChild(r);
    });
  }
  elBEar.addEventListener('click', function () {
    unlockSound();
    if (bRound && !bRound.busy) askBody(false);
  });
  elBFig.addEventListener('pointerdown', function (e) {
    var hit = e.target.closest && e.target.closest('[data-part]');
    if (!hit || !bRound || bRound.busy) return;   // fuera de las partes: no cuenta
    e.preventDefault();
    unlockSound();
    var r = bRound, part = hit.getAttribute('data-part'), t = r.part;
    if (part !== t.en) {
      r.misses++;
      bounce(elBFig, 'nope');
      if (r.misses >= 2) bodyRings(t.en, 'hint');   // a la segunda, brilla la parte buena
      play([{ clip: 'uy', pitch: 1.1, rate: 1 }, { clip: 'bt-' + t.en, pitch: 1, rate: 0.9 }]);
      return;
    }
    r.busy = true;
    record('body', t.en, r.misses === 0);
    var prize = addPoint();
    if (++body.hits >= BODY_PER_LEVEL && body.lvl < 2) { body.lvl++; body.hits = 0; }
    saveBody();
    bodyRings(t.en, 'ok');
    // la palabra escrita, en el sitio del altavoz (así no tapa el dibujo)
    elBWord.firstChild.textContent = t.en.toUpperCase();
    elBWord.lastChild.textContent = t.es;
    elBEar.hidden = true;
    elBWord.hidden = false;
    bounce(elBWord, 'lit');
    var done = false;
    function next() {
      if (done || r !== bRound) return;
      done = true;
      elBMsg.hidden = true;
      if (prize) showReward(prize, function () { if (!elBodyG.hidden) bodyRound(); });
      else bodyRound();
    }
    // "¡Muy bien Inés! Nose... es la nariz."
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: 'bn-' + t.en, pitch: 1, rate: 0.9 },
          { clip: 'be-' + t.en, pitch: 1, rate: 0.95 }], function () { bTimers.push(setTimeout(next, 600)); });
    bTimers.push(setTimeout(next, 6000));
  });
  document.getElementById('home8').addEventListener('click', goHome);

  // ---------- «Parejas»: memory de dibujos y palabras ----------
  var elMemo = document.getElementById('memory');
  var elMGrid = document.getElementById('memGrid');
  var MEMO_WORDS = QUIZ_WORDS.filter(function (w) { return w.text.length <= 6 && w.sils.length <= 3; });
  var MEMO_KEY = 'sumas.parejas', memoPairs = 4;
  try { if (localStorage.getItem(MEMO_KEY) === '6') memoPairs = 6; } catch (e) {}
  var memoSwitch = Array.prototype.slice.call(document.querySelectorAll('#memSwitch button'));
  var memo = null, memoTimers = [], memoIntro = false;
  function stopMemo() { memoTimers.forEach(clearTimeout); memoTimers = []; memo = null; elMemo.hidden = true; }
  function startMemo() { elMemo.hidden = false; memoIntro = true; memoBoard(); }
  function memoSwitchUI() {
    memoSwitch.forEach(function (b) { var on = +b.dataset.n === memoPairs; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  memoSwitch.forEach(function (b) {
    b.addEventListener('click', function () {
      if (+b.dataset.n === memoPairs) return;
      memoPairs = +b.dataset.n;
      try { localStorage.setItem(MEMO_KEY, String(memoPairs)); } catch (e) {}
      unlockSound();
      memoBoard();
    });
  });
  function memoBoard() {
    memoTimers.forEach(clearTimeout); memoTimers = [];
    memoSwitchUI();
    var words = [], used = {};
    shuffle(MEMO_WORDS.slice()).forEach(function (w) {
      if (words.length < memoPairs && !used[w.emoji] && !used['t' + w.text]) { used[w.emoji] = used['t' + w.text] = true; words.push(w); }
    });
    var cards = [];
    words.forEach(function (w, i) { cards.push({ w: w, pair: i, kind: 'pic' }, { w: w, pair: i, kind: 'word' }); });
    cards = shuffle(cards);
    memo = { cards: cards, open: [], done: 0, busy: false };
    elMGrid.innerHTML = '';
    elMGrid.className = 'mem-grid n' + memoPairs;
    cards.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mem-card';
      var front = document.createElement('span');
      front.className = 'mem-front ' + c.kind;
      if (c.kind === 'pic') front.textContent = c.w.emoji;
      else c.w.sils.forEach(function (sy, si) { var x = document.createElement('span'); x.className = 'qsyl' + properCls(c.w, si); x.textContent = sy; front.appendChild(x); });
      front.style.setProperty('--len', c.w.text.length + c.w.sils.length * 0.4);
      var back = document.createElement('span');
      back.className = 'mem-back';
      back.textContent = '?';
      b.appendChild(back);
      b.appendChild(front);
      b.setAttribute('aria-label', 'carta');
      c.el = b;
      b.addEventListener('click', function () { memoTap(c); });
      elMGrid.appendChild(b);
    });
    if (memoIntro) { memoIntro = false; play([{ clip: 'memory', pitch: 1, rate: 1 }]); }
  }
  function memoTap(c) {
    var m = memo;
    if (!m || m.busy || c.done || m.open.indexOf(c) >= 0) return;
    unlockSound();
    c.el.classList.add('up');
    m.open.push(c);
    if (m.open.length < 2) return;
    var a = m.open[0], b = m.open[1];
    m.busy = true;
    if (a.pair === b.pair) {
      record('word', a.w.text, true);
      a.done = b.done = true;
      var prize = addPoint();
      memoTimers.push(setTimeout(function () {
        if (m !== memo) return;
        a.el.classList.add('done'); b.el.classList.add('done');
        m.open = []; m.done++;
        var last = m.done === m.cards.length / 2;
        function after() {
          if (m !== memo) return;
          if (last) memoTimers.push(setTimeout(function () { if (m === memo) memoBoard(); }, 600));
          else m.busy = false;
        }
        play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: a.w.clip, pitch: 1, rate: 0.9 }], function () {
          if (prize) showReward(prize, after); else after();
        });
      }, 450));
    } else {
      memoTimers.push(setTimeout(function () {
        if (m !== memo) return;
        a.el.classList.remove('up'); b.el.classList.remove('up');
        m.open = [];
        m.busy = false;
      }, 1500));
    }
  }
  document.getElementById('home12').addEventListener('click', goHome);

  // ---------- «Pesca palabras»: peces con palabras; pesca el que dice el nombre del dibujo ----------
  var elFish = document.getElementById('fish');
  var elFPic = document.getElementById('fPic');
  var elFSea = document.getElementById('fSea');
  var fishR = null, fishTimers = [], fishIntro = false;
  var FISH_COLORS = ['#ff8c1a', '#1e6fe0', '#e5383b', '#8338c9'];
  function stopFish() { fishTimers.forEach(clearTimeout); fishTimers = []; fishR = null; elFSea.innerHTML = ''; elFish.hidden = true; }
  function startFish() { elFish.hidden = false; fishIntro = true; fishRound(); }
  function fishRound() {
    fishTimers.forEach(clearTimeout); fishTimers = [];
    var r = wordRound(), seen = {};
    var opts = r.options.filter(function (o) { if (seen[o.text]) return false; seen[o.text] = true; return true; });
    opts = [r.answer].concat(shuffle(opts.filter(function (o) { return o !== r.answer; })).slice(0, 2));
    quizLast = r.answer;
    fishR = { answer: r.answer, misses: 0, busy: false };
    elFPic.textContent = r.answer.emoji;
    elFPic.classList.toggle('qnum', !!r.answer.num);
    bounce(elFPic, 'cheer');
    elFSea.innerHTML = '';
    var lanes = shuffle([0, 1, 2]), cols = shuffle(FISH_COLORS.slice());
    shuffle(opts).forEach(function (o, i) {
      var f = document.createElement('button');
      f.type = 'button';
      f.className = 'fish-f' + (i % 2 ? ' left' : '');
      f.style.top = (lanes[i] * 33.3 + 2) + '%';
      var dur = 11 + Math.random() * 5;
      f.style.animationDuration = dur + 's';
      f.style.animationDelay = (-Math.random() * dur) + 's';   // cada uno empieza en un sitio
      f.innerHTML = '<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M150 35 L128 14 L130 35 L128 56 Z" fill="' + cols[i] + '"/>' +
        '<ellipse cx="72" cy="35" rx="62" ry="31" fill="' + cols[i] + '"/><ellipse cx="72" cy="35" rx="52" ry="23" fill="#fff" opacity=".92"/>' +
        '<circle cx="20" cy="27" r="5" fill="#222"/><circle cx="21.5" cy="25.5" r="1.6" fill="#fff"/></svg>';
      var t = document.createElement('span');
      t.className = 'fish-word';
      o.sils.forEach(function (sy, si) { var x = document.createElement('span'); x.className = 'qsyl' + properCls(o, si); x.textContent = sy; t.appendChild(x); });
      t.style.setProperty('--len', o.text.length + o.sils.length * 0.4);
      f.appendChild(t);
      f.setAttribute('aria-label', o.text.toLowerCase());
      f.fishWord = o;
      f.addEventListener('pointerdown', function (e) { e.preventDefault(); fishTap(f); });
      elFSea.appendChild(f);
    });
    if (fishIntro) { fishIntro = false; play([{ clip: 'fish', pitch: 1, rate: 1 }]); }
  }
  function fishTap(f) {
    var r = fishR;
    if (!r || r.busy || f.classList.contains('gone')) return;
    unlockSound();
    if (f.fishWord !== r.answer) {
      r.misses++;
      f.classList.remove('nope'); void f.offsetWidth; f.classList.add('nope');
      play([{ clip: 'uy', pitch: 1.1, rate: 1 }]);
      if (r.misses >= 2) Array.prototype.forEach.call(elFSea.children, function (x) { if (x.fishWord === r.answer) x.classList.add('hint'); });
      return;
    }
    r.busy = true;
    record('word', r.answer.text, r.misses === 0);
    var prize = addPoint();
    // pescado: se para y salta hacia arriba; los otros se van
    var box = f.getBoundingClientRect(), sea = elFSea.getBoundingClientRect();
    f.style.left = (box.left - sea.left) + 'px';
    f.classList.add('caught');
    Array.prototype.forEach.call(elFSea.children, function (x) { if (x !== f) x.classList.add('gone'); });
    var done = false;
    function next() {
      if (done || r !== fishR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elFish.hidden) fishRound(); });
      else fishRound();
    }
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: r.answer.clip, pitch: 1, rate: 0.9 }], function () { fishTimers.push(setTimeout(next, 600)); });
    fishTimers.push(setTimeout(next, 6000));
  }
  elFPic.addEventListener('click', function () { unlockSound(); bounce(elFPic, 'cheer'); });
  document.getElementById('home13').addEventListener('click', goHome);

  // ---------- «¿Sí o no?»: un dibujo y una frase corta («ES UN PATO»); ¿es verdad? ----------
  var elSino = document.getElementById('sino');
  var elYPic = document.getElementById('yPic');
  var elYText = document.getElementById('yText');
  var elYYes = document.getElementById('yYes');
  var elYNo = document.getElementById('yNo');
  // palabras que no van bien con «es un / es una» (nombres, colores, cosas que no se cuentan...)
  var SINO_SKIP = ['NEGRO', 'FELIZ', 'RUBIO', 'AZUL', 'SUENO', 'RISA', 'MUSICA', 'SUMA', 'GIMNASIA', 'JUDO', 'FUTBOL', 'DULCE',
                   'INES', 'MAMA', 'PAPA', 'HUMO', 'FUEGO', 'MIEL', 'LECHE', 'NIEVE', 'NOCHE', 'FIESTA'];
  var SINO_FEM = ['MANO', 'NUBE', 'TELE', 'NARIZ', 'LLAVE', 'FOTO', 'MOTO'];   // femeninas que no acaban en A
  var SINO_MASC = ['MAPA', 'PIRATA', 'SOFA', 'HADA'];                             // «un mapa», «un hada»
  var SINO_PLURAL = { TIJERAS: 'SON UNAS' };
  function sinoArticle(w) {
    if (SINO_PLURAL[w.text]) return SINO_PLURAL[w.text];
    var fem = SINO_FEM.indexOf(w.text) >= 0 || (w.text.slice(-1) === 'A' && SINO_MASC.indexOf(w.text) < 0);
    return fem ? 'ES UNA' : 'ES UN';
  }
  var SINO_WORDS = QUIZ_WORDS.filter(function (w) { return SINO_SKIP.indexOf(w.text) < 0; });
  var yR = null, yLast = null, yTimers = [], yIntro = false;
  function stopSino() { yTimers.forEach(clearTimeout); yTimers = []; yR = null; elSino.hidden = true; }
  function startSino() { elSino.hidden = false; yIntro = true; sinoRound(); }
  function sinoRound() {
    yTimers.forEach(clearTimeout); yTimers = [];
    var pic;
    do { pic = pick(SINO_WORDS); } while (yLast && pic === yLast && SINO_WORDS.length > 1);
    yLast = pic;
    var truth = Math.random() < 0.5, said = pic;
    if (!truth) {
      // una palabra que se parezca (misma sílaba del principio o del final), si la hay
      var others = SINO_WORDS.filter(function (w) { return w !== pic && w.emoji !== pic.emoji; });
      var near = others.filter(function (w) {
        return w.sils[0] === pic.sils[0] || w.sils[w.sils.length - 1] === pic.sils[pic.sils.length - 1] || w.text.charAt(0) === pic.text.charAt(0);
      });
      said = pick(near.length && Math.random() < 0.75 ? near : others);
    }
    yR = { pic: pic, said: said, truth: truth, busy: false };
    elYPic.textContent = pic.emoji;
    bounce(elYPic, 'cheer');
    elYText.innerHTML = '';
    sinoArticle(said).split(' ').forEach(function (t) { var x = document.createElement('span'); x.className = 'y-w'; x.textContent = t; elYText.appendChild(x); });
    var noun = document.createElement('span');
    noun.className = 'y-w y-noun';
    said.sils.forEach(function (sy) { var x = document.createElement('span'); x.className = 'qsyl'; x.textContent = sy; noun.appendChild(x); });
    elYText.appendChild(noun);
    elYText.style.setProperty('--len', sinoArticle(said).length + said.text.length + said.sils.length * 0.4);
    [elYYes, elYNo].forEach(function (b) { b.className = 'y-btn ' + (b === elYYes ? 'yes' : 'no'); });
    if (yIntro) { yIntro = false; play([{ clip: 'sino', pitch: 1, rate: 1 }]); }
  }
  function sinoAnswer(yes) {
    var r = yR;
    if (!r || r.busy) return;
    unlockSound();
    r.busy = true;
    var ok = yes === r.truth;
    record('word', r.said.text + (r.truth ? ' (sí)' : ' (no)'), ok);
    var btn = yes ? elYYes : elYNo, other = yes ? elYNo : elYYes;
    btn.classList.add(ok ? 'correct' : 'wrong');
    if (!ok) other.classList.add('correct'); else other.classList.add('dim');
    var prize = ok ? addPoint() : null;
    var done = false;
    function next() {
      if (done || r !== yR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elSino.hidden) sinoRound(); });
      else sinoRound();
    }
    // "¡Muy bien Inés! Pato."  — siempre se dice lo que de verdad es el dibujo
    play([{ clip: ok ? 'muy-bien' : 'uy', pitch: 1.1, rate: 1 }, { clip: r.pic.clip, pitch: 1, rate: 0.9 }],
         function () { yTimers.push(setTimeout(next, ok ? 600 : 1200)); });
    yTimers.push(setTimeout(next, 7000));
  }
  elYYes.addEventListener('click', function () { sinoAnswer(true); });
  elYNo.addEventListener('click', function () { sinoAnswer(false); });
  document.getElementById('home14').addEventListener('click', goHome);

  // ---------- «El taller de los elfos»: mete en el saco los regalos de la suma ----------
  var ELF_SVG = '<svg viewBox="0 0 100 150" aria-hidden="true"><defs><pattern id="elfSt" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="8" height="4" fill="#e5383b"/></pattern></defs>' +
    '<defs><pattern id="elfSt" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="8" height="4" fill="#e5383b"/></pattern></defs><g class="el-leg a"><path d="M42 112 L40 134" stroke="url(#elfSt)" stroke-width="8" stroke-linecap="round"/><path d="M34 132 Q40 128 46 134 Q40 142 26 140 Q22 134 30 136 Z" fill="#7a3e12"/></g><g class="el-leg b"><path d="M58 112 L60 134" stroke="url(#elfSt)" stroke-width="8" stroke-linecap="round"/><path d="M54 134 Q60 128 66 132 Q72 136 74 132 Q76 140 60 140 Z" fill="#7a3e12"/></g><g class="el-arm a"><path d="M33 86 Q22 94 20 106" stroke="#1f9d45" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="20" cy="108" r="5.5" fill="#f6c9a0"/></g><g class="el-arm b"><path d="M67 86 Q78 94 80 106" stroke="#1f9d45" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="80" cy="108" r="5.5" fill="#f6c9a0"/></g><path d="M34 82 Q50 76 66 82 L72 114 L65 109 L58 115 L50 109 L42 115 L35 109 L28 114 Z" fill="#1f9d45"/><path d="M44 80 L50 92 L56 80 Z" fill="#e5383b"/><rect x="31" y="98" width="38" height="6" fill="#3b2a1a"/><rect x="46" y="97" width="8" height="8" rx="1.5" fill="none" stroke="#ffd60a" stroke-width="2"/><path d="M31 60 L14 50 L30 70 Z" fill="#f6c9a0" stroke="#e4a982" stroke-width="1"/><path d="M69 60 L86 50 L70 70 Z" fill="#f6c9a0" stroke="#e4a982" stroke-width="1"/><circle cx="50" cy="64" r="20" fill="#f6c9a0"/><circle cx="40" cy="70" r="4" fill="#ff9aa8" opacity=".7"/><circle cx="60" cy="70" r="4" fill="#ff9aa8" opacity=".7"/><circle cx="43" cy="62" r="2.8" fill="#222"/><circle cx="57" cy="62" r="2.8" fill="#222"/><circle cx="44" cy="61" r="1" fill="#fff"/><circle cx="58" cy="61" r="1" fill="#fff"/><path d="M43 71 Q50 77 57 71" stroke="#8a3b2a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M29 52 Q36 24 60 14 Q78 8 88 20 Q74 18 66 30 Q72 40 71 52 Z" fill="#e5383b"/><rect x="27" y="47" width="46" height="9" rx="4.5" fill="#fff"/><circle cx="88" cy="22" r="6" fill="#fff"/></svg>';
  var NOEL_SVG = '<svg viewBox="0 0 300 104" aria-hidden="true"><g class="rd a"><path d="M196 70 L190 96 M206 72 L212 96 M238 70 L234 96 M246 68 L254 94" stroke="#6b3a1e" stroke-width="5" stroke-linecap="round"/><ellipse cx="222" cy="62" rx="30" ry="13" fill="#8b5a2b"/><path d="M248 56 L260 34" stroke="#8b5a2b" stroke-width="9" stroke-linecap="round"/><ellipse cx="266" cy="32" rx="12" ry="8" fill="#8b5a2b"/><circle cx="278" cy="34" r="3.5" fill="#222"/><circle cx="266" cy="29" r="1.8" fill="#222"/><path d="M258 26 Q254 14 246 10 M254 18 L248 20 M264 25 Q266 12 274 6 M267 16 L274 16" stroke="#5a3a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M194 60 Q188 58 188 64" stroke="#8b5a2b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M200 56 L244 56" stroke="#e5383b" stroke-width="3"/><circle cx="222" cy="57" r="3" fill="#ffd60a"/></g><path d="M140 66 Q170 58 200 58" stroke="#5a3a1a" stroke-width="2" fill="none"/><path d="M40 30 Q30 8 56 10 Q78 8 74 34 Z" fill="#c0392b"/><rect x="44" y="12" width="9" height="11" fill="#ffd60a"/><rect x="58" y="16" width="10" height="10" fill="#1e6fe0"/><circle cx="102" cy="46" r="15" fill="#e5383b"/><path d="M112 44 Q124 40 128 30" stroke="#e5383b" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="129" cy="28" r="4.5" fill="#fff"/><circle cx="104" cy="28" r="10" fill="#f6c9a0"/><path d="M92 29 Q93 50 104 50 Q115 50 116 29 Q110 35 104 33 Q98 35 92 29 Z" fill="#fff"/><circle cx="100" cy="26" r="1.8" fill="#222"/><circle cx="109" cy="26" r="1.8" fill="#222"/><circle cx="104.5" cy="30" r="2.4" fill="#f09a8a"/><path d="M94 19 Q100 0 114 4 Q122 6 126 14 Q118 10 115 19 Z" fill="#e5383b"/><rect x="92" y="16" width="25" height="6" rx="3" fill="#fff"/><circle cx="127" cy="15" r="4.5" fill="#fff"/><path d="M18 38 Q14 76 40 82 L130 82 Q150 80 152 54 L124 54 Q118 64 100 64 L40 64 Q36 50 40 38 Z" fill="#e5383b" stroke="#a8262a" stroke-width="2"/><path d="M30 70 L132 70" stroke="#ffd60a" stroke-width="3"/><path d="M24 96 L150 96 Q170 96 172 82" stroke="#ffd60a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 82 L46 96 M120 82 L124 96" stroke="#ffd60a" stroke-width="4"/></svg>';
  var elElves = document.getElementById('elves');
  var elXSign = document.getElementById('xSign');
  var elXSack = document.getElementById('xSack');
  var elXIn = document.getElementById('xIn');
  var elXShelf = document.getElementById('xShelf');
  var elXOk = document.getElementById('xOk');
  var elXElf = document.getElementById('xElf');
  elXElf.innerHTML = ELF_SVG.replace(/elfSt/g, 'elfSt2');
  var NUM_CLIP = [''].concat((window.NUMEROS_PALABRAS || []).map(function (p) { return window.palabraClip(p[0]); }));
  var GIFT_HUES = [0, 200, 120, 280, 40, 320, 160, 240, 80, 20];
  var xR = null, xLast = null, xTimers = [], xIntro = false;
  function stopElves() { xTimers.forEach(clearTimeout); xTimers = []; xR = null; elElves.hidden = true; }
  function startElves() { elElves.hidden = false; xIntro = true; elvesRound(); }
  function sayElfSum() {
    var r = xR;
    if (!r) return;
    var list = [];
    if (xIntro) { xIntro = false; list.push({ clip: 'elves', pitch: 1, rate: 1 }); }
    list.push({ clip: NUM_CLIP[r.a], pitch: 1, rate: 0.9 }, { clip: 'mas', pitch: 1, rate: 0.9 }, { clip: NUM_CLIP[r.b], pitch: 1, rate: 0.9 });
    play(list);
  }
  function elvesRound() {
    xTimers.forEach(clearTimeout); xTimers = [];
    // sumas sin ceros, hasta 5 o 10 (como en Sumas)
    var list = PAIRS.sum.filter(function (q) { return q[0] >= 1 && q[1] >= 1 && q[0] + q[1] <= settings.maxNum; });
    var p;
    do { p = pickReview(list, 'math', function (q) { return 'elfos ' + q[0] + ' + ' + q[1]; }); } while (xLast && list.length > 1 && p[0] === xLast[0] && p[1] === xLast[1]);
    xLast = p;
    xR = { a: p[0], b: p[1], n: 0, misses: 0, busy: false };
    // el cartel: «2 + 3»; con puntitos debajo si falla (ayuda)
    elXSign.innerHTML = '';
    elXSign.classList.remove('hint');
    [p[0], '+', p[1]].forEach(function (v) {
      var x = document.createElement('span');
      x.className = v === '+' ? 'x-op' : 'x-num';
      x.textContent = v;
      if (v !== '+') {
        var d = document.createElement('i');
        d.className = 'x-dots';
        for (var k = 0; k < v; k++) d.appendChild(document.createElement('b'));
        x.appendChild(d);
      }
      elXSign.appendChild(x);
    });
    elXSack.className = 'x-sack';
    elXIn.innerHTML = '';
    elXShelf.innerHTML = '';
    GIFT_HUES.forEach(function (h, i) {
      var g = document.createElement('button');
      g.type = 'button';
      g.className = 'x-gift';
      g.textContent = '🎁';
      g.style.setProperty('--h', h + 'deg');
      g.setAttribute('aria-label', 'Regalo');
      g.addEventListener('pointerdown', function (e) { e.preventDefault(); giftIn(g); });
      elXShelf.appendChild(g);
    });
    bounce(elXElf, 'cheer');
    sayElfSum();
  }
  function sayCount() { if (xR.n > 0) play([{ clip: NUM_CLIP[xR.n], pitch: 1.05, rate: 1 }]); }
  function giftIn(g) {
    var r = xR;
    if (!r || r.busy || g.classList.contains('used')) return;
    unlockSound();
    g.classList.add('used');
    r.n++;
    var s = document.createElement('button');
    s.type = 'button';
    s.className = 'x-gift in';
    s.textContent = '🎁';
    s.style.setProperty('--h', g.style.getPropertyValue('--h'));
    s.setAttribute('aria-label', 'Sacar el regalo');
    s.addEventListener('pointerdown', function (e) {   // tocar un regalo del saco lo devuelve a la mesa
      e.preventDefault();
      if (r.busy || r !== xR) return;
      s.remove(); g.classList.remove('used');
      r.n--;
      sayCount();
    });
    elXIn.appendChild(s);
    sayCount();
  }
  function elvesOk() {
    var r = xR;
    if (!r || r.busy) return;
    unlockSound();
    if (!r.n) { bounce(elXSign, 'lit'); sayElfSum(); return; }
    var sum = r.a + r.b;
    if (r.n !== sum) {
      r.misses++;
      elXSack.classList.remove('nope'); void elXSack.offsetWidth; elXSack.classList.add('nope');
      elXSign.classList.add('hint');
      play([{ clip: 'uy', pitch: 1.1, rate: 1 }, { clip: r.n < sum ? 'elf-faltan' : 'elf-sobran', pitch: 1, rate: 0.95 }]);
      return;
    }
    r.busy = true;
    record('math', 'elfos ' + r.a + ' + ' + r.b, r.misses === 0);
    var prize = addPoint();
    elXSack.classList.add('closed');
    bounce(elXElf, 'cheer');
    var done = false;
    function next() {
      if (done || r !== xR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elElves.hidden) elvesRound(); });
      else elvesRound();
    }
    // "¡Muy bien Inés! Cinco. ¡Jo, jo, jo!"
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: NUM_CLIP[sum], pitch: 1, rate: 0.9 }, { clip: 'jojojo', pitch: 1, rate: 1 }],
         function () { xTimers.push(setTimeout(next, 700)); });
    xTimers.push(setTimeout(next, 8000));
  }
  elXOk.addEventListener('click', elvesOk);
  elXSign.addEventListener('click', function () { unlockSound(); if (xR && !xR.busy) { bounce(elXSign, 'lit'); sayElfSum(); } });
  document.getElementById('home15').addEventListener('click', goHome);

  // ---------- «Escucha y escribe»: oye una palabra y toca sus letras en el abecedario ----------
  var elSpell = document.getElementById('spell');
  var elSEar = document.getElementById('sEar');
  var elSPic = document.getElementById('sPic');
  var elSWord = document.getElementById('sWord');
  var elSKeys = document.getElementById('sKeys');
  // como en un teclado de verdad (español): QWERTY con la Ñ
  var KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];
  var sKeys = [], sKeyOf = {};
  KEY_ROWS.forEach(function (row) {
    var r = document.createElement('div');
    r.className = 's-row';
    row.split('').forEach(function (l) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 's-key';
      b.textContent = l;
      b.dataset.l = l;
      r.appendChild(b);
      sKeys.push(b);
      sKeyOf[l] = b;
    });
    elSKeys.appendChild(r);
  });
  // palabras que se escriben como suenan (sin B/V, H, LL/Y...)
  // palabras de 2, 3 y 4 sílabas; cada vez se elige primero cuántas sílabas (así salen todas por igual)
  var SPELL_WORDS = WRITE_WORDS.filter(function (w) {
    return w.emoji && w.nsyl >= 2 && w.nsyl <= 4 && w.text.length >= 3 && w.text.length <= (w.nsyl === 2 ? 5 : 8) && dictSafe(w.text);
  });
  var SPELL_BY_SYL = [2, 3, 4].map(function (n) { return SPELL_WORDS.filter(function (w) { return w.nsyl === n; }); })
    .filter(function (l) { return l.length; });
  var sp = null, sLast = null, sTimers = [], sIntro = false;
  // «Atrapa el animal» (idea de Inés): un animal dibujado corre (o salta, anda, vuela) por la pantalla;
  // al tocarlo se para y te mira, y hay que escribir su nombre con el mismo teclado. Dibujos en animales.js.
  var ANI_WORDS = ['GA-TO', 'PA-TO', 'O-SO', 'LE-ÓN', 'TI-GRE', 'PAN-DA', 'TO-RO', 'CO-NE-JO', 'TOR-TU-GA', 'E-LE-FAN-TE', 'MA-RI-PO-SA']
    .map(function (w) {
      var t = w.replace(/-/g, '');
      return { text: noTildes(t), show: t, sils: noTildes(w).split('-'), nsyl: w.split('-').length, clip: window.palabraClip(w), ani: window.clipNorm(t) };
    }).filter(function (w) { return window.ANIMALS && window.ANIMALS.speed(w.ani); });
  ANI_WORDS.forEach(function (w) { if (!CLIPS[w.clip]) CLIPS[w.clip] = w.show.toLowerCase() + '.'; });
  ['ÓN', 'PAN', 'GRE', 'PUL', 'DEL', 'FÍN', 'E', 'FAN', 'TOR', 'RIO', 'FLA', 'MEN', 'COL', 'TRIA'].forEach(function (x) {
    var k = 'q-' + window.clipNorm(x); if (!CLIPS[k]) CLIPS[k] = x.toLowerCase() + '.';
  });
  var ANI_BY_SYL = [2, 3, 4].map(function (n) { return ANI_WORDS.filter(function (w) { return Math.min(w.nsyl, 4) === n; }); });
  var sAni = false, aniRaf = 0, aniSt = null;
  var elSRun = document.getElementById('sRun');
  var elSPhoto = document.getElementById('sPhoto');
  function stopAni() { if (aniRaf) cancelAnimationFrame(aniRaf); aniRaf = 0; }
  function stopSpell() {
    sTimers.forEach(clearTimeout); sTimers = [];
    stopAni();
    sp = null;
    elSpell.hidden = true;
  }
  function startSpell(ani) {
    sAni = !!ani;
    elSpell.hidden = false;
    elSpell.classList.toggle('ani', sAni);
    elSRun.hidden = !sAni;
    sIntro = true;
    spellRound();
  }
  function aniPuff(x, y, dir) {
    var d = document.createElement('div');
    d.className = 's-dust';
    d.style.left = x + 'px'; d.style.top = y + 'px';
    d.style.setProperty('--dx', (-dir * (8 + Math.random() * 16)) + 'px');
    elSRun.appendChild(d);
    setTimeout(function () { d.remove(); }, 750);
  }
  // el animal entra por un lado y va y viene; al atraparlo frena, se pone en el centro y te mira
  function aniRun(id) {
    stopAni();
    var A = window.ANIMALS, spd = A.speed(id), fly = A.fly(id);
    var W = elSRun.clientWidth || 600, pw = elSPhoto.offsetWidth || 200;
    var dir = Math.random() < 0.5 ? 1 : -1, x = dir > 0 ? -pw : W, turn = dir, last = 0, nextBlink = 2, blinkT = -1, dustT = 0, t0 = 0;
    aniSt = { ph: 0, run: 1, blink: 0, look: 0 };
    elSPhoto.className = 's-photo' + (fly ? ' fly' : '');
    var art = document.createElement('div');
    art.className = 's-art';
    elSPhoto.innerHTML = '';
    elSPhoto.appendChild(art);
    function frame(t) {
      if (!sp || elSpell.hidden) { aniRaf = 0; return; }
      if (!last) { last = t; t0 = t; }
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
      W = elSRun.clientWidth || W; pw = elSPhoto.offsetWidth || pw;
      var st = aniSt, caught = sp.caught;
      st.run += ((caught ? 0 : 1) - st.run) * Math.min(1, dt * (caught ? 4 : 2.5));
      st.look += ((caught ? 1 : 0) - st.look) * Math.min(1, dt * 5);
      st.ph += dt * Math.PI * 2 * spd[0] * (0.25 + 0.75 * st.run);
      if (caught) x += ((W - pw) / 2 - x) * Math.min(1, dt * 3);            // se va al centro
      else {
        x += dir * pw * spd[1] * st.run * dt;                             // la velocidad va con el paso
        if (t - t0 > 800 && ((dir > 0 && x > W - pw * 0.85) || (dir < 0 && x < -pw * 0.15))) dir = -dir;
      }
      turn += ((caught ? 1 : dir) - turn) * Math.min(1, dt * 8);
      nextBlink -= dt;
      if (nextBlink <= 0) { blinkT = 0; nextBlink = 2 + Math.random() * 3; }
      if (blinkT >= 0) { blinkT += dt; st.blink = Math.sin(Math.min(1, blinkT / 0.18) * Math.PI); if (blinkT > 0.18) { blinkT = -1; st.blink = 0; } }
      var breathe = 1 + (1 - st.run) * 0.015 * Math.sin(t / 400);
      var y = fly ? -elSRun.clientHeight * (0.28 + 0.1 * Math.sin(t / 700)) * (0.4 + 0.6 * st.run) : 0;
      art.innerHTML = A.svg(id, st);
      art.style.transform = 'scale(' + (Math.abs(turn) < 0.05 ? 0.05 : turn).toFixed(3) + ',1)';
      elSPhoto.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + breathe.toFixed(3) + ')';
      dustT -= dt;
      if (!fly && st.run > 0.6 && dustT <= 0 && spd[1] > 0.5) { dustT = 0.13; aniPuff(x + pw * (dir > 0 ? 0.3 : 0.6), elSPhoto.offsetTop + elSPhoto.offsetHeight * 0.9, dir); }
      aniRaf = requestAnimationFrame(frame);
    }
    aniRaf = requestAnimationFrame(frame);
  }
  function aniCatch() {
    if (!sp || sp.caught || sp.busy) return;
    unlockSound();
    sp.caught = true;              // frena poco a poco y te mira
    elSPhoto.classList.add('caught');
    elSpell.classList.remove('waiting');
    askSpell(false);
  }
  elSPhoto.addEventListener('pointerdown', function (e) { e.preventDefault(); aniCatch(); });
  function spellSlots() {
    elSWord.innerHTML = '';
    elSWord.style.setProperty('--n', sp.w.text.length + sp.w.sils.length * 0.3);
    for (var k = 0; k < sp.w.text.length; k++) {
      var sl = document.createElement('span');
      sl.className = 's-slot' + (k < sp.pos ? ' done' : k === sp.pos ? ' cur' : '') + (k > 0 && sylStarts(sp.w, k) ? ' gap' : '');
      sl.textContent = k < sp.pos ? (sp.w.show || sp.w.text).charAt(k) : ' ';
      elSWord.appendChild(sl);
    }
  }
  function spellRound() {
    sTimers.forEach(clearTimeout); sTimers = [];
    var w;
    var group = sAni ? pick(ANI_BY_SYL.filter(function (l) { return l.length; })) : pick(SPELL_BY_SYL);
    do { w = pickReview(group, 'spell', function (x) { return x.text; }); } while (sLast && w.text === sLast && group.length > 1);
    sLast = w.text;
    sp = { w: w, pos: 0, misses: 0, fails: 0, busy: false, caught: !sAni };
    if (sAni) {
      elSPhoto.setAttribute('aria-label', 'Atrapa el animal');
      elSpell.classList.add('waiting');
      aniRun(w.ani);
    }
    elSPic.textContent = w.emoji || '';
    bounce(elSPic, 'cheer');
    sKeys.forEach(function (b) { b.className = 's-key'; });
    spellSlots();
    askSpell(true);
  }
  // la palabra y, si ya ha empezado, cómo suena la sílaba que está escribiendo ("ga...")
  function askSpell(withSyl) {
    if (!sp) return;
    bounce(elSEar, 'lit');
    var list = [];
    if (sIntro) { list.push({ clip: sAni ? 'spellani' : 'spell', pitch: 1, rate: 1 }); sIntro = false; }
    if (sAni && !sp.caught) { play(list); return; }   // primero hay que atraparlo: aún no se dice cuál es
    list.push({ clip: sp.w.clip, pitch: 1, rate: 0.9 });
    if (withSyl && sp.pos > 0 && sp.pos < sp.w.text.length) {
      var sc = dictSylClip(sp.w, sp.pos);
      if (sc) list.push({ clip: sc, pitch: 1, rate: 0.85 });
    }
    play(list);
  }
  elSEar.addEventListener('click', function () { unlockSound(); if (sp && !sp.busy) askSpell(true); });
  elSPic.addEventListener('click', function () { unlockSound(); if (sp && !sp.busy) askSpell(true); });
  sKeys.forEach(function (b) {
    b.addEventListener('click', function () {
      var r = sp;
      if (!r || r.busy) return;
      unlockSound();
      if (!r.caught) { bounce(elSPhoto, 'nope'); return; }   // primero, atrapar el animal
      var want = r.w.text.charAt(r.pos);
      if (b.dataset.l !== want) {
        r.misses++; r.fails++;
        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
        var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
        var sc = dictSylClip(r.w, r.pos);
        if (sc) list.push({ clip: sc, pitch: 1, rate: 0.85 });
        play(list);
        if (r.misses >= 2) sKeyOf[want].classList.add('hint');   // a la segunda, brilla la buena
        return;
      }
      sKeys.forEach(function (x) { x.classList.remove('hint', 'wrong'); });
      r.misses = 0;
      r.pos++;
      spellSlots();
      bounce(elSWord.children[r.pos - 1], 'lit');
      if (r.pos < r.w.text.length) {
        // empieza otra sílaba: cómo suena
        if (sylStarts(r.w, r.pos)) { var c = dictSylClip(r.w, r.pos); if (c) play([{ clip: c, pitch: 1, rate: 0.85 }]); }
        return;
      }
      // palabra completa
      r.busy = true;
      record('spell', r.w.text, r.fails === 0);
      var prize = addPoint();
      elSWord.classList.remove('cheer'); void elSWord.offsetWidth; elSWord.classList.add('cheer');
      var done = false;
      function next() {
        if (done || r !== sp) return;
        done = true;
        elSWord.classList.remove('cheer');
        if (prize) showReward(prize, function () { if (!elSpell.hidden) spellRound(); });
        else spellRound();
      }
      play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: r.w.clip, pitch: 1, rate: 0.9 }],
           function () { sTimers.push(setTimeout(next, 700)); });
      sTimers.push(setTimeout(next, 7000));
    });
  });
  document.getElementById('home11').addEventListener('click', goHome);

  // ---------- «Numbers»: oye un número en inglés (1 a 20) y toca su cuadro ----------
  var elEnNum = document.getElementById('enNum');
  var elNEar = document.getElementById('nEar');
  var elNWord = document.getElementById('nWord');
  var nButtons = Array.prototype.slice.call(document.querySelectorAll('#nGrid .n-box'));
  var EN_NUMS = ((window.INGLES || []).filter(function (t) { return t[1] === 'num'; })[0] || [0, 0, []])[2]
    .concat(window.MAS_NUMEROS || [])
    .map(function (w) { return { en: w[0], es: w[1], n: +w[2] }; });
  var nRound = null, nLast = null, nTimers = [], nIntro = false;
  var ENNUM_KEY = 'sumas.numbers', ENNUM_PER_PRIZE = 10;   // un premio cada 10 aciertos de este juego
  var nHits = 0;
  try { nHits = parseInt(localStorage.getItem(ENNUM_KEY), 10) || 0; } catch (e) {}
  // interruptor en el propio juego: 10 o 20 cuadros
  var NMAX_KEY = 'sumas.numbers.max', nMax = 20;
  try { if (localStorage.getItem(NMAX_KEY) === '10') nMax = 10; } catch (e) {}
  var elNGrid = document.getElementById('nGrid');
  var nSwitchBtns = Array.prototype.slice.call(document.querySelectorAll('#nSwitch button'));
  function applyNMax() {
    elNGrid.classList.toggle('ten', nMax === 10);
    nButtons.forEach(function (b) { b.hidden = +b.dataset.n > nMax; });
    nSwitchBtns.forEach(function (b) {
      var on = +b.dataset.max === nMax;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  nSwitchBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var v = +b.dataset.max;
      if (v === nMax) return;
      nMax = v;
      try { localStorage.setItem(NMAX_KEY, String(v)); } catch (e) {}
      applyNMax();
      unlockSound();
      if (nRound && !nRound.busy) { nLast = null; enNumRound(); }
    });
  });
  applyNMax();
  function stopEnNum() {
    nTimers.forEach(clearTimeout); nTimers = [];
    nRound = null;
    elEnNum.hidden = true;
  }
  function startEnNum() {
    elEnNum.hidden = false;
    nIntro = true;
    enNumRound();
  }
  function enNumRound() {
    nTimers.forEach(clearTimeout); nTimers = [];
    elNWord.hidden = true;
    elNEar.hidden = false;
    nButtons.forEach(function (b) { b.className = 'n-box'; });
    var t;
    var pool = EN_NUMS.filter(function (x) { return x.n <= nMax; });
    do { t = pickReview(pool, 'ennum', function (x) { return x.en + ' (' + x.n + ')'; }); } while (nLast && t.n === nLast && pool.length > 1);
    nLast = t.n;
    nRound = { num: t, misses: 0, busy: false };
    askEnNum();
  }
  function askEnNum() {
    if (!nRound) return;
    bounce(elNEar, 'lit');
    var list = [];
    if (nIntro) { list.push({ clip: 'ennum', pitch: 1, rate: 1 }); nIntro = false; }
    list.push({ clip: window.inglesClip(nRound.num.en), pitch: 1, rate: 0.9 });
    play(list);
  }
  elNEar.addEventListener('click', function () {
    unlockSound();
    if (nRound && !nRound.busy) askEnNum();
  });
  nButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      var r = nRound;
      if (!r || r.busy) return;
      unlockSound();
      var v = +b.dataset.n, t = r.num;
      if (v !== t.n) {
        r.misses++;
        b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
        if (r.misses >= 2) nButtons[t.n - 1].classList.add('hint');   // a la segunda, brilla el bueno
        play([{ clip: 'uy', pitch: 1.1, rate: 1 }, { clip: window.inglesClip(t.en), pitch: 1, rate: 0.9 }]);
        return;
      }
      r.busy = true;
      record('ennum', t.en + ' (' + t.n + ')', r.misses === 0);
      nHits++;
      var givePrize = nHits >= ENNUM_PER_PRIZE;
      if (givePrize) nHits = 0;
      try { localStorage.setItem(ENNUM_KEY, String(nHits)); } catch (e) {}
      var prize = addPoint(givePrize);
      nButtons.forEach(function (x) { if (x !== b) x.classList.add('dim'); });
      b.classList.remove('hint'); b.classList.add('correct');
      // la palabra escrita, en el sitio del altavoz
      elNWord.firstChild.textContent = t.en.toUpperCase();
      elNWord.lastChild.textContent = t.n + ' · ' + t.es;
      elNEar.hidden = true;
      elNWord.hidden = false;
      bounce(elNWord, 'lit');
      var done = false;
      function next() {
        if (done || r !== nRound) return;
        done = true;
        if (prize) showReward(prize, function () { if (!elEnNum.hidden) enNumRound(); });
        else enNumRound();
      }
      // "¡Muy bien Inés! Seven... es siete."
      play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: window.inglesClip(t.en), pitch: 1, rate: 0.9 },
            { clip: window.esClip(t.es), pitch: 1, rate: 0.95 }], function () { nTimers.push(setTimeout(next, 600)); });
      nTimers.push(setTimeout(next, 6000));
    });
  });
  document.getElementById('home10').addEventListener('click', goHome);

  // ---------- Inglés («Listen and touch»): oye una palabra en inglés y toca su dibujo ----------
  var ENG_THEMES = (window.INGLES || []).map(function (t) {
    return { name: t[0], items: t[2].map(function (w) {
      return { en: w[0], es: w[1], pic: w[2], kind: t[1], clip: window.inglesClip(w[0]), esClip: window.esClip(w[1]) };
    }) };
  });
  var ENG_KEY = 'sumas.ingles';
  var ENG_PER_LEVEL = 12;            // aciertos para abrir el tema siguiente
  var eng = { lvl: 1, hits: 0 };
  try {
    var engSaved = JSON.parse(localStorage.getItem(ENG_KEY));
    if (engSaved && engSaved.lvl >= 1) eng = engSaved;
  } catch (e) {}
  function saveEng() { try { localStorage.setItem(ENG_KEY, JSON.stringify(eng)); } catch (e) {} }
  var engIntro = false;

  function engRound() {
    var lvl = Math.min(eng.lvl, ENG_THEMES.length), themes;
    if (settings.engTheme) themes = [ENG_THEMES[settings.engTheme - 1]];
    else themes = ENG_THEMES.slice(0, lvl);
    // en automático, la mitad de las veces sale el último tema abierto
    var th = (!settings.engTheme && themes.length > 1 && Math.random() < 0.5) ? themes[themes.length - 1] : pick(themes);
    var target;
    do { target = pickReview(th.items, 'english', function (x) { return x.en; }); } while (quizLast && target.en === quizLast.en && th.items.length > 1);
    var opts = [target].concat(shuffle(th.items.filter(function (w) { return w !== target; })).slice(0, 3));
    return { answer: target, options: shuffle(opts), clip: target.clip };
  }
  function engArt(o) {
    if (o.kind === 'color') {
      return '<svg class="eng-splat" viewBox="0 0 100 100" aria-hidden="true"><path d="' + splatPath() + '" fill="' + o.pic +
        '" stroke="rgba(0,0,0,.2)" stroke-width="2"/></svg>';
    }
    return '<span class="eng-pic' + (o.kind === 'num' ? ' num' : '') + '">' + o.pic + '</span>';
  }
  function askEng() {
    bounce(elQuizEar, 'lit');
    var list = [];
    if (engIntro) { list.push({ clip: 'ingles', pitch: 1, rate: 1 }); engIntro = false; }
    list.push({ clip: quizItem.clip, pitch: 1, rate: 0.9 });
    play(list);
  }

  // ---------- Colores: arrastrar cada mancha de color a su nombre ----------
  // Las palabras van todas en el mismo color, para que haya que leerlas.
  var COLORES = [['ROJO', '#e5383b'], ['AZUL', '#1e6fe0'], ['VERDE', '#1f9d45'], ['AMARILLO', '#ffd60a', 1],
                 ['ROSA', '#ff7eb6', 1], ['NARANJA', '#ff8c1a'], ['MORADO', '#8338c9'], ['MARRÓN', '#8b5a2b'],
                 ['NEGRO', '#222222'], ['BLANCO', '#ffffff', 1], ['GRIS', '#9aa0a6']];   // 1 = letra oscura encima
  COLORES.forEach(function (c) { CLIPS[window.premioClip(c[0])] = c[0].toLowerCase(); });
  var COLOR_N = 3;
  var elColors = document.getElementById('colors');
  var elCBlobs = document.getElementById('cBlobs');
  var elCWords = document.getElementById('cWords');
  var elCMsg = document.getElementById('cMsg');
  var cRound = null;                 // { items, left, prize, misses }
  var cTimers = [];
  var cLastSet = '';
  document.getElementById('home7').addEventListener('click', goHome);

  // ---------- «Elfos de colores»: lee el nombre de un color y toca el elfo de ese color ----------
  // (un elfo de cada color; la palabra va en negro para que haya que leerla)
  var elElfCol = document.getElementById('elfcol');
  var elEWord = document.getElementById('eWord');
  var elERow = document.getElementById('eRow');
  var ELFCOL_KEY = 'sumas.elfcol';
  var ELF_MIN = 3, ELF_MAX = 6, ELF_UP = 5;    // 5 aciertos seguidos a la primera: un elfo más
  var elfLvl = { n: ELF_MIN, streak: 0, bad: 0 };
  try { var elfSaved = JSON.parse(localStorage.getItem(ELFCOL_KEY)); if (elfSaved && elfSaved.n) elfLvl = elfSaved; } catch (e) {}
  function saveElfLvl() { try { localStorage.setItem(ELFCOL_KEY, JSON.stringify(elfLvl)); } catch (e) {} }
  // colores que se confunden: hasta el último nivel no salen juntos
  var ELF_SIMILAR = [['ROJO', 'ROSA', 'NARANJA'], ['NARANJA', 'AMARILLO'], ['GRIS', 'BLANCO'], ['NEGRO', 'MARRÓN', 'GRIS'], ['MORADO', 'AZUL', 'ROSA']];
  function elfSimilar(a, b) { return ELF_SIMILAR.some(function (g) { return g.indexOf(a) >= 0 && g.indexOf(b) >= 0; }); }
  var eR = null, eLast = null, eTimers = [], eIntro = false;
  function elfArt(hex, id) {   // el elfo con el gorro y el traje de ese color
    return ELF_SVG.replace(/elfSt/g, id).replace(/#1f9d45/g, hex)
      .replace(' 71 52 Z" fill="#e5383b"', ' 71 52 Z" fill="' + hex + '" stroke="rgba(0,0,0,.3)" stroke-width="1.5"')
      .replace('L28 114 Z" fill="' + hex + '"', 'L28 114 Z" fill="' + hex + '" stroke="rgba(0,0,0,.3)" stroke-width="1.5"');
  }
  function stopElfCol() { eTimers.forEach(clearTimeout); eTimers = []; eR = null; elElfCol.hidden = true; }
  function startElfCol() { elElfCol.hidden = false; eIntro = true; elfColRound(); }
  function elfColRound() {
    eTimers.forEach(clearTimeout); eTimers = [];
    var target;
    do { target = pickReview(COLORES, 'color', function (c) { return 'elfo ' + c[0]; }); } while (eLast && target === eLast);
    eLast = target;
    var n = Math.max(ELF_MIN, Math.min(ELF_MAX, elfLvl.n)), set = [target];
    shuffle(COLORES.filter(function (c) { return c !== target; })).forEach(function (c) {
      if (set.length >= n) return;
      if (n < ELF_MAX && set.some(function (x) { return elfSimilar(x[0], c[0]); })) return;
      set.push(c);
    });
    shuffle(COLORES).forEach(function (c) { if (set.length < n && set.indexOf(c) < 0) set.push(c); });   // por si acaso
    set = shuffle(set);
    elERow.className = 'e-row n' + set.length;
    eR = { target: target, misses: 0, busy: false };
    elEWord.textContent = target[0];
    elEWord.style.setProperty('--len', target[0].length);
    bounce(elEWord, 'lit');
    elERow.innerHTML = '';
    set.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'e-elf';
      b.innerHTML = elfArt(c[1], 'elfSt-e' + i);
      b.setAttribute('aria-label', 'Elfo ' + c[0].toLowerCase());
      b.elfColor = c;
      b.style.animationDelay = (i * 80) + 'ms';
      b.addEventListener('click', function () { elfColTap(b); });
      elERow.appendChild(b);
    });
    if (eIntro) { eIntro = false; play([{ clip: 'elfcol', pitch: 1, rate: 1 }]); }
  }
  function elfColTap(b) {
    var r = eR;
    if (!r || r.busy) return;
    unlockSound();
    if (b.elfColor !== r.target) {
      r.misses++;
      b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
      var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
      if (r.misses >= 2) {   // ayuda: brilla el bueno y se oye el color
        Array.prototype.forEach.call(elERow.children, function (x) { if (x.elfColor === r.target) x.classList.add('hint'); });
        list.push({ clip: window.premioClip(r.target[0]), pitch: 1, rate: 0.9 });
      }
      play(list);
      return;
    }
    r.busy = true;
    record('color', 'elfo ' + r.target[0], r.misses === 0);
    // nivel: 5 seguidos a la primera, un elfo más; 2 rondas seguidas con fallos, uno menos
    if (r.misses === 0) { elfLvl.bad = 0; if (++elfLvl.streak >= ELF_UP && elfLvl.n < ELF_MAX) { elfLvl.n++; elfLvl.streak = 0; } }
    else { elfLvl.streak = 0; if (++elfLvl.bad >= 2 && elfLvl.n > ELF_MIN) { elfLvl.n--; elfLvl.bad = 0; } }
    saveElfLvl();
    var prize = addPoint();
    b.classList.remove('hint');
    b.classList.add('yes');
    Array.prototype.forEach.call(elERow.children, function (x) { if (x !== b) x.classList.add('dim'); });
    var done = false;
    function next() {
      if (done || r !== eR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elElfCol.hidden) elfColRound(); });
      else elfColRound();
    }
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: window.premioClip(r.target[0]), pitch: 1, rate: 0.9 }],
         function () { eTimers.push(setTimeout(next, 600)); });
    eTimers.push(setTimeout(next, 6000));
  }
  document.getElementById('home16').addEventListener('click', goHome);

  // ---------- «Lee y cuenta»: lee «SIRENAS AZULES», cuéntalas y escribe el número con el dedo ----------
  // Reconocedor de cifras escritas con el dedo (nube de puntos, como $P): no importa el orden ni el sentido de los trazos
  var DIGIT_TPL = {
    1: [[[[50,5],[50,95]]], [[[32,25],[50,5],[50,95]]], [[[32,25],[50,5],[50,95]], [[30,95],[70,95]]]],
    2: [[[[20,25],[30,10],[50,5],[70,10],[78,25],[72,45],[20,95],[80,95]]], [[[22,28],[34,9],[58,5],[76,18],[72,42],[40,75],[22,95],[80,95]]]],
    3: [[[[20,15],[40,5],[65,8],[75,22],[65,40],[45,48],[68,55],[80,72],[70,90],[45,97],[20,88]]], [[[20,5],[78,5],[45,45],[70,55],[80,75],[65,93],[40,97],[20,88]]]],
    4: [[[[60,5],[15,65],[85,65]], [[65,30],[65,95]]], [[[25,5],[20,55],[80,55]], [[65,5],[65,95]]], [[[60,95],[60,5],[15,65],[85,65]]], [[[25,5],[20,55],[80,55]], [[70,30],[70,95]]]],
    5: [[[[72,5],[30,5],[25,45],[50,38],[72,48],[78,70],[68,90],[45,97],[20,88]]], [[[30,5],[25,45],[50,38],[72,48],[78,70],[68,90],[45,97],[20,88]], [[30,5],[75,5]]]],
    6: [[[[70,8],[50,5],[30,20],[20,50],[22,78],[40,95],[62,93],[76,75],[68,55],[48,50],[28,60],[22,72]]]],
    7: [[[[15,5],[85,5],[40,95]]], [[[15,5],[85,5],[40,95]], [[30,50],[70,50]]], [[[20,20],[22,5],[85,5],[45,95]]]],
    8: [[[[70,15],[50,5],[28,15],[30,35],[50,48],[72,62],[75,82],[55,96],[30,90],[25,70],[50,48],[70,32],[70,15]]], 'ring'],
    9: [[[[75,25],[60,8],[38,8],[25,25],[35,45],[55,47],[75,30],[75,95]]], [[[75,25],[60,8],[38,8],[25,25],[35,45],[55,47],[75,30],[72,70],[60,95],[40,95]]]]
  };
  var P_N = 32;
  function pResample(strokes) {
    var pts = [], len = 0, k, s, i;
    strokes.forEach(function (st) { for (i = 1; i < st.length; i++) len += Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]); });
    var I = len / (P_N - 1), D = 0;
    for (s = 0; s < strokes.length; s++) {
      var st = strokes[s].map(function (p) { return p.slice(); });
      if (!st.length) continue;
      if (s === 0 || !pts.length) pts.push(st[0].slice());
      for (i = 1; i < st.length; i++) {
        var d = Math.hypot(st[i][0] - st[i - 1][0], st[i][1] - st[i - 1][1]);
        if (I > 0 && D + d >= I) {
          var t = (I - D) / d, q = [st[i - 1][0] + t * (st[i][0] - st[i - 1][0]), st[i - 1][1] + t * (st[i][1] - st[i - 1][1])];
          pts.push(q); st.splice(i, 0, q); D = 0;
        } else D += d;
      }
    }
    while (pts.length < P_N) pts.push(pts[pts.length - 1].slice());
    return pts.slice(0, P_N);
  }
  function pNormalize(strokes) {
    var pts = pResample(strokes), minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, cx = 0, cy = 0;
    pts.forEach(function (p) { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); maxX = Math.max(maxX, p[0]); maxY = Math.max(maxY, p[1]); });
    var sc = Math.max(maxX - minX, maxY - minY) || 1;
    pts = pts.map(function (p) { return [(p[0] - minX) / sc, (p[1] - minY) / sc]; });
    pts.forEach(function (p) { cx += p[0]; cy += p[1]; });
    cx /= pts.length; cy /= pts.length;
    return pts.map(function (p) { return [p[0] - cx, p[1] - cy]; });
  }
  function pCloud(a, b, start) {
    var n = a.length, used = [], sum = 0, i = start;
    do {
      var best = 1e9, bj = -1;
      for (var j = 0; j < n; j++) if (!used[j]) { var d = Math.hypot(a[i][0] - b[j][0], a[i][1] - b[j][1]); if (d < best) { best = d; bj = j; } }
      used[bj] = true;
      sum += (1 - ((i - start + n) % n) / n) * best;
      i = (i + 1) % n;
    } while (i !== start);
    return sum;
  }
  function pDist(a, b) {
    var step = Math.floor(Math.pow(a.length, 0.5)), m = 1e9;
    for (var i = 0; i < a.length; i += step) m = Math.min(m, pCloud(a, b, i), pCloud(b, a, i));
    return m;
  }
  var DIGIT_CLOUDS = [];
  Object.keys(DIGIT_TPL).forEach(function (dg) {
    DIGIT_TPL[dg].forEach(function (t) {
      if (t === 'ring') {   // 8 con dos redondeles
        var c1 = [], c2 = [];
        for (var a = 0; a <= 24; a++) { var r = a / 24 * Math.PI * 2; c1.push([50 + 20 * Math.sin(r), 26 - 21 * Math.cos(r)]); c2.push([50 + 24 * Math.sin(r), 72 - 24 * Math.cos(r)]); }
        t = [c1, c2];
      }
      DIGIT_CLOUDS.push({ d: +dg, pts: pNormalize(t) });
    });
  });
  // devuelve { d: cifra más parecida, best: distancia, dist: {cifra: distancia} }
  function recognizeDigit(strokes) {
    var pts = pNormalize(strokes), dist = {};
    DIGIT_CLOUDS.forEach(function (c) { var x = pDist(pts, c.pts); if (dist[c.d] === undefined || x < dist[c.d]) dist[c.d] = x; });
    var best = null;
    Object.keys(dist).forEach(function (k) { if (best === null || dist[k] < dist[best]) best = k; });
    return { d: +best, best: dist[best], dist: dist };
  }

  var SIRENA_SVG = '<svg viewBox="0 0 100 150" aria-hidden="true"><path d="M30 34 Q28 10 50 10 Q72 10 70 34 Q74 60 66 72 L34 72 Q26 60 30 34 Z" fill="#7a3e12"/><path d="M38 52 Q50 58 62 52 L64 80 Q50 84 36 80 Z" fill="#f6c9a0"/><path d="M36 56 Q26 66 22 76" stroke="#f6c9a0" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M64 56 Q74 66 78 76" stroke="#f6c9a0" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="44" cy="64" r="5.5" fill="#fff0f5" stroke="#e8a0b8" stroke-width="1.5"/><circle cx="56" cy="64" r="5.5" fill="#fff0f5" stroke="#e8a0b8" stroke-width="1.5"/><path class="ch" d="M35 78 Q50 84 65 78 Q72 100 60 118 Q54 128 56 134 L44 134 Q46 124 42 116 Q30 100 35 78 Z" fill="#1e6fe0" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/><path class="ch" d="M50 130 Q34 128 24 142 Q38 146 50 138 Q62 146 76 142 Q66 128 50 130 Z" fill="#1e6fe0" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/><path d="M42 92 Q46 96 50 92 Q54 96 58 92 M44 104 Q48 108 52 104 Q55 108 58 104" stroke="rgba(255,255,255,.45)" stroke-width="1.6" fill="none"/><circle cx="50" cy="36" r="15" fill="#f6c9a0"/><path d="M35 32 Q38 18 50 18 Q62 18 65 32 Q58 24 50 25 Q42 24 35 32 Z" fill="#7a3e12"/><circle cx="44.5" cy="36" r="2.4" fill="#222"/><circle cx="55.5" cy="36" r="2.4" fill="#222"/><circle cx="45.3" cy="35.2" r=".8" fill="#fff"/><circle cx="56.3" cy="35.2" r=".8" fill="#fff"/><circle cx="41" cy="41" r="3" fill="#ff9aa8" opacity=".7"/><circle cx="59" cy="41" r="3" fill="#ff9aa8" opacity=".7"/><path d="M45 43 Q50 47 55 43" stroke="#8a3b2a" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="62" cy="22" r="4" fill="#fff" stroke="#e8a0b8" stroke-width="1.2"/></svg>';
  var UNI_SVG = '<svg viewBox="0 0 140 130" aria-hidden="true"><path d="M28 64 Q8 70 10 100 Q20 88 30 80 Z" fill="#fff" stroke="#c9c2d6" stroke-width="1.5"/><g class="ch" fill="#ff7eb6" stroke="rgba(0,0,0,.3)" stroke-width="1.5"><rect x="36" y="80" width="11" height="36" rx="5"/><rect x="54" y="82" width="11" height="34" rx="5"/><rect x="76" y="82" width="11" height="34" rx="5"/><rect x="92" y="80" width="11" height="36" rx="5"/><ellipse cx="68" cy="74" rx="42" ry="22"/><path d="M92 64 L100 30 Q104 20 116 22 L132 34 Q138 42 130 46 L116 46 L108 72 Z"/></g><g fill="#5a4a3a"><rect x="35" y="112" width="13" height="6" rx="2"/><rect x="53" y="112" width="13" height="6" rx="2"/><rect x="75" y="112" width="13" height="6" rx="2"/><rect x="91" y="112" width="13" height="6" rx="2"/></g><path d="M104 24 Q90 28 88 44 Q86 58 94 66 Q96 52 102 46 Q98 40 104 24 Z" fill="#fff" stroke="#c9c2d6" stroke-width="1.5"/><path d="M112 22 L122 0 L118 24 Z" fill="#ffd60a" stroke="#d4a900" stroke-width="1.2"/><path d="M108 20 L104 12 L112 18 Z" fill="#fff"/><circle cx="117" cy="32" r="2.8" fill="#222"/><circle cx="117.8" cy="31.2" r=".9" fill="#fff"/><circle cx="130" cy="41" r="1.4" fill="#5a4a3a"/><circle cx="121" cy="39" r="3" fill="#ff9aa8" opacity=".6"/></svg>';
  // [id, masculino, sílabas en plural, dibujo]
  var LC_KINDS = [
    { id: 'elfo', m: true, sils: ['EL', 'FOS'], art: function (hex, id) { return elfArt(hex, id); } },
    { id: 'sirena', m: false, sils: ['SI', 'RE', 'NAS'], art: function (hex) { return SIRENA_SVG.replace(/#1e6fe0/g, hex); } },
    { id: 'unicornio', m: true, sils: ['U', 'NI', 'COR', 'NIOS'], art: function (hex) { return UNI_SVG.replace(/#ff7eb6/g, hex); } }
  ];
  // [color, hex, plural masculino, plural femenino]
  var LC_COLORS = [['ROJO', '#e5383b', ['RO', 'JOS'], ['RO', 'JAS']], ['AZUL', '#1e6fe0', ['A', 'ZU', 'LES'], ['A', 'ZU', 'LES']],
                   ['VERDE', '#1f9d45', ['VER', 'DES'], ['VER', 'DES']], ['AMARILLO', '#ffd60a', ['A', 'MA', 'RI', 'LLOS'], ['A', 'MA', 'RI', 'LLAS']],
                   ['ROSA', '#ff7eb6', ['RO', 'SAS'], ['RO', 'SAS']], ['MORADO', '#8338c9', ['MO', 'RA', 'DOS'], ['MO', 'RA', 'DAS']]];
  LC_KINDS.forEach(function (k) {
    LC_COLORS.forEach(function (c) { CLIPS['lc-' + k.id + '-' + window.clipNorm(c[0])] = k.sils.join('').toLowerCase() + ' ' + (k.m ? c[2] : c[3]).join('').toLowerCase() + '.'; });
  });
  var elLCount = document.getElementById('lcount');
  var elLText = document.getElementById('lText');
  var elLScene = document.getElementById('lScene');
  var elLPad = document.getElementById('lPad');
  var elLCanvas = document.getElementById('lCanvas');
  var elLGuide = document.getElementById('lGuide');
  var elLSaid = document.getElementById('lSaid');
  var elLClear = document.getElementById('lClear');
  var lcR = null, lcTimers = [], lcIntro = false, lcLast = null, lcCheck = null;
  var lcStrokes = [], lcDrawing = null;
  function stopLCount() { lcTimers.forEach(clearTimeout); lcTimers = []; clearTimeout(lcCheck); lcR = null; elLCount.hidden = true; }
  function startLCount() { elLCount.hidden = false; lcIntro = true; lcRound(); }
  function lcRound() {
    lcTimers.forEach(clearTimeout); lcTimers = [];
    var kind, col;
    do { kind = pick(LC_KINDS); col = pick(LC_COLORS); } while (lcLast === kind.id + col[0]);
    lcLast = kind.id + col[0];
    var key = kind.sils.join('') + ' ' + (kind.m ? col[2] : col[3]).join('');
    var ans = 1 + randInt(5);
    var total = Math.min(9, Math.max(ans + 2, 6 + randInt(4)));
    var items = [];
    for (var k = 0; k < ans; k++) items.push({ kind: kind, col: col, good: true });
    // los otros: el mismo personaje de otro color, y otro personaje del mismo color (hay que leer las dos palabras)
    var others = [];
    LC_KINDS.forEach(function (kk) { LC_COLORS.forEach(function (cc) { if (kk !== kind || cc !== col) others.push({ kind: kk, col: cc }); }); });
    var sameKind = others.filter(function (o) { return o.kind === kind; }), sameCol = others.filter(function (o) { return o.col === col; });
    if (items.length < total) items.push(pick(sameKind));
    if (items.length < total) items.push(pick(sameCol));
    while (items.length < total) items.push(pick(pick([sameKind, sameCol, others])));
    lcR = { kind: kind, col: col, ans: ans, key: key, misses: 0, busy: false, clip: 'lc-' + kind.id + '-' + window.clipNorm(col[0]) };
    // la frase, por sílabas
    elLText.innerHTML = '';
    [kind.sils, kind.m ? col[2] : col[3]].forEach(function (sils, i) {
      var wd = document.createElement('span');
      wd.className = 'l-w' + (i ? ' l-col' : '');
      sils.forEach(function (sy) { var x = document.createElement('span'); x.className = 'qsyl'; x.textContent = sy; wd.appendChild(x); });
      elLText.appendChild(wd);
    });
    elLText.style.setProperty('--len', key.length + 4);
    bounce(elLText, 'lit');
    // los personajes, repartidos en una cuadrícula de 3 x 3 (algunos huecos vacíos)
    elLScene.innerHTML = '';
    var cells = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, items.length).sort(function (a, b) { return a - b; });
    shuffle(items).forEach(function (it, i) {
      var c = document.createElement('div');
      c.className = 'l-ch ' + it.kind.id;
      c.style.gridRow = (Math.floor(cells[i] / 3) + 1);
      c.style.gridColumn = (cells[i] % 3 + 1);
      c.style.animationDelay = (i * 60) + 'ms';
      c.innerHTML = it.kind.art(it.col[1], 'elfSt-l' + i);
      c.lcGood = !!it.good;
      elLScene.appendChild(c);
    });
    lcClearPad(true);
    if (lcIntro) { lcIntro = false; play([{ clip: 'lcount', pitch: 1, rate: 1 }]); }
  }
  // ---- el recuadro para escribir ----
  var lcCtx = null;
  function lcSize() {
    var r = elLCanvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!r.width) return;
    elLCanvas.width = Math.round(r.width * dpr); elLCanvas.height = Math.round(r.height * dpr);
    lcCtx = elLCanvas.getContext && elLCanvas.getContext('2d');
    lcRedraw();
  }
  function lcRedraw() {
    if (!lcCtx) return;
    var W = elLCanvas.width, H = elLCanvas.height, dpr = window.devicePixelRatio || 1;
    lcCtx.clearRect(0, 0, W, H);
    lcCtx.lineCap = lcCtx.lineJoin = 'round';
    lcCtx.strokeStyle = '#1e3a8a';
    lcCtx.lineWidth = Math.max(6 * dpr, Math.min(W, H) * 0.05);
    lcStrokes.forEach(function (st) {
      lcCtx.beginPath();
      st.forEach(function (p, i) { if (i) lcCtx.lineTo(p[0] * dpr, p[1] * dpr); else lcCtx.moveTo(p[0] * dpr, p[1] * dpr); });
      if (st.length === 1) lcCtx.lineTo(st[0][0] * dpr + 0.1, st[0][1] * dpr);
      lcCtx.stroke();
    });
  }
  function lcClearPad(newRound) {
    clearTimeout(lcCheck);
    lcStrokes = []; lcDrawing = null;
    elLSaid.textContent = ''; elLSaid.className = 'l-said';
    if (newRound) { elLGuide.textContent = ''; elLPad.classList.remove('guide'); }
    lcSize();
  }
  function lcPoint(e) { var r = elLCanvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  elLCanvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (!lcR || lcR.busy) return;
    unlockSound();
    clearTimeout(lcCheck);
    if (elLSaid.textContent) { lcStrokes = []; elLSaid.textContent = ''; elLSaid.className = 'l-said'; }
    if (!lcCtx) lcSize();
    try { elLCanvas.setPointerCapture(e.pointerId); } catch (err) {}
    lcDrawing = [lcPoint(e)];
    lcStrokes.push(lcDrawing);
    lcRedraw();
  });
  elLCanvas.addEventListener('pointermove', function (e) {
    if (!lcDrawing) return;
    e.preventDefault();
    lcDrawing.push(lcPoint(e));
    lcRedraw();
  });
  function lcUp() {
    if (!lcDrawing) return;
    lcDrawing = null;
    clearTimeout(lcCheck);
    lcCheck = setTimeout(lcJudge, 1300);   // cuando deja de escribir un momento, se mira
  }
  elLCanvas.addEventListener('pointerup', lcUp);
  elLCanvas.addEventListener('pointercancel', lcUp);
  elLClear.addEventListener('click', function () { unlockSound(); if (lcR && !lcR.busy) lcClearPad(false); });
  window.addEventListener('resize', function () { if (!elLCount.hidden) lcSize(); });
  function lcJudge() {
    var r = lcR;
    if (!r || r.busy || !lcStrokes.length) return;
    var ink = 0, minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    lcStrokes.forEach(function (st) { st.forEach(function (p, i) {
      if (i) ink += Math.hypot(p[0] - st[i - 1][0], p[1] - st[i - 1][1]);
      minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
    }); });
    var big = Math.max(maxX - minX, maxY - minY);
    var res = recognizeDigit(lcStrokes);
    var d = res.d;
    if (res.dist[r.ans] <= res.best * 1.15 + 0.03) d = r.ans;    // si se parece casi igual a la buena, vale
    if (big < 25 || ink < 30 || (d !== r.ans && res.best > 1.3)) {   // un puntito o un garabato
      play([{ clip: 'no-entiendo', pitch: 1, rate: 1 }]);
      lcStrokes = []; lcRedraw();
      return;
    }
    lcStrokes = []; lcRedraw();
    elLSaid.textContent = d;
    var ok = d === r.ans;
    elLSaid.className = 'l-said ' + (ok ? 'ok' : 'bad');
    var goods = Array.prototype.filter.call(elLScene.children, function (c) { return c.lcGood; });
    // contar los buenos: van saltando uno a uno, "uno, dos, tres..."
    function countList() {
      return goods.map(function (c, i) {
        return { clip: NUM_CLIP[i + 1], pitch: 1.05, rate: 1, onStart: function () { c.classList.add('yes'); bounce(c, 'hopc'); } };
      }).concat([{ clip: r.clip, pitch: 1, rate: 0.95 }]);
    }
    if (ok) {
      r.busy = true;
      record('count', r.key, r.misses === 0);
      var prize = addPoint();
      Array.prototype.forEach.call(elLScene.children, function (c) { if (!c.lcGood) c.classList.add('dim'); });
      var done = false;
      var next = function () {
        if (done || r !== lcR) return;
        done = true;
        if (prize) showReward(prize, function () { if (!elLCount.hidden) lcRound(); });
        else lcRound();
      };
      play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }].concat(countList()), function () { lcTimers.push(setTimeout(next, 900)); });
      lcTimers.push(setTimeout(next, 14000));
      return;
    }
    r.misses++;
    if (r.misses >= 2) {           // segunda vez: se enseña y se pasa a otra
      r.busy = true;
      record('count', r.key, false);
      elLGuide.textContent = r.ans; elLPad.classList.add('guide');
      play([{ clip: 'uy', pitch: 1.1, rate: 1 }], function () { lcTimers.push(setTimeout(function () { if (r === lcR) lcRound(); }, 1500)); });
      return;
    }
    // primera vez: se cuentan juntos y sale el número en gris para repasarlo
    r.busy = true;
    Array.prototype.forEach.call(elLScene.children, function (c) { if (!c.lcGood) c.classList.add('dim'); });
    play([{ clip: 'uy', pitch: 1.1, rate: 1 }].concat(countList()), function () {
      if (r !== lcR) return;
      r.busy = false;
      Array.prototype.forEach.call(elLScene.children, function (c) { c.classList.remove('dim'); });
      elLGuide.textContent = r.ans; elLPad.classList.add('guide');
      elLSaid.textContent = ''; elLSaid.className = 'l-said';
    });
  }
  document.getElementById('home17').addEventListener('click', goHome);

  // ---------- Frases con personajes: «Pinta lo que dice» y «Pon los que dice» ----------
  var KIND_SING = { elfo: ['EL', 'FO'], sirena: ['SI', 'RE', 'NA'], unicornio: ['U', 'NI', 'COR', 'NIO'] };
  var COL_SING = { ROJO: [['RO', 'JO'], ['RO', 'JA']], AZUL: [['A', 'ZUL'], ['A', 'ZUL']], VERDE: [['VER', 'DE'], ['VER', 'DE']],
                   AMARILLO: [['A', 'MA', 'RI', 'LLO'], ['A', 'MA', 'RI', 'LLA']], ROSA: [['RO', 'SA'], ['RO', 'SA']], MORADO: [['MO', 'RA', 'DO'], ['MO', 'RA', 'DA']] };
  var NUM_SILS = [null, null, ['DOS'], ['TRES'], ['CUA', 'TRO'], ['CIN', 'CO']];
  LC_KINDS.forEach(function (k) {
    LC_COLORS.forEach(function (c) {
      CLIPS['pc-' + k.id + '-' + window.clipNorm(c[0])] = (k.m ? 'un ' : 'una ') + KIND_SING[k.id].join('').toLowerCase() + ' ' + COL_SING[c[0]][k.m ? 0 : 1].join('').toLowerCase() + '.';
    });
  });
  // la frase por sílabas; cls: clase de cada palabra (número en rojo, color en azul)
  function phraseInto(el, words, cls) {
    el.innerHTML = '';
    var len = 0;
    words.forEach(function (sils, i) {
      var wd = document.createElement('span');
      wd.className = 'l-w' + (cls[i] ? ' ' + cls[i] : '');
      sils.forEach(function (sy) { var x = document.createElement('span'); x.className = 'qsyl'; x.textContent = sy; wd.appendChild(x); });
      el.appendChild(wd);
      len += sils.join('').length + sils.length * 0.3 + 1;
    });
    el.style.setProperty('--len', len + 2);
    bounce(el, 'lit');
  }
  function singPhrase(kind, col) {   // UN ELFO ROJO / UNA SIRENA ROJA
    return [kind.m ? ['UN'] : ['U', 'NA'], KIND_SING[kind.id], COL_SING[col[0]][kind.m ? 0 : 1]];
  }
  function pickKindCol(last) {
    var k, c;
    do { k = pick(LC_KINDS); c = pick(LC_COLORS); } while (last === k.id + c[0]);
    return [k, c];
  }

  // «Pinta lo que dice»: lee «UN UNICORNIO ROSA», elige el color y pinta ese personaje
  var elPaint = document.getElementById('paint');
  var elPText = document.getElementById('pText');
  var elPScene = document.getElementById('pScene');
  var elPPal = document.getElementById('pPal');
  var PAINT_BLANK = '#eef0f3';
  var pR = null, pTimers = [], pIntro = false, pLast = null;
  function stopPaint() { pTimers.forEach(clearTimeout); pTimers = []; pR = null; elPaint.hidden = true; }
  function startPaint() { elPaint.hidden = false; pIntro = true; paintRound(); }
  function paintRound() {
    pTimers.forEach(clearTimeout); pTimers = [];
    var kc = pickKindCol(pLast), kind = kc[0], col = kc[1];
    pLast = kind.id + col[0];
    pR = { kind: kind, col: col, sel: null, misses: 0, busy: false, clip: 'pc-' + kind.id + '-' + window.clipNorm(col[0]) };
    phraseInto(elPText, singPhrase(kind, col), ['', '', 'l-col']);
    elPScene.innerHTML = '';
    shuffle(LC_KINDS.slice()).forEach(function (k, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'p-ch';
      b.pKind = k;
      b.pId = 'elfSt-p' + i;
      b.innerHTML = k.art(PAINT_BLANK, b.pId);
      b.setAttribute('aria-label', k.id);
      b.style.animationDelay = (i * 80) + 'ms';
      b.addEventListener('click', function () {   // 1) se elige el personaje
        if (!pR || pR.busy) return;
        unlockSound();
        pR.sel = b;
        Array.prototype.forEach.call(elPScene.children, function (x) { x.classList.toggle('sel', x === b); });
        bounce(b, 'lit');
      });
      elPScene.appendChild(b);
    });
    elPPal.innerHTML = '';
    shuffle(LC_COLORS.slice()).forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'p-pot';
      b.pCol = c;
      b.setAttribute('aria-label', 'Pintura');
      b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + splatPath() + '" fill="' + c[1] + '" stroke="rgba(0,0,0,.2)" stroke-width="2"/></svg>';
      b.addEventListener('click', function () { paintPot(c, b); });   // 2) y luego su color
      elPPal.appendChild(b);
    });
    if (pIntro) { pIntro = false; play([{ clip: 'paint', pitch: 1, rate: 1 }]); }
  }
  function paintPot(c, pot) {
    var r = pR;
    if (!r || r.busy) return;
    unlockSound();
    bounce(pot, 'lit');
    if (!r.sel) { bounce(elPScene, 'nope'); play([{ clip: 'elige-personaje', pitch: 1, rate: 1 }]); return; }
    var b = r.sel;
    b.innerHTML = b.pKind.art(c[1], b.pId);
    bounce(b, 'lit');
    var ok = b.pKind === r.kind && c === r.col;
    if (!ok) {
      r.misses++;
      r.busy = true;
      b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
      play([{ clip: 'uy', pitch: 1.1, rate: 1 }]);
      pTimers.push(setTimeout(function () {     // la pintura se borra y vuelve a intentarlo
        if (r !== pR) return;
        b.innerHTML = b.pKind.art(PAINT_BLANK, b.pId);
        r.busy = false;
        if (r.misses >= 2) {                    // ayuda: brillan el personaje y el color buenos
          Array.prototype.forEach.call(elPScene.children, function (x) { if (x.pKind === r.kind) x.classList.add('hint'); });
          Array.prototype.forEach.call(elPPal.children, function (x) { if (x.pCol === r.col) x.classList.add('hint'); });
        }
      }, 1000));
      return;
    }
    r.busy = true;
    record('count', 'pinta: ' + elPText.textContent, r.misses === 0);
    var prize = addPoint();
    Array.prototype.forEach.call(elPScene.children, function (x) { x.classList.remove('hint', 'sel'); if (x !== b) x.classList.add('dim'); });
    b.classList.add('yes');
    var done = false;
    function next() {
      if (done || r !== pR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elPaint.hidden) paintRound(); });
      else paintRound();
    }
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: r.clip, pitch: 1, rate: 0.95 }], function () { pTimers.push(setTimeout(next, 800)); });
    pTimers.push(setTimeout(next, 7000));
  }
  document.getElementById('home18').addEventListener('click', goHome);

  // «Pon los que dice»: lee «TRES ELFOS VERDES» y pon justo esos en el escenario
  var elPlace = document.getElementById('place');
  var elNText = document.getElementById('nText');
  var elNStage = document.getElementById('nStage');
  var elNTray = document.getElementById('nTray');
  var elNOk = document.getElementById('nOk');
  var NPLACE_MAX = 10;
  var npR = null, npTimers = [], npIntro = false, npLastKC = null, npSeq = 0;
  function stopPlace() { npTimers.forEach(clearTimeout); npTimers = []; npR = null; elPlace.hidden = true; }
  function startPlace() { elPlace.hidden = false; npIntro = true; placeRound(); }
  function placeRound() {
    npTimers.forEach(clearTimeout); npTimers = [];
    var kc = pickKindCol(npLastKC), kind = kc[0], col = kc[1];
    npLastKC = kind.id + col[0];
    var n = 1 + randInt(5);
    var target = { kind: kind, col: col };
    npR = { target: target, n: n, misses: 0, busy: false,
           clip: n === 1 ? 'pc-' + kind.id + '-' + window.clipNorm(col[0]) : 'lc-' + kind.id + '-' + window.clipNorm(col[0]) };
    if (n === 1) phraseInto(elNText, singPhrase(kind, col), ['l-num', '', 'l-col']);
    else phraseInto(elNText, [NUM_SILS[n], kind.sils, kind.m ? col[2] : col[3]], ['l-num', '', 'l-col']);
    // la bandeja: el bueno, el mismo de otro color, otro del mismo color y uno más
    var opts = [target];
    function add(list) { list = shuffle(list.filter(function (o) { return !opts.some(function (x) { return x.kind === o.kind && x.col === o.col; }); })); if (list.length) opts.push(list[0]); }
    var all = [];
    LC_KINDS.forEach(function (k) { LC_COLORS.forEach(function (c) { all.push({ kind: k, col: c }); }); });
    add(all.filter(function (o) { return o.kind === kind; }));
    add(all.filter(function (o) { return o.col === col; }));
    add(all);
    elNTray.innerHTML = '';
    shuffle(opts).forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'np-opt';
      b.nOpt = o;
      b.innerHTML = o.kind.art(o.col[1], 'elfSt-t' + i);
      b.setAttribute('aria-label', 'Poner');
      b.addEventListener('click', function () { placeAdd(o); bounce(b, 'lit'); });
      elNTray.appendChild(b);
    });
    elNStage.innerHTML = '';
    if (npIntro) { npIntro = false; play([{ clip: 'place', pitch: 1, rate: 1 }]); }
  }
  function placeAdd(o) {
    var r = npR;
    if (!r || r.busy) return;
    unlockSound();
    if (elNStage.children.length >= NPLACE_MAX) { bounce(elNStage, 'nope'); return; }
    var c = document.createElement('button');
    c.type = 'button';
    c.className = 'np-ch';
    c.nOpt = o;
    c.innerHTML = o.kind.art(o.col[1], 'elfSt-s' + (npSeq++));
    c.setAttribute('aria-label', 'Quitar');
    c.addEventListener('click', function () {   // tocar uno del escenario lo quita
      if (!npR || npR.busy) return;
      c.remove();
      var k = elNStage.children.length;
      if (k) play([{ clip: NUM_CLIP[k], pitch: 1.05, rate: 1 }]);
    });
    elNStage.appendChild(c);
    play([{ clip: NUM_CLIP[elNStage.children.length], pitch: 1.05, rate: 1 }]);   // los va contando
  }
  function placeOk() {
    var r = npR;
    if (!r || r.busy) return;
    unlockSound();
    var items = Array.prototype.slice.call(elNStage.children);
    if (!items.length) { bounce(elNText, 'lit'); return; }
    var good = items.filter(function (c) { return c.nOpt.kind === r.target.kind && c.nOpt.col === r.target.col; });
    var bad = items.filter(function (c) { return good.indexOf(c) < 0; });
    if (bad.length || good.length !== r.n) {
      r.misses++;
      var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
      if (bad.length) {          // los que no son se sacuden y se van
        r.busy = true;
        bad.forEach(function (c) { c.classList.add('nope'); });
        npTimers.push(setTimeout(function () { if (r !== npR) return; bad.forEach(function (c) { c.remove(); }); r.busy = false; }, 800));
      } else {
        list.push({ clip: good.length < r.n ? 'pn-faltan' : 'pn-sobran', pitch: 1, rate: 1 });
        bounce(elNStage, 'nope');
      }
      if (r.misses >= 2) {       // ayuda: brilla el bueno de la bandeja
        Array.prototype.forEach.call(elNTray.children, function (b) { if (b.nOpt === r.target) b.classList.add('hint'); });
      }
      play(list);
      return;
    }
    r.busy = true;
    record('count', 'pon: ' + elNText.textContent, r.misses === 0);
    var prize = addPoint();
    var done = false;
    function next() {
      if (done || r !== npR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elPlace.hidden) placeRound(); });
      else placeRound();
    }
    // "¡Muy bien Inés! uno, dos, tres... elfos verdes."
    var list2 = [{ clip: 'muy-bien', pitch: 1.1, rate: 1 }];
    if (r.n > 1) good.forEach(function (c, i) { list2.push({ clip: NUM_CLIP[i + 1], pitch: 1.05, rate: 1, onStart: function () { c.classList.add('yes'); bounce(c, 'hopc'); } }); });
    else good[0].classList.add('yes');
    list2.push({ clip: r.clip, pitch: 1, rate: 0.95 });
    play(list2, function () { npTimers.push(setTimeout(next, 900)); });
    npTimers.push(setTimeout(next, 12000));
  }
  elNOk.addEventListener('click', placeOk);
  document.getElementById('home19').addEventListener('click', goHome);

  // ---------- «La carta a los Reyes»: lee la carta y mete en el saco justo los regalos que pide ----------
  // [id, emoji, sílabas singular, sílabas plural, masculino]
  var RG_ITEMS = [['oso', '🧸', ['O', 'SO'], ['O', 'SOS'], true], ['pelota', '⚽', ['PE', 'LO', 'TA'], ['PE', 'LO', 'TAS'], false],
                  ['coche', '🚗', ['CO', 'CHE'], ['CO', 'CHES'], true], ['tren', '🚂', ['TREN'], ['TRE', 'NES'], true],
                  ['muneca', '🪆', ['MU', 'ÑE', 'CA'], ['MU', 'ÑE', 'CAS'], false], ['tambor', '🥁', ['TAM', 'BOR'], ['TAM', 'BO', 'RES'], true],
                  ['cometa', '🪁', ['CO', 'ME', 'TA'], ['CO', 'ME', 'TAS'], false], ['barco', '⛵', ['BAR', 'CO'], ['BAR', 'COS'], true],
                  ['libro', '📕', ['LI', 'BRO'], ['LI', 'BROS'], true], ['guitarra', '🎸', ['GUI', 'TA', 'RRA'], ['GUI', 'TA', 'RRAS'], false],
                  ['patinete', '🛴', ['PA', 'TI', 'NE', 'TE'], ['PA', 'TI', 'NE', 'TES'], true], ['robot', '🤖', ['RO', 'BOT'], ['RO', 'BOTS'], true]]
    .map(function (x) { return { id: x[0], emoji: x[1], sg: x[2], pl: x[3], m: x[4] }; });
  var RG_NUMS = ['', 'dos', 'tres'];
  RG_ITEMS.forEach(function (it) {
    CLIPS['rg-' + it.id + '-1'] = (it.m ? 'un ' : 'una ') + it.sg.join('').toLowerCase();
    [2, 3].forEach(function (n) { CLIPS['rg-' + it.id + '-' + n] = RG_NUMS[n - 1] + ' ' + it.pl.join('').toLowerCase(); });
  });
  // globos de colores (nivel 4): el mismo regalo, pero hay que leer el color
  var RG_GLOBOS = LC_COLORS.map(function (c) {
    return { id: 'globo-' + window.clipNorm(c[0]), globo: c[1], sg: ['GLO', 'BO'], pl: ['GLO', 'BOS'], m: true, colSg: COL_SING[c[0]][0], colPl: c[2] };
  });
  RG_GLOBOS.forEach(function (it) {
    CLIPS['rg-' + it.id + '-1'] = 'un globo ' + it.colSg.join('').toLowerCase();
    [2, 3].forEach(function (n) { CLIPS['rg-' + it.id + '-' + n] = RG_NUMS[n - 1] + ' globos ' + it.colPl.join('').toLowerCase(); });
  });
  function rgArt(it) {
    if (it.globo) return '<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M30 66 Q26 80 32 90 Q36 96 30 100" stroke="#777" stroke-width="2" fill="none"/>' +
      '<ellipse cx="30" cy="34" rx="24" ry="30" fill="' + it.globo + '" stroke="rgba(0,0,0,.25)" stroke-width="2"/><path d="M26 64 L34 64 L30 70 Z" fill="' + it.globo + '"/>' +
      '<ellipse cx="21" cy="22" rx="5" ry="9" fill="#fff" opacity=".45"/></svg>';
    return '<span class="rg-emo">' + it.emoji + '</span>';
  }
  var elReyes = document.getElementById('reyes');
  var elRLetter = document.getElementById('rLetter');
  var elRText = document.getElementById('rText');
  var elRSack = document.getElementById('rSack');
  var elRTray = document.getElementById('rTray');
  var elROk = document.getElementById('rOk');
  var RG_KEY = 'sumas.reyes', RG_MAX_LVL = 4, RG_UP = 4;
  var rgLvl = { n: 1, streak: 0, bad: 0 };
  try { var rgSaved = JSON.parse(localStorage.getItem(RG_KEY)); if (rgSaved && rgSaved.n) rgLvl = rgSaved; } catch (e) {}
  function saveRgLvl() { try { localStorage.setItem(RG_KEY, JSON.stringify(rgLvl)); } catch (e) {} }
  var rgR = null, rgTimers = [], rgIntro = false, rgLast = '';
  function stopReyes() { rgTimers.forEach(clearTimeout); rgTimers = []; rgR = null; elReyes.hidden = true; }
  function startReyes() { elReyes.hidden = false; rgIntro = true; reyesRound(); }
  function reyesRound() {
    rgTimers.forEach(clearTimeout); rgTimers = [];
    var lvl = Math.max(1, Math.min(RG_MAX_LVL, rgLvl.n)), want, key;
    do {
      want = [];   // [{ it, n }]
      var its = shuffle(RG_ITEMS.slice());
      if (lvl === 1) want.push({ it: its[0], n: 1 });
      else if (lvl === 2) want.push({ it: its[0], n: 1 }, { it: its[1], n: 1 });
      else if (lvl === 3) {
        want.push({ it: its[0], n: 2 + randInt(2) });
        if (Math.random() < 0.6) want.push({ it: its[1], n: 1 + randInt(2) });
      } else {
        want.push({ it: pick(RG_GLOBOS), n: 1 + randInt(3) });
        if (Math.random() < 0.6) want.push({ it: its[0], n: 1 + randInt(2) });
      }
      key = want.map(function (w) { return w.it.id + w.n; }).join('+');
    } while (key === rgLast);
    rgLast = key;
    rgR = { want: want, misses: 0, busy: false, key: key };
    // la carta: QUIERO UNA PELOTA Y DOS COCHES
    var words = [[['QUIE', 'RO'], '']];
    want.forEach(function (w, i) {
      if (i) words.push([['Y'], '']);
      words.push([w.n === 1 ? (w.it.m ? ['UN'] : ['U', 'NA']) : w.n === 2 ? ['DOS'] : ['TRES'], 'l-num']);
      words.push([w.n === 1 ? w.it.sg : w.it.pl, '']);
      if (w.it.globo) words.push([w.n === 1 ? w.it.colSg : w.it.colPl, 'l-col']);
    });
    phraseInto(elRText, words.map(function (x) { return x[0]; }), words.map(function (x) { return x[1]; }));
    bounce(elRLetter, 'lit');
    // la mesa de los regalos: los que pide y otros
    var tray = want.map(function (w) { return w.it; });
    if (lvl === 4) shuffle(RG_GLOBOS.filter(function (g) { return tray.indexOf(g) < 0; })).slice(0, 2).forEach(function (g) { tray.push(g); });
    shuffle(RG_ITEMS.filter(function (x) { return tray.indexOf(x) < 0; })).slice(0, 6 - tray.length).forEach(function (x) { tray.push(x); });
    elRTray.innerHTML = '';
    shuffle(tray).forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'rg-opt';
      b.rgIt = it;
      b.innerHTML = rgArt(it);
      b.setAttribute('aria-label', 'Regalo');
      b.addEventListener('click', function () { reyesAdd(it); bounce(b, 'lit'); });
      elRTray.appendChild(b);
    });
    elRSack.innerHTML = '';
    elRSack.classList.remove('go');
    if (rgIntro) { rgIntro = false; play([{ clip: 'reyes', pitch: 1, rate: 1 }]); }
  }
  function reyesAdd(it) {
    var r = rgR;
    if (!r || r.busy) return;
    unlockSound();
    if (elRSack.children.length >= 10) { bounce(elRSack, 'nope'); return; }
    var c = document.createElement('button');
    c.type = 'button';
    c.className = 'rg-in';
    c.rgIt = it;
    c.innerHTML = rgArt(it);
    c.setAttribute('aria-label', 'Sacar');
    c.addEventListener('click', function () { if (rgR && !rgR.busy) c.remove(); });   // tocarlo lo saca del saco
    elRSack.appendChild(c);
  }
  function reyesOk() {
    var r = rgR;
    if (!r || r.busy) return;
    unlockSound();
    var inSack = Array.prototype.slice.call(elRSack.children);
    if (!inSack.length) { bounce(elRLetter, 'lit'); return; }
    var wanted = r.want.map(function (w) { return w.it; });
    var bad = inSack.filter(function (c) { return wanted.indexOf(c.rgIt) < 0; });
    var short = false, over = false;
    r.want.forEach(function (w) {
      var k = inSack.filter(function (c) { return c.rgIt === w.it; }).length;
      if (k < w.n) short = true;
      if (k > w.n) over = true;
    });
    if (bad.length || short || over) {
      r.misses++;
      var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
      if (bad.length) {             // los que no pide la carta se sacuden y vuelven a la mesa
        r.busy = true;
        bad.forEach(function (c) { c.classList.add('nope'); });
        rgTimers.push(setTimeout(function () { if (r !== rgR) return; bad.forEach(function (c) { c.remove(); }); r.busy = false; }, 800));
      } else {
        list.push({ clip: short && !over ? 'pn-faltan' : 'pn-sobran', pitch: 1, rate: 1 });
        bounce(elRSack, 'nope');
      }
      if (r.misses >= 2) {          // ayuda: brillan en la mesa los que pide, y se lee la carta
        Array.prototype.forEach.call(elRTray.children, function (b) { if (wanted.indexOf(b.rgIt) >= 0) b.classList.add('hint'); });
        list = list.concat(reyesRead());
      }
      play(list);
      return;
    }
    r.busy = true;
    record('count', 'reyes: ' + elRText.textContent, r.misses === 0);
    if (r.misses === 0) { rgLvl.bad = 0; if (++rgLvl.streak >= RG_UP && rgLvl.n < RG_MAX_LVL) { rgLvl.n++; rgLvl.streak = 0; } }
    else { rgLvl.streak = 0; if (++rgLvl.bad >= 2 && rgLvl.n > 1) { rgLvl.n--; rgLvl.bad = 0; } }
    saveRgLvl();
    var prize = addPoint();
    var done = false;
    function next() {
      if (done || r !== rgR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elReyes.hidden) reyesRound(); });
      else reyesRound();
    }
    // los camellos se llevan el saco mientras se lee la carta: "¡Muy bien Inés! Quiero una pelota y dos coches."
    elRSack.classList.add('go');
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }].concat(reyesRead()), function () { rgTimers.push(setTimeout(next, 1200)); });
    rgTimers.push(setTimeout(next, 14000));
  }
  function reyesRead() {
    var r = rgR, list = [{ clip: 'quiero', pitch: 1, rate: 0.95, onStart: function () { bounce(elRLetter, 'lit'); } }];
    r.want.forEach(function (w, i) {
      if (i) list.push({ clip: 'y', pitch: 1, rate: 0.95 });
      list.push({ clip: 'rg-' + w.it.id + '-' + w.n, pitch: 1, rate: 0.95 });
    });
    return list;
  }
  elROk.addEventListener('click', reyesOk);
  document.getElementById('home20').addEventListener('click', goHome);

  // ---------- «Decora el árbol»: lee «TRES BOLAS ROJAS» y ponlas en el árbol ----------
  var AR_ITEMS = [];
  LC_COLORS.filter(function (c) { return c[0] !== 'VERDE'; }).forEach(function (c) {   // verde no se vería en el árbol
    AR_ITEMS.push({ id: 'bola-' + window.clipNorm(c[0]), bola: c[1], where: 'tree', m: false, sg: ['BO', 'LA'], pl: ['BO', 'LAS'], colSg: COL_SING[c[0]][1], colPl: c[3] });
  });
  AR_ITEMS.push({ id: 'campana', emoji: '🔔', where: 'tree', m: false, sg: ['CAM', 'PA', 'NA'], pl: ['CAM', 'PA', 'NAS'] },
                { id: 'lazo', emoji: '🎀', where: 'tree', m: true, sg: ['LA', 'ZO'], pl: ['LA', 'ZOS'] },
                { id: 'vela', emoji: '🕯️', where: 'tree', m: false, sg: ['VE', 'LA'], pl: ['VE', 'LAS'] },
                { id: 'regalo', emoji: '🎁', where: 'floor', m: true, sg: ['RE', 'GA', 'LO'], pl: ['RE', 'GA', 'LOS'], extra: ['A', 'BA', 'JO'] },
                { id: 'estrella', emoji: '⭐', where: 'top', m: false, sg: ['ES', 'TRE', 'LLA'], pl: ['ES', 'TRE', 'LLAS'], extra: ['A', 'RRI', 'BA'] });
  AR_ITEMS.forEach(function (it) {
    for (var q = 1; q <= (it.where === 'top' ? 1 : 3); q++) {
      var noun = it.bola ? (q === 1 ? 'bola ' + it.colSg.join('') : 'bolas ' + it.colPl.join('')) : (q === 1 ? it.sg : it.pl).join('');
      CLIPS['ar-' + it.id + '-' + q] = (q === 1 ? (it.m ? 'un ' : 'una ') : RG_NUMS[q - 1] + ' ') + noun.toLowerCase() + (it.extra ? ' ' + it.extra.join('').toLowerCase() : '');
    }
  });
  // sitios del árbol (x, y en un cuadro de 100 x 120)
  var AR_SPOTS = { top: [[50, 6]], floor: [[16, 106], [30, 109], [70, 109], [84, 106]],
    tree: [[45, 27], [56, 29], [37, 44], [50, 46], [63, 43], [30, 60], [43, 62], [57, 61], [70, 59], [24, 77], [37, 80], [50, 82], [63, 80], [76, 77], [19, 90], [81, 90]] };
  function arArt(it) {
    if (it.bola) return '<svg viewBox="0 0 40 46" aria-hidden="true"><rect x="16" y="0" width="8" height="7" rx="1.5" fill="#c9a227"/>' +
      '<circle cx="20" cy="26" r="18" fill="' + it.bola + '" stroke="rgba(0,0,0,.25)" stroke-width="1.5"/><ellipse cx="13" cy="19" rx="4" ry="6" fill="#fff" opacity=".5"/></svg>';
    return '<span class="ar-emo">' + it.emoji + '</span>';
  }
  var elArbol = document.getElementById('arbol');
  var elAText = document.getElementById('aText');
  var elATree = document.getElementById('aTree');
  var elATray = document.getElementById('aTray');
  var elAOk = document.getElementById('aOk');
  var AR_KEY = 'sumas.arbol', AR_MAX_LVL = 3, AR_UP = 4;
  var arLvl = { n: 1, streak: 0, bad: 0 };
  try { var arSaved = JSON.parse(localStorage.getItem(AR_KEY)); if (arSaved && arSaved.n) arLvl = arSaved; } catch (e) {}
  function saveArLvl() { try { localStorage.setItem(AR_KEY, JSON.stringify(arLvl)); } catch (e) {} }
  var arR = null, arTimers = [], arIntro = false, arLast = '', arUsed = { top: {}, floor: {}, tree: {} };
  function stopArbol() { arTimers.forEach(clearTimeout); arTimers = []; arR = null; elArbol.hidden = true; }
  function arClearTree() {
    Array.prototype.slice.call(elATree.querySelectorAll('.ar-orn')).forEach(function (o) { o.remove(); });
    arUsed = { top: {}, floor: {}, tree: {} };
  }
  function startArbol() { elArbol.hidden = false; arIntro = true; arClearTree(); arbolRound(); }
  function arFree(where) { return AR_SPOTS[where].filter(function (sp, i) { return !arUsed[where][i]; }).length; }
  function arbolRound() {
    arTimers.forEach(clearTimeout); arTimers = [];
    elATree.classList.remove('shine');
    if (arFree('tree') < 4) {   // árbol lleno: se celebra y se empieza otro
      elATree.classList.add('shine');
      play([{ clip: 'arbol-lleno', pitch: 1.05, rate: 1 }]);
      arTimers.push(setTimeout(function () { if (elArbol.hidden) return; arClearTree(); arbolRound(); }, 3200));
      arR = null;
      return;
    }
    var lvl = Math.max(1, Math.min(AR_MAX_LVL, arLvl.n)), want, key, tries = 0;
    do {
      want = [];
      var pool = AR_ITEMS.filter(function (it) {
        if (it.where === 'top') return arFree('top') > 0;
        if (it.where === 'floor') return arFree('floor') >= 1;
        return lvl > 1 || !it.bola || it.id === 'bola-rojo' || Math.random() < 0.5;
      });
      var nReq = lvl === 3 ? 2 : 1, its = shuffle(pool);
      for (var k = 0; k < nReq && k < its.length; k++) {
        var it = its[k];
        var maxN = it.where === 'top' ? 1 : it.where === 'floor' ? Math.min(3, arFree('floor')) : (lvl === 1 ? 2 : 3);
        want.push({ it: it, n: 1 + randInt(maxN) });
      }
      var needTree = want.reduce(function (a, w) { return a + (w.it.where === 'tree' ? w.n : 0); }, 0);
      key = want.map(function (w) { return w.it.id + w.n; }).join('+');
      tries++;
    } while ((key === arLast || needTree > arFree('tree')) && tries < 30);
    arLast = key;
    arR = { want: want, misses: 0, busy: false };
    var words = [];
    want.forEach(function (w, i) {
      if (i) words.push([['Y'], '']);
      words.push([w.n === 1 ? (w.it.m ? ['UN'] : ['U', 'NA']) : w.n === 2 ? ['DOS'] : ['TRES'], 'l-num']);
      words.push([w.n === 1 ? w.it.sg : w.it.pl, '']);
      if (w.it.bola) words.push([w.n === 1 ? w.it.colSg : w.it.colPl, 'l-col']);
      if (w.it.extra) words.push([w.it.extra, 'l-col']);
    });
    phraseInto(elAText, words.map(function (x) { return x[0]; }), words.map(function (x) { return x[1]; }));
    // la caja de adornos: los que pide y otros parecidos
    var tray = want.map(function (w) { return w.it; });
    var others = shuffle(AR_ITEMS.filter(function (x) { return tray.indexOf(x) < 0 && (x.where !== 'top' || arFree('top')); }));
    if (tray.some(function (x) { return x.bola; })) others.sort(function (a, b) { return (b.bola ? 1 : 0) - (a.bola ? 1 : 0); });
    others.slice(0, 6 - tray.length).forEach(function (x) { tray.push(x); });
    elATray.innerHTML = '';
    shuffle(tray).forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ar-opt';
      b.arIt = it;
      b.innerHTML = arArt(it);
      b.setAttribute('aria-label', 'Adorno');
      b.addEventListener('click', function () { arbolAdd(it); bounce(b, 'lit'); });
      elATray.appendChild(b);
    });
    if (arIntro) { arIntro = false; play([{ clip: 'arbol', pitch: 1, rate: 1 }]); }
  }
  function arbolAdd(it) {
    var r = arR;
    if (!r || r.busy) return;
    unlockSound();
    var spots = AR_SPOTS[it.where], free = [];
    spots.forEach(function (sp, i) { if (!arUsed[it.where][i]) free.push(i); });
    if (!free.length) { bounce(elATree, 'nope'); return; }
    var i = it.where === 'tree' ? pick(free) : free[0];
    arUsed[it.where][i] = true;
    var o = document.createElement('button');
    o.type = 'button';
    o.className = 'ar-orn ' + it.where;
    o.arIt = it;
    o.style.left = spots[i][0] + '%';
    o.style.top = (spots[i][1] / 120 * 100) + '%';
    o.innerHTML = arArt(it);
    o.setAttribute('aria-label', 'Quitar');
    o.addEventListener('click', function () {   // tocar uno nuevo lo quita
      if (!arR || arR.busy || o.classList.contains('fixed')) return;
      arUsed[it.where][i] = false;
      o.remove();
    });
    o.arFreeSpot = function () { arUsed[it.where][i] = false; };
    elATree.appendChild(o);
  }
  function arbolOk() {
    var r = arR;
    if (!r || r.busy) return;
    unlockSound();
    var mine = Array.prototype.slice.call(elATree.querySelectorAll('.ar-orn:not(.fixed)'));
    if (!mine.length) { bounce(elAText, 'lit'); return; }
    var wanted = r.want.map(function (w) { return w.it; });
    var bad = mine.filter(function (c) { return wanted.indexOf(c.arIt) < 0; });
    var short = false, over = false;
    r.want.forEach(function (w) {
      var k = mine.filter(function (c) { return c.arIt === w.it; }).length;
      if (k < w.n) short = true;
      if (k > w.n) over = true;
    });
    if (bad.length || short || over) {
      r.misses++;
      var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
      if (bad.length) {
        r.busy = true;
        bad.forEach(function (c) { c.classList.add('nope'); });
        arTimers.push(setTimeout(function () { if (r !== arR) return; bad.forEach(function (c) { c.arFreeSpot(); c.remove(); }); r.busy = false; }, 800));
      } else {
        list.push({ clip: short && !over ? 'pn-faltan' : 'pn-sobran', pitch: 1, rate: 1 });
        bounce(elATree, 'nope');
      }
      if (r.misses >= 2) {
        Array.prototype.forEach.call(elATray.children, function (b) { if (wanted.indexOf(b.arIt) >= 0) b.classList.add('hint'); });
        list = list.concat(arbolRead());
      }
      play(list);
      return;
    }
    r.busy = true;
    record('count', 'árbol: ' + elAText.textContent, r.misses === 0);
    if (r.misses === 0) { arLvl.bad = 0; if (++arLvl.streak >= AR_UP && arLvl.n < AR_MAX_LVL) { arLvl.n++; arLvl.streak = 0; } }
    else { arLvl.streak = 0; if (++arLvl.bad >= 2 && arLvl.n > 1) { arLvl.n--; arLvl.bad = 0; } }
    saveArLvl();
    var prize = addPoint();
    mine.forEach(function (c) { c.classList.add('fixed'); });   // se quedan puestos para siempre (hasta que se llena)
    elATree.classList.add('shine');                              // y el árbol se enciende
    var done = false;
    function next() {
      if (done || r !== arR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elArbol.hidden) arbolRound(); });
      else arbolRound();
    }
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }].concat(arbolRead()), function () { arTimers.push(setTimeout(next, 1500)); });
    arTimers.push(setTimeout(next, 12000));
  }
  function arbolRead() {
    var list = [];
    arR.want.forEach(function (w, i) {
      if (i) list.push({ clip: 'y', pitch: 1, rate: 0.95 });
      list.push({ clip: 'ar-' + w.it.id + '-' + w.n, pitch: 1, rate: 0.95, onStart: function () { bounce(elAText, 'lit'); } });
    });
    return list;
  }
  elAOk.addEventListener('click', arbolOk);
  document.getElementById('home21').addEventListener('click', goHome);

  // ---------- «¿Dónde está el elfo?»: lee «EL ELFO ESTÁ DEBAJO DE LA MESA» y toca ese sitio ----------
  var DN_POS = { encima: [['EN', 'CI', 'MA']], debajo: [['DE', 'BA', 'JO']], dentro: [['DEN', 'TRO']], lado: [['AL'], ['LA', 'DO']] };
  var DN_OBJ = { arbol: [['ÁR', 'BOL'], true], chimenea: [['CHI', 'ME', 'NE', 'A'], false], caja: [['CA', 'JA'], false],
                 mesa: [['ME', 'SA'], false], sofa: [['SO', 'FÁ'], true] };
  // sitio: [objeto, posición, x, y (los pies del elfo, en un salón de 200 x 90), nivel]
  var DN_SPOTS = [['arbol', 'encima', 24, 17, 1], ['chimenea', 'encima', 76, 31, 1], ['mesa', 'encima', 142, 46, 1], ['sofa', 'encima', 180, 50, 1],
                  ['arbol', 'debajo', 24, 74, 2], ['mesa', 'debajo', 142, 66, 2],
                  ['chimenea', 'dentro', 76, 64, 3], ['caja', 'dentro', 110, 61, 3], ['arbol', 'lado', 48, 67, 3], ['caja', 'lado', 95, 70, 3]]
    .map(function (x) { return { obj: x[0], pos: x[1], x: x[2], y: x[3], lvl: x[4], clip: 'dn-' + x[0] + '-' + x[1] }; });
  DN_SPOTS.forEach(function (sp) {
    CLIPS[sp.clip] = 'El elfo está ' + (sp.pos === 'lado' ? 'al lado' : sp.pos) + ' ' + (DN_OBJ[sp.obj][1] ? 'del ' : 'de la ') +
      DN_OBJ[sp.obj][0].join('').toLowerCase() + '.';
  });
  var elDonde = document.getElementById('donde');
  var elDText = document.getElementById('dText');
  var elDRoom = document.getElementById('dRoom');
  var elDElf = document.getElementById('dElf');
  var elDSpots = document.getElementById('dSpots');
  elDElf.innerHTML = ELF_SVG.replace(/elfSt/g, 'elfStD');
  var DN_KEY = 'sumas.donde', DN_MAX_LVL = 3, DN_UP = 4;
  var dnLvl = { n: 1, streak: 0, bad: 0 };
  try { var dnSaved = JSON.parse(localStorage.getItem(DN_KEY)); if (dnSaved && dnSaved.n) dnLvl = dnSaved; } catch (e) {}
  function saveDnLvl() { try { localStorage.setItem(DN_KEY, JSON.stringify(dnLvl)); } catch (e) {} }
  var dnR = null, dnTimers = [], dnIntro = false, dnLast = null, dnAt = null;
  function stopDonde() { dnTimers.forEach(clearTimeout); dnTimers = []; dnR = null; elDonde.hidden = true; }
  function startDonde() { elDonde.hidden = false; dnIntro = true; dnAt = null; dondeRound(); }
  function dnMoveElf(sp) {   // el elfo salta a ese sitio (x, y son los pies)
    dnAt = sp;
    var h = 16;
    elDElf.style.left = (sp.x / 200 * 100) + '%';
    elDElf.style.top = ((sp.y - h) / 90 * 100) + '%';
    elDElf.classList.toggle('inside', sp.pos === 'dentro');
    bounce(elDElf, 'jump');
  }
  function dondeRound() {
    dnTimers.forEach(clearTimeout); dnTimers = [];
    var lvl = Math.max(1, Math.min(DN_MAX_LVL, dnLvl.n));
    var avail = DN_SPOTS.filter(function (sp) { return sp.lvl <= lvl; });
    // en los niveles 2 y 3, la mitad de las veces sale uno de los sitios nuevos
    var fresh = avail.filter(function (sp) { return sp.lvl === lvl; });
    var target;
    do { target = lvl > 1 && Math.random() < 0.5 ? pick(fresh) : pick(avail); } while ((target === dnLast || target === dnAt) && avail.length > 2);
    dnLast = target;
    dnR = { target: target, misses: 0, busy: false };
    var o = DN_OBJ[target.obj];
    var words = [[['EL'], ''], [['EL', 'FO'], ''], [['ES', 'TÁ'], '']];
    DN_POS[target.pos].forEach(function (w) { words.push([w, 'l-num']); });
    if (o[1]) words.push([['DEL'], '']); else { words.push([['DE'], '']); words.push([['LA'], '']); }
    words.push([o[0], 'l-col']);
    phraseInto(elDText, words.map(function (x) { return x[0]; }), words.map(function (x) { return x[1]; }));
    // el elfo empieza en otro sitio, y se ven todos los sitios posibles
    if (!dnAt || dnAt === target) dnMoveElf(pick(avail.filter(function (sp) { return sp !== target; })));
    elDSpots.innerHTML = '';
    avail.forEach(function (sp) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'dn-spot';
      b.dnSp = sp;
      b.style.left = (sp.x / 200 * 100) + '%';
      b.style.top = ((sp.y - 7) / 90 * 100) + '%';
      b.setAttribute('aria-label', sp.pos + ' ' + sp.obj);
      b.addEventListener('click', function () { dondeTap(b); });
      elDSpots.appendChild(b);
    });
    if (dnIntro) { dnIntro = false; play([{ clip: 'donde', pitch: 1, rate: 1 }]); }
  }
  function dondeTap(b) {
    var r = dnR;
    if (!r || r.busy) return;
    unlockSound();
    dnMoveElf(b.dnSp);
    if (b.dnSp !== r.target) {
      r.misses++;
      b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
      var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
      if (r.misses >= 2) {        // ayuda: brilla el sitio bueno y se lee la frase
        Array.prototype.forEach.call(elDSpots.children, function (x) { if (x.dnSp === r.target) x.classList.add('hint'); });
        list.push({ clip: r.target.clip, pitch: 1, rate: 0.95 });
      }
      play(list);
      return;
    }
    r.busy = true;
    record('count', 'dónde: ' + elDText.textContent, r.misses === 0);
    if (r.misses === 0) { dnLvl.bad = 0; if (++dnLvl.streak >= DN_UP && dnLvl.n < DN_MAX_LVL) { dnLvl.n++; dnLvl.streak = 0; } }
    else { dnLvl.streak = 0; if (++dnLvl.bad >= 2 && dnLvl.n > 1) { dnLvl.n--; dnLvl.bad = 0; } }
    saveDnLvl();
    var prize = addPoint();
    b.classList.remove('hint'); b.classList.add('yes');
    elDElf.classList.add('happy');
    var done = false;
    function next() {
      if (done || r !== dnR) return;
      done = true;
      elDElf.classList.remove('happy');
      if (prize) showReward(prize, function () { if (!elDonde.hidden) dondeRound(); });
      else dondeRound();
    }
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: r.target.clip, pitch: 1, rate: 0.95 }], function () { dnTimers.push(setTimeout(next, 900)); });
    dnTimers.push(setTimeout(next, 9000));
  }
  document.getElementById('home22').addEventListener('click', goHome);

  // ---------- «Escribe tu carta»: oye el regalo y escribe la palabra entera, una letra en cada recuadro ----------
  var elCarta = document.getElementById('tcarta');
  var elCPic = document.getElementById('cPic');
  var elCArt = document.getElementById('cArt');
  var elCWord = document.getElementById('cWord');
  var elCLetter = document.getElementById('cLetter');
  var elCPad = document.getElementById('cPad');
  var elCBoxes = document.getElementById('cBoxes');
  var elCCanvas = document.getElementById('cCanvas');
  var elCClear = document.getElementById('cClear');
  var elCOk = document.getElementById('cOk');
  var cwR = null, cwTimers = [], cwIntro = false, cwCtx = null, cwGeo = null, cwInk = null;
  function stopCarta() { cwTimers.forEach(clearTimeout); cwTimers = []; cwR = null; elCarta.hidden = true; }
  function startCarta() { elCarta.hidden = false; cwIntro = true; cartaRound(); }
  function cartaList() {   // nivel 1: 3-4 letras; 2: 5 letras; 3: 6 o más
    var lv = Math.max(1, Math.min(3, carta.lvl));
    return CARTA_WORDS.filter(function (w) { var n = w.text.length; return lv === 1 ? n <= 4 : lv === 2 ? n === 5 : n >= 6; });
  }
  function cartaRound() {
    cwTimers.forEach(clearTimeout); cwTimers = [];
    var list = cartaList(), w;
    do { w = pickReview(list, 'write', function (x) { return 'carta: ' + x.text; }); } while (cwR && w === cwR.w && list.length > 1);
    cwR = { w: w, boxes: w.text.split('').map(function () { return { ink: [], ok: false, miss: 0 }; }), tries: 0, hinted: false, busy: false };
    elCPic.textContent = w.emoji;
    elCArt.textContent = 'QUIERO ' + w.art;
    elCLetter.classList.remove('sent');
    elCWord.innerHTML = '';
    w.text.split('').forEach(function () { var x = document.createElement('span'); x.className = 'cw-slot'; x.textContent = ' '; elCWord.appendChild(x); });
    elCBoxes.innerHTML = '';
    w.text.split('').forEach(function (l, i) {
      var b = document.createElement('div');
      b.className = 'cw-box';
      var hint = document.createElement('span');
      hint.className = 'cw-hint';
      hint.textContent = w.show.charAt(i);
      b.appendChild(hint);
      elCBoxes.appendChild(b);
    });
    cwLayout();
    var said = [];
    if (cwIntro) { cwIntro = false; said.push({ clip: 'tcarta', pitch: 1, rate: 1 }); }
    said.push({ clip: w.clip, pitch: 1, rate: 0.85 });
    play(said);
  }
  // recuadros: tan grandes como quepan, en una fila
  function cwLayout() {
    if (!cwR) return;
    var r = elCPad.getBoundingClientRect(), n = cwR.w.text.length, dpr = window.devicePixelRatio || 1;
    var gap = 8, side = Math.max(10, Math.min((r.width - gap * (n + 1)) / n, r.height * 0.86));
    var x0 = (r.width - (side * n + gap * (n - 1))) / 2, y0 = (r.height - side) / 2;
    cwGeo = { x0: x0, y0: y0, side: side, gap: gap, w: r.width, h: r.height };
    Array.prototype.forEach.call(elCBoxes.children, function (b, i) {
      b.style.left = (x0 + i * (side + gap)) + 'px'; b.style.top = y0 + 'px';
      b.style.width = b.style.height = side + 'px';
      b.style.fontSize = (side * 0.8) + 'px';
    });
    elCCanvas.width = Math.round(r.width * dpr); elCCanvas.height = Math.round(r.height * dpr);
    cwCtx = elCCanvas.getContext && elCCanvas.getContext('2d');
    cwDraw();
  }
  function cwDraw() {
    if (!cwCtx || !cwR) return;
    var dpr = window.devicePixelRatio || 1;
    cwCtx.clearRect(0, 0, elCCanvas.width, elCCanvas.height);
    cwCtx.lineCap = cwCtx.lineJoin = 'round';
    cwCtx.lineWidth = Math.max(5, cwGeo.side * 0.07) * dpr;
    function stroke(st, color) {
      cwCtx.strokeStyle = color;
      cwCtx.beginPath();
      st.forEach(function (p, i) { if (i) cwCtx.lineTo(p[0] * dpr, p[1] * dpr); else cwCtx.moveTo(p[0] * dpr, p[1] * dpr); });
      if (st.length === 1) cwCtx.lineTo(st[0][0] * dpr + 0.1, st[0][1] * dpr);
      cwCtx.stroke();
    }
    cwR.boxes.forEach(function (b) { b.ink.forEach(function (st) { stroke(st, b.ok ? '#1f9d45' : '#1e3a8a'); }); });
    if (cwInk) stroke(cwInk, '#1e3a8a');
  }
  function cwPoint(e) { var r = elCCanvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  elCCanvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    if (!cwR || cwR.busy) return;
    unlockSound();
    if (!cwCtx) cwLayout();
    try { elCCanvas.setPointerCapture(e.pointerId); } catch (err) {}
    cwInk = [cwPoint(e)];
    cwDraw();
  });
  elCCanvas.addEventListener('pointermove', function (e) {
    if (!cwInk) return;
    e.preventDefault();
    var q = cwPoint(e), last = cwInk[cwInk.length - 1];
    if (Math.hypot(q[0] - last[0], q[1] - last[1]) > 1) cwInk.push(q);
    cwDraw();
  });
  function cwUp() {
    if (!cwInk || !cwR) { cwInk = null; return; }
    var st = cwInk; cwInk = null;
    // el trazo va al recuadro donde está su centro
    var cx = 0; st.forEach(function (p) { cx += p[0]; }); cx /= st.length;
    var i = Math.floor((cx - cwGeo.x0 + cwGeo.gap / 2) / (cwGeo.side + cwGeo.gap));
    i = Math.max(0, Math.min(cwR.boxes.length - 1, i));
    if (!cwR.boxes[i].ok) cwR.boxes[i].ink.push(st);
    cwDraw();
  }
  elCCanvas.addEventListener('pointerup', cwUp);
  elCCanvas.addEventListener('pointercancel', cwUp);
  window.addEventListener('resize', function () { if (!elCarta.hidden && cwR) {
    // los trazos se guardan en píxeles: al girar el móvil se borran los que no están bien
    cwR.boxes.forEach(function (b) { if (!b.ok) b.ink = []; });
    var old = cwGeo; cwLayout();
    if (old) cwR.boxes.forEach(function (b, i) { if (b.ok) b.ink = b.ink.map(function (st) { return st.map(function (p) {
      var ox = old.x0 + i * (old.side + old.gap), nx = cwGeo.x0 + i * (cwGeo.side + cwGeo.gap), k = cwGeo.side / old.side;
      return [nx + (p[0] - ox) * k, cwGeo.y0 + (p[1] - old.y0) * k]; }); }); });
    cwDraw();
  } });
  elCClear.addEventListener('click', function () { unlockSound(); if (!cwR || cwR.busy) return; cwR.boxes.forEach(function (b) { if (!b.ok) b.ink = []; }); cwDraw(); });
  elCPic.addEventListener('click', function () { unlockSound(); if (cwR) { bounce(elCPic, 'lit'); play([{ clip: cwR.w.clip, pitch: 1, rate: 0.8 }]); } });
  // ¿es esa letra? (igual que al escribir sin guía en el Dictado)
  function judgeBox(box, i, letter) {
    var pts = [], ox = cwGeo.x0 + i * (cwGeo.side + cwGeo.gap), k = 100 / cwGeo.side;
    box.ink.forEach(function (st) { st.forEach(function (p) { pts.push([(p[0] - ox) * k, (p[1] - cwGeo.y0) * k]); }); });
    if (pts.length < 4) return false;
    var bi = bbox(pts);
    if (Math.max(bi[3] - bi[1], bi[2] - bi[0]) < 12) return false;
    if (pts.length > 160) { var step = pts.length / 160, red = []; for (var q = 0; q < 160; q++) red.push(pts[Math.floor(q * step)]); pts = red; }
    function score(l) { return Math.min.apply(null, TPL[l].map(function (t) { return shapeScore(pts, t); })); }
    var own = score(letter), best = Infinity;
    Object.keys(TPL).forEach(function (l) { if (l !== letter) best = Math.min(best, score(l)); });
    return own <= FREE_MAX && own <= best * FREE_RATIO;
  }
  function cartaOk() {
    var r = cwR;
    if (!r || r.busy) return;
    unlockSound();
    if (!r.boxes.some(function (b) { return b.ink.length && !b.ok; }) && !r.boxes.every(function (b) { return b.ok; })) {
      bounce(elCBoxes, 'nope'); play([{ clip: r.w.clip, pitch: 1, rate: 0.85 }]); return;   // aún no ha escrito nada
    }
    r.tries++;
    var bad = [];
    r.boxes.forEach(function (b, i) {
      if (b.ok) return;
      if (judgeBox(b, i, r.w.text.charAt(i))) {
        b.ok = true;
        elCWord.children[i].textContent = r.w.show.charAt(i);   // la letra pasa a la carta
        bounce(elCWord.children[i], 'lit');
        elCBoxes.children[i].className = 'cw-box ok';
      } else {
        b.miss++; b.ink = []; bad.push(i);
        var el = elCBoxes.children[i];
        el.className = 'cw-box bad' + (b.miss >= 2 ? ' hint' : '');   // a la segunda, la letra en gris para repasarla
        if (b.miss >= 2) r.hinted = true;
      }
    });
    cwDraw();
    if (bad.length) {
      // "¡Casi!" y otra vez la palabra; las letras buenas se quedan
      play([{ clip: 'uy', pitch: 1.1, rate: 1 }, { clip: r.w.clip, pitch: 1, rate: 0.8 }]);
      return;
    }
    r.busy = true;
    var clean = r.tries === 1;
    record('write', 'carta: ' + r.w.text, clean);
    if (clean) { carta.good++; carta.bad = 0; } else if (r.hinted) { carta.bad++; carta.good = 0; } else carta.good = 0;
    if (carta.good >= 3 && carta.lvl < 3) { carta.lvl++; carta.good = 0; }
    if (carta.bad >= 3 && carta.lvl > 1) { carta.lvl--; carta.bad = 0; }
    saveCarta();
    var prize = addPoint();
    elCLetter.classList.add('sent');      // la carta se va volando a los Reyes
    var done = false;
    function next() {
      if (done || r !== cwR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elCarta.hidden) cartaRound(); });
      else cartaRound();
    }
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: r.w.end, pitch: 1, rate: 0.95 }], function () { cwTimers.push(setTimeout(next, 2200)); });
    cwTimers.push(setTimeout(next, 10000));
  }
  elCOk.addEventListener('click', cartaOk);
  document.getElementById('home23').addEventListener('click', goHome);

  // ---------- «Mamá letra y su bebé»: la mayúscula (mamá) busca su minúscula (bebé) ----------
  // niveles: 1) iguales pero pequeñas, 2) cambian bastante, 3) las que más se confunden
  var BB_LEVELS = [['C', 'O', 'S', 'V', 'X', 'Z', 'U', 'K', 'P', 'W'], ['A', 'E', 'M', 'N', 'R', 'T', 'L', 'I'], ['B', 'D', 'Q', 'G', 'H', 'Ñ', 'Y', 'F', 'J']];
  // bebés falsos parecidos a la buena (nunca la l con la I: en muchas letras se ven iguales)
  var BB_LIKE = { a: 'oed', b: 'dph', c: 'oes', d: 'bpq', e: 'aco', f: 'tjl', g: 'qyj', h: 'nbk', i: 'jtf', j: 'igy', k: 'hxy', l: 'tfj', m: 'nwu',
                  n: 'muh', 'ñ': 'nmh', o: 'cae', p: 'qbd', q: 'pgd', r: 'nvt', s: 'zce', t: 'flj', u: 'nvm', v: 'uyw', w: 'mvu', x: 'zkv', y: 'gvj', z: 'sxn' };
  CLIPS['bebes'] = 'Cada letra mamá tiene un bebé pequeñito. ¡Busca el bebé!';
  LETRAS.k = 'ka'; LETRAS.q = 'cu'; LETRAS.w = 'uve doble'; LETRAS.x = 'equis';
  ['K', 'Q', 'W', 'X'].forEach(function (l) { CLIPS[window.letraClip(l)] = 'La ' + LETRAS[l.toLowerCase()] + '.'; });
  BB_LEVELS.forEach(function (g) { g.forEach(function (L) {
    CLIPS['bb-' + window.clipNorm(L)] = '¿Dónde está el bebé de la ' + (LETRAS[L.toLowerCase()] || L.toLowerCase()) + '?';
  }); });
  var BB_KEY = 'sumas.bebes', BB_UP = 8;
  var bbLvl = { n: 1, hits: 0 };
  try { var bbSaved = JSON.parse(localStorage.getItem(BB_KEY)); if (bbSaved && bbSaved.n) bbLvl = bbSaved; } catch (e) {}
  function saveBbLvl() { try { localStorage.setItem(BB_KEY, JSON.stringify(bbLvl)); } catch (e) {} }
  var elBebes = document.getElementById('bebes');
  var elBMama = document.getElementById('bMama');
  var elBMamaL = document.getElementById('bMamaL');
  var elBKids = document.getElementById('bKids');
  var bbR = null, bbTimers = [], bbIntro = false, bbLast = null;
  function stopBebes() { bbTimers.forEach(clearTimeout); bbTimers = []; bbR = null; elBebes.hidden = true; }
  function startBebes() { elBebes.hidden = false; bbIntro = true; bebesRound(); }
  function bbFace(big) {   // carita: ojos y sonrisa (la mamá con pestañas)
    return '<svg class="bb-face" viewBox="0 0 60 26" aria-hidden="true"><circle cx="18" cy="9" r="4.5" fill="#2b1a10"/><circle cx="42" cy="9" r="4.5" fill="#2b1a10"/>' +
      '<circle cx="19.5" cy="7.5" r="1.5" fill="#fff"/><circle cx="43.5" cy="7.5" r="1.5" fill="#fff"/><circle cx="10" cy="17" r="3.5" fill="#ff9aa8" opacity=".7"/><circle cx="50" cy="17" r="3.5" fill="#ff9aa8" opacity=".7"/>' +
      '<path d="M22 17 Q30 24 38 17" stroke="#2b1a10" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      (big ? '<path d="M13 4 l-3 -3 M15 3 l-1 -3 M45 3 l1 -3 M47 4 l3 -3" stroke="#2b1a10" stroke-width="1.6" stroke-linecap="round"/>' : '') + '</svg>';
  }
  function bebesRound() {
    bbTimers.forEach(clearTimeout); bbTimers = [];
    var lv = Math.max(1, Math.min(BB_LEVELS.length, bbLvl.n));
    // la mitad de las veces sale una del nivel nuevo; si no, cualquiera de las que ya sabe
    var fresh = BB_LEVELS[lv - 1], all = [].concat.apply([], BB_LEVELS.slice(0, lv));
    var pool = Math.random() < 0.5 || lv === 1 ? fresh : all, L;
    do { L = pickReview(pool, 'lower', function (x) { return x; }); } while (L === bbLast && pool.length > 1);
    bbLast = L;
    var low = L.toLowerCase(), n = lv === 1 ? 3 : 4;
    var opts = [low];
    (BB_LIKE[low] || '').split('').forEach(function (c) { if (opts.length < n && opts.indexOf(c) < 0) opts.push(c); });
    var abc = 'abcdefghijkmnñopqrstuvwxyz'.split('');
    while (opts.length < n) { var c = pick(abc); if (opts.indexOf(c) < 0 && !(L === 'I' && c === 'l')) opts.push(c); }
    bbR = { L: L, low: low, misses: 0, busy: false };
    elBMamaL.textContent = L;
    elBMama.className = 'bb-mama';
    bounce(elBMama, 'lit');
    elBKids.innerHTML = '';
    shuffle(opts).forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'bb-kid';
      b.bbL = c;
      b.style.animationDelay = (i * 90) + 'ms';
      b.innerHTML = '<span class="bb-l">' + c + '</span>' + bbFace(false);
      b.setAttribute('aria-label', 'Letra ' + c);
      b.addEventListener('click', function () { bebesTap(b); });
      elBKids.appendChild(b);
    });
    var list = [];
    if (bbIntro) { bbIntro = false; list.push({ clip: 'bebes', pitch: 1, rate: 1 }); }
    list.push({ clip: 'bb-' + window.clipNorm(L), pitch: 1, rate: 0.95 });
    play(list);
  }
  function bebesTap(b) {
    var r = bbR;
    if (!r || r.busy) return;
    unlockSound();
    if (b.bbL !== r.low) {
      r.misses++;
      b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
      var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
      if (r.misses >= 2) {
        Array.prototype.forEach.call(elBKids.children, function (x) { if (x.bbL === r.low) x.classList.add('hint'); });
        list.push({ clip: 'bb-' + window.clipNorm(r.L), pitch: 1, rate: 0.95 });
      }
      play(list);
      return;
    }
    r.busy = true;
    record('lower', r.L, r.misses === 0);
    if (r.misses === 0 && ++bbLvl.hits >= BB_UP && bbLvl.n < BB_LEVELS.length) { bbLvl.n++; bbLvl.hits = 0; }
    saveBbLvl();
    var prize = addPoint();
    // el bebé salta a los brazos de su mamá
    var mb = elBMama.getBoundingClientRect(), kb = b.getBoundingClientRect();
    b.classList.remove('hint');
    b.classList.add('yes');
    b.style.transform = 'translate(' + ((mb.left + mb.width * 0.72) - (kb.left + kb.width / 2)) + 'px,' + ((mb.top + mb.height * 0.72) - (kb.top + kb.height / 2)) + 'px) scale(.75)';
    Array.prototype.forEach.call(elBKids.children, function (x) { if (x !== b) x.classList.add('dim'); });
    elBMama.classList.add('hug');
    var done = false;
    function next() {
      if (done || r !== bbR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elBebes.hidden) bebesRound(); });
      else bebesRound();
    }
    play([{ clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: window.letraClip(r.L), pitch: 1, rate: 0.95 }], function () { bbTimers.push(setTimeout(next, 900)); });
    bbTimers.push(setTimeout(next, 7000));
  }
  elBMama.addEventListener('click', function () { unlockSound(); if (bbR && !bbR.busy) { bounce(elBMama, 'lit'); play([{ clip: 'bb-' + window.clipNorm(bbR.L), pitch: 1, rate: 0.95 }]); } });
  document.getElementById('home24').addEventListener('click', goHome);

  // ---------- «El tren de las letras»: arrastra cada minúscula (viajero) a su vagón (mayúscula) ----------
  CLIPS['tren'] = 'Lleva cada letra pequeña a su vagón. ¡Que no se quede nadie en el andén!';
  CLIPS['chuchu'] = '¡Chu, chuuu!';
  // en el nivel 3, grupos que se confunden juntos
  var TR_MIX = [['B', 'D', 'P', 'Q'], ['M', 'N', 'U', 'W'], ['G', 'Q', 'Y', 'J'], ['H', 'N', 'K'], ['F', 'T', 'J', 'I'], ['B', 'D', 'H'], ['E', 'A', 'O', 'C']];
  var TR_KEY = 'sumas.tren', TR_UP = 4, TR_COLORS = ['#ffd60a', '#2a9d8f', '#ff7eb6', '#8338c9', '#ff8c1a'];
  var trLvl = { n: 1, clean: 0 };
  try { var trSaved = JSON.parse(localStorage.getItem(TR_KEY)); if (trSaved && trSaved.n) trLvl = trSaved; } catch (e) {}
  function saveTrLvl() { try { localStorage.setItem(TR_KEY, JSON.stringify(trLvl)); } catch (e) {} }
  var elTren = document.getElementById('tren');
  var elTTrain = document.getElementById('tTrain');
  var elTWagons = document.getElementById('tWagons');
  var elTPlat = document.getElementById('tPlat');
  var trR = null, trTimers = [], trIntro = false, trDrag = null, trSel = null;
  function stopTren() { trTimers.forEach(clearTimeout); trTimers = []; trR = null; trDrag = null; elTren.hidden = true; }
  function startTren() { elTren.hidden = false; trIntro = true; trenRound(); }
  function trenRound() {
    trTimers.forEach(clearTimeout); trTimers = [];
    var lv = Math.max(1, Math.min(3, trLvl.n)), n = lv + 2, letters;
    if (lv === 3) {
      var mix = pick(TR_MIX).slice();
      letters = shuffle(mix).slice(0, Math.min(n, mix.length));
      var all = [].concat.apply([], BB_LEVELS);
      while (letters.length < n) { var x = pick(all); if (letters.indexOf(x) < 0 && !(x === 'I' && letters.indexOf('L') >= 0) && !(x === 'L' && letters.indexOf('I') >= 0)) letters.push(x); }
    } else {
      var pool = lv === 1 ? BB_LEVELS[0] : BB_LEVELS[0].concat(BB_LEVELS[1]);
      letters = [];
      var fresh = lv === 2 ? shuffle(BB_LEVELS[1].slice()) : [];
      if (lv === 2) {                                         // al menos dos de las que cambian (nunca la I con la L)
        fresh = fresh.filter(function (x, i2) { return !(x === 'L' && fresh.slice(0, i2).indexOf('I') >= 0) && !(x === 'I' && fresh.slice(0, i2).indexOf('L') >= 0); });
        letters.push(fresh[0], fresh[1]);
      }
      while (letters.length < n) { var y = pick(pool); if (letters.indexOf(y) < 0 && !(y === 'I' && letters.indexOf('L') >= 0) && !(y === 'L' && letters.indexOf('I') >= 0)) letters.push(y); }
      letters = shuffle(letters);
    }
    trR = { letters: letters, left: letters.length, misses: 0, busy: false };
    trSel = null;
    elTTrain.className = 'tr-train';
    void elTTrain.offsetWidth;
    elTTrain.classList.add('in');                      // el tren llega
    elTWagons.innerHTML = '';
    letters.forEach(function (L, i) {
      var wg = document.createElement('div');
      wg.className = 'tr-wagon';
      wg.trL = L;
      wg.style.setProperty('--c', TR_COLORS[i % TR_COLORS.length]);
      wg.innerHTML = '<span class="tr-big">' + L + '</span><span class="tr-seat"></span><i class="tr-w1"></i><i class="tr-w2"></i>';
      wg.addEventListener('click', function () { if (trSel) trenDrop(trSel, wg); });   // también vale tocar viajero y luego vagón
      elTWagons.appendChild(wg);
    });
    elTPlat.innerHTML = '';
    shuffle(letters.slice()).forEach(function (L, i) {
      var k = document.createElement('button');
      k.type = 'button';
      k.className = 'tr-kid';
      k.trL = L.toLowerCase();
      k.trMiss = 0;
      k.style.animationDelay = (300 + i * 90) + 'ms';
      k.innerHTML = '<span class="tr-l">' + k.trL + '</span>' + bbFace(false);
      k.setAttribute('aria-label', 'Letra ' + k.trL);
      k.addEventListener('pointerdown', trenDown);
      elTPlat.appendChild(k);
    });
    if (trIntro) { trIntro = false; play([{ clip: 'tren', pitch: 1, rate: 1 }]); }
  }
  function trWagonAt(x, y) {
    var hit = null;
    Array.prototype.forEach.call(elTWagons.children, function (wg) {
      var r = wg.getBoundingClientRect(), m = r.width * 0.15;
      if (x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m * 2) hit = wg;
    });
    return hit;
  }
  function trenDown(e) {
    var k = e.currentTarget;
    if (!trR || trR.busy || k.classList.contains('in')) return;
    e.preventDefault();
    unlockSound();
    try { k.setPointerCapture(e.pointerId); } catch (err) {}
    trDrag = { k: k, x0: e.clientX, y0: e.clientY, moved: false };
    k.classList.add('drag');
    k.style.transition = 'none';
  }
  document.addEventListener('pointermove', function (e) {
    if (!trDrag) return;
    var dx = e.clientX - trDrag.x0, dy = e.clientY - trDrag.y0;
    if (Math.abs(dx) + Math.abs(dy) > 8) trDrag.moved = true;
    trDrag.k.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.12)';
    var over = trWagonAt(e.clientX, e.clientY);
    Array.prototype.forEach.call(elTWagons.children, function (wg) { wg.classList.toggle('over', wg === over); });
  });
  function trenUp(e) {
    if (!trDrag) return;
    var d = trDrag; trDrag = null;
    var k = d.k;
    k.classList.remove('drag');
    Array.prototype.forEach.call(elTWagons.children, function (wg) { wg.classList.remove('over'); });
    if (!d.moved) {                       // un toque: queda elegido; luego se toca el vagón
      k.style.transform = '';
      if (trSel) trSel.classList.remove('sel');
      trSel = trSel === k ? null : k;
      if (trSel) { k.classList.add('sel'); play([{ clip: window.letraClip(k.trL.toUpperCase()), pitch: 1, rate: 1 }]); }
      return;
    }
    var wg = trWagonAt(e.clientX, e.clientY);
    if (wg) trenDrop(k, wg); else trenBack(k, false);
  }
  document.addEventListener('pointerup', trenUp);
  document.addEventListener('pointercancel', trenUp);
  function trenBack(k, wrong) {          // vuelve a su sitio en el andén, dando un saltito
    k.style.transition = 'transform .35s cubic-bezier(.4, 1.6, .6, 1)';
    k.style.transform = '';
    if (wrong) { k.classList.remove('nope'); void k.offsetWidth; k.classList.add('nope'); }
  }
  function trenDrop(k, wg) {
    var r = trR;
    if (!r || r.busy) return;
    if (trSel) { trSel.classList.remove('sel'); trSel = null; }
    if (wg.trL.toLowerCase() !== k.trL || wg.classList.contains('full')) {
      r.misses++; k.trMiss++;
      trenBack(k, true);
      var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
      if (k.trMiss >= 2) {               // ayuda: brilla su vagón
        Array.prototype.forEach.call(elTWagons.children, function (x) { if (x.trL.toLowerCase() === k.trL) x.classList.add('hint'); });
        list.push({ clip: window.letraClip(k.trL.toUpperCase()), pitch: 1, rate: 1 });
      }
      play(list);
      return;
    }
    // se sienta en su vagón
    record('lower', 'tren ' + wg.trL, k.trMiss === 0);
    k.style.transition = 'none';
    k.style.transform = '';
    k.classList.add('in');
    k.removeEventListener('pointerdown', trenDown);
    wg.querySelector('.tr-seat').appendChild(k);
    wg.classList.remove('hint');
    wg.classList.add('full');
    bounce(wg, 'lit');
    r.left--;
    if (r.left > 0) { play([{ clip: window.letraClip(wg.trL), pitch: 1, rate: 1 }]); return; }
    // ¡todos dentro! pita y se va
    r.busy = true;
    if (r.misses === 0) { if (++trLvl.clean >= TR_UP && trLvl.n < 3) { trLvl.n++; trLvl.clean = 0; } }
    else trLvl.clean = 0;
    saveTrLvl();
    var prize = addPoint();
    var done = false;
    function next() {
      if (done || r !== trR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elTren.hidden) trenRound(); });
      else trenRound();
    }
    play([{ clip: window.letraClip(wg.trL), pitch: 1, rate: 1 }, { clip: 'muy-bien', pitch: 1.1, rate: 1 },
          { clip: 'chuchu', pitch: 1.05, rate: 1, onStart: function () { elTTrain.classList.remove('in'); elTTrain.classList.add('out'); } }],
         function () { trTimers.push(setTimeout(next, 1600)); });
    trTimers.push(setTimeout(next, 10000));
  }
  document.getElementById('home25').addEventListener('click', goHome);

  // ---------- «Explota el globo»: palabras en minúscula que suben en globos; explota la del dibujo ----------
  CLIPS['globos'] = 'Mira el dibujo, y explota el globo que tiene su nombre.';
  CLIPS['pum'] = '¡Pum!';
  var GL_KEY = 'sumas.globos', GL_UP = 8, GL_COLORS = ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff'];
  var glLvl = { n: 1, hits: 0 };
  try { var glSaved = JSON.parse(localStorage.getItem(GL_KEY)); if (glSaved && glSaved.n) glLvl = glSaved; } catch (e) {}
  function saveGlLvl() { try { localStorage.setItem(GL_KEY, JSON.stringify(glLvl)); } catch (e) {} }
  var elGlobos = document.getElementById('globos');
  var elGPic = document.getElementById('gPic');
  var elGSky = document.getElementById('gSky');
  var glR = null, glTimers = [], glIntro = false;
  function stopGlobos() { glTimers.forEach(clearTimeout); glTimers = []; glR = null; elGSky.innerHTML = ''; elGlobos.hidden = true; }
  function startGlobos() { elGlobos.hidden = false; glIntro = true; globosRound(); }
  function lowWord(w, sils) {   // la palabra en minúscula (los nombres propios con mayúscula: «Inés»)
    var out = sils.map(function (sy) { return sy.toLowerCase(); });
    if (properCls(w, 0)) out[0] = out[0].charAt(0).toUpperCase() + out[0].slice(1);
    return out;
  }
  function globosRound() {
    glTimers.forEach(clearTimeout); glTimers = [];
    var lv = Math.max(1, Math.min(2, glLvl.n)), r, tries = 0;
    do { r = wordRound(); tries++; } while (lv === 1 && r.answer.sils.length !== 2 && tries < 30);
    var seen = {};
    var opts = r.options.filter(function (o) { if (seen[o.text] || seen['e' + o.emoji]) return false; seen[o.text] = seen['e' + o.emoji] = true; return true; });
    opts = [r.answer].concat(shuffle(opts.filter(function (o) { return o !== r.answer; })).slice(0, 2));
    quizLast = r.answer;
    glR = { answer: r.answer, misses: 0, busy: false, split: lv === 1 };
    elGPic.textContent = r.answer.emoji;
    elGPic.classList.toggle('qnum', !!r.answer.num);
    bounce(elGPic, 'cheer');
    elGSky.innerHTML = '';
    var lanes = shuffle([0, 1, 2]), cols = shuffle(GL_COLORS.slice());
    shuffle(opts).forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gl-bal';
      b.glWord = o;
      b.style.left = (6 + lanes[i] * 31) + '%';
      b.style.setProperty('--c', cols[i]);
      var dur = 8 + Math.random() * 3;
      b.style.animationDuration = dur + 's, ' + (2.5 + Math.random()) + 's';
      b.style.animationDelay = (-dur * (0.15 + i * 0.22)) + 's, 0s';      // cada uno a una altura
      var t = document.createElement('span');
      t.className = 'gl-word';
      var parts = lowWord(o, o.sils);
      if (glR.split) parts.forEach(function (sy) { var x = document.createElement('span'); x.className = 'gl-syl'; x.textContent = sy; t.appendChild(x); });
      else t.textContent = parts.join('');
      t.style.setProperty('--len', o.text.length + (glR.split ? o.sils.length * 0.4 : 0));
      b.appendChild(t);
      b.setAttribute('aria-label', parts.join(''));
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); globosTap(b); });
      elGSky.appendChild(b);
    });
    var list = [];
    if (glIntro) { glIntro = false; list.push({ clip: 'globos', pitch: 1, rate: 1 }); }
    if (list.length) play(list);
  }
  function globosTap(b) {
    var r = glR;
    if (!r || r.busy || b.classList.contains('pop')) return;
    unlockSound();
    if (b.glWord !== r.answer) {
      r.misses++;
      b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
      var list = [{ clip: 'uy', pitch: 1.1, rate: 1 }];
      if (r.misses >= 2) {
        Array.prototype.forEach.call(elGSky.children, function (x) { if (x.glWord === r.answer) x.classList.add('hint'); });
        list.push({ clip: r.answer.clip, pitch: 1, rate: 0.9 });
      }
      play(list);
      return;
    }
    r.busy = true;
    record('word', 'globo: ' + r.answer.text, r.misses === 0);
    if (r.misses === 0 && ++glLvl.hits >= GL_UP && glLvl.n < 2) { glLvl.n++; glLvl.hits = 0; }
    saveGlLvl();
    var prize = addPoint();
    // ¡pum! el globo explota y sale confeti
    var box = b.getBoundingClientRect(), sky = elGSky.getBoundingClientRect();
    for (var k = 0; k < 14; k++) {
      var c = document.createElement('i');
      c.className = 'gl-conf';
      c.style.left = (box.left - sky.left + box.width / 2) + 'px';
      c.style.top = (box.top - sky.top + box.height / 2) + 'px';
      var an = k / 14 * Math.PI * 2, dist = 40 + Math.random() * 50;
      c.style.setProperty('--dx', Math.cos(an) * dist + 'px'); c.style.setProperty('--dy', Math.sin(an) * dist + 'px');
      c.style.background = GL_COLORS[k % GL_COLORS.length].replace('#ff', '#f5').replace('#fd', '#f0');
      elGSky.appendChild(c);
    }
    b.classList.add('pop');
    Array.prototype.forEach.call(elGSky.children, function (x) { if (x !== b && x.glWord) x.classList.add('away'); });
    var done = false;
    function next() {
      if (done || r !== glR) return;
      done = true;
      if (prize) showReward(prize, function () { if (!elGlobos.hidden) globosRound(); });
      else globosRound();
    }
    play([{ clip: 'pum', pitch: 1.2, rate: 1.1 }, { clip: 'muy-bien', pitch: 1.1, rate: 1 }, { clip: r.answer.clip, pitch: 1, rate: 0.9 }],
         function () { glTimers.push(setTimeout(next, 700)); });
    glTimers.push(setTimeout(next, 7000));
  }
  elGPic.addEventListener('click', function () { unlockSound(); bounce(elGPic, 'cheer'); });
  document.getElementById('home26').addEventListener('click', goHome);

  function splatPath() {             // mancha de pintura: un círculo con bultos al azar
    var n = 11, pts = [];
    for (var k = 0; k < n; k++) {
      var a = k / n * Math.PI * 2, r = 40 + Math.random() * 8 + (k % 2 ? 0 : 3);
      pts.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
    }
    var d = '';
    for (k = 0; k < n; k++) {      // curvas suaves entre puntos medios
      var p = pts[k], q = pts[(k + 1) % n], m0 = [(pts[(k + n - 1) % n][0] + p[0]) / 2, (pts[(k + n - 1) % n][1] + p[1]) / 2];
      var m1 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      d += (k ? '' : 'M' + m0[0].toFixed(1) + ' ' + m0[1].toFixed(1)) + ' Q' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ' + m1[0].toFixed(1) + ' ' + m1[1].toFixed(1);
    }
    return d + 'Z';
  }

  function stopColors() {
    cTimers.forEach(clearTimeout); cTimers = [];
    cRound = null;
    elColors.hidden = true;
  }
  function startColors() {
    elColors.hidden = false;
    colorRound(true);
  }

  function colorRound(first) {
    cTimers.forEach(clearTimeout); cTimers = [];
    var set;
    do { set = shuffle(COLORES.slice()).slice(0, COLOR_N); }
    while (set.map(function (c) { return c[0]; }).sort().join() === cLastSet);
    cLastSet = set.map(function (c) { return c[0]; }).sort().join();
    cRound = { items: set, left: set.length, prize: null, misses: {} };
    elCMsg.hidden = true;
    elCBlobs.innerHTML = '';
    elCWords.innerHTML = '';
    set.forEach(function (c) {
      var b = document.createElement('div');
      b.className = 'c-blob';
      b.colorName = c[0];
      b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="' + splatPath() + '" fill="' + c[1] +
        '" stroke="rgba(0,0,0,.18)" stroke-width="2"/></svg>';
      b.addEventListener('pointerdown', blobDown);
      elCBlobs.appendChild(b);
    });
    shuffle(set.slice()).forEach(function (c) {
      var w = document.createElement('div');
      w.className = 'c-word';
      w.colorName = c[0];
      w.colorHex = c[1];
      w.colorDark = !!c[2];
      w.textContent = c[0];
      w.style.setProperty('--len', c[0].length);
      elCWords.appendChild(w);
    });
    if (first) play([{ clip: 'colores', pitch: 1, rate: 1 }]);
  }

  function wordAt(x, y) {
    var best = null, bd = Infinity;
    Array.prototype.forEach.call(elCWords.children, function (w) {
      if (w.classList.contains('done')) return;
      var r = w.getBoundingClientRect();
      var dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom);
      var d = Math.hypot(dx, dy);
      if (d < bd) { bd = d; best = w; }
    });
    return bd <= 40 ? best : null;   // un poco de margen alrededor de la palabra
  }

  function blobDown(e) {
    if (!cRound || this.classList.contains('used')) return;
    e.preventDefault();
    unlockSound();
    var b = this, round = cRound, id = e.pointerId, x0 = e.clientX, y0 = e.clientY, over = null;
    try { b.setPointerCapture(id); } catch (err) {}
    b.classList.remove('back');
    b.classList.add('drag');
    function move(ev) {
      if (ev.pointerId !== id) return;
      b.style.transform = 'translate(' + (ev.clientX - x0) + 'px,' + (ev.clientY - y0) + 'px) scale(1.12)';
      var w = wordAt(ev.clientX, ev.clientY);
      if (w !== over) { if (over) over.classList.remove('over'); over = w; if (w) w.classList.add('over'); }
    }
    function up(ev) {
      if (ev.pointerId !== id) return;
      b.removeEventListener('pointermove', move);
      b.removeEventListener('pointerup', up);
      b.removeEventListener('pointercancel', up);
      if (over) over.classList.remove('over');
      b.classList.remove('drag');
      var w = ev.type === 'pointerup' ? wordAt(ev.clientX, ev.clientY) : null;
      if (round !== cRound) return;
      if (w && w.colorName === b.colorName) colorHit(b, w);
      else {
        b.classList.add('back');
        b.style.transform = '';
        if (w) colorMiss(b, w);
      }
    }
    b.addEventListener('pointermove', move);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
  }

  function colorHit(b, w) {
    var r = cRound, name = b.colorName;
    b.classList.add('used');
    b.style.transform = '';
    w.classList.remove('hint');
    w.classList.add('done');
    w.style.background = w.colorHex;
    w.style.color = w.colorDark ? 'var(--ink)' : '#fff';
    bounce(w, 'lit');
    var ok1 = !r.misses[name];
    record('color', name, ok1);
    var prize = addPoint();
    if (prize) r.prize = prize;
    r.left--;
    var said = [{ clip: window.premioClip(name), pitch: 1, rate: 0.9 }];
    if (r.left > 0) { play(said); return; }
    // ronda terminada
    elCMsg.className = 'msg';
    elCMsg.textContent = '¡Muy bien Inés!';
    elCMsg.hidden = false;
    said.push({ clip: 'muy-bien', pitch: 1.1, rate: 1 });
    var done = false;
    function next() {
      if (done || r !== cRound) return;
      done = true;
      elCMsg.hidden = true;   // que no tape el premio
      if (r.prize) showReward(r.prize, function () { if (!elColors.hidden) colorRound(); });
      else colorRound();
    }
    play(said, function () { cTimers.push(setTimeout(next, 700)); });
    cTimers.push(setTimeout(next, 5000));
  }

  function colorMiss(b, w) {
    var r = cRound, name = b.colorName;
    r.misses[name] = (r.misses[name] || 0) + 1;
    bounce(w, 'nope');
    play([{ clip: 'uy', pitch: 1.1, rate: 1 }]);
    if (r.misses[name] >= 2) {       // a la segunda, brilla su palabra
      Array.prototype.forEach.call(elCWords.children, function (x) {
        if (x.colorName === name) x.classList.add('hint');
      });
    }
  }

  // ---------- Cucaracha sorpresa: de vez en cuando cruza la pantalla corriendo ----------
  // No tapa nada salvo a sí misma; si la toca, dice "¡Una cucaracha!" y sale disparada.
  var ROACH_SVG = '<svg viewBox="-50 -32 100 64" aria-hidden="true">' +
    '<g class="rl a" style="transform-origin:12px -8px"><path d="M12 -8 L22 -22 L32 -27"/></g>' +
    '<g class="rl b" style="transform-origin:12px 8px"><path d="M12 8 L22 22 L32 27"/></g>' +
    '<g class="rl b" style="transform-origin:-2px -10px"><path d="M-2 -10 L-6 -26 L-12 -31"/></g>' +
    '<g class="rl a" style="transform-origin:-2px 10px"><path d="M-2 10 L-6 26 L-12 31"/></g>' +
    '<g class="rl a" style="transform-origin:-16px -9px"><path d="M-16 -9 L-30 -22 L-42 -25"/></g>' +
    '<g class="rl b" style="transform-origin:-16px 9px"><path d="M-16 9 L-30 22 L-42 25"/></g>' +
    '<path class="ant" d="M34 -3 Q46 -10 50 -26 M34 3 Q46 10 50 26"/>' +
    '<ellipse cx="-6" cy="0" rx="30" ry="14" fill="#6b3a1e"/>' +
    '<path d="M-34 0 L18 0" stroke="#3e200e" stroke-width="1.6"/>' +
    '<ellipse cx="-10" cy="-5" rx="16" ry="4" fill="#9a6036" opacity=".55"/>' +
    '<ellipse cx="22" cy="0" rx="9" ry="11" fill="#84502a"/>' +
    '<circle cx="32" cy="0" r="5.5" fill="#3b2010"/></svg>';
  var roachTimer = null, roachOn = false;
  function scheduleRoach(ms) {
    clearTimeout(roachTimer);
    if (settings.roach === false) return;
    roachTimer = setTimeout(function () {
      // nunca encima de un premio ni en el rincón de padres; se prueba un poco más tarde
      if (document.hidden || rewardOpen || !elParents.hidden || roachOn) { scheduleRoach(20000); return; }
      roachRun();
    }, ms || (120 + Math.random() * 180) * 1000);   // entre 2 y 5 minutos
  }
  // Bichos sorpresa: la cucaracha, el zapatero (anda) o la palometa (vuela, más despacio y dando tumbos)
  function bugArt(id) {
    var b = (window.BICHOS || []).filter(function (x) { return x[0] === id; })[0];
    return b ? b[4] : null;
  }
  var SURPRISES = [
    { kind: 'roach', clip: 'cucaracha', pitch: 1.3, rate: 1.1 },
    { kind: 'zapatero', clip: 'sorpresa-zapatero', pitch: 1.2, rate: 1 },
    { kind: 'palometa', clip: 'sorpresa-palometa', pitch: 1.2, rate: 1 }
  ].filter(function (x) { return x.kind === 'roach' || bugArt(x.kind); }).concat([
    { kind: 'elfo', clip: 'sorpresa-elfo', pitch: 1.25, rate: 1.05, xmas: true },   // en Navidad: un elfo corriendo
    { kind: 'noel', clip: 'sorpresa-noel', pitch: 0.95, rate: 1, xmas: true }       // y Papá Noel en su trineo
  ]);
  function isXmas() {   // del 1 de diciembre al 6 de enero
    var d = new Date();
    return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
  }
  // La palometa que sale volando: vista desde arriba, con las alas abiertas que se mueven (.pw)
  var PALO_FLY = '<svg class="bug-svg" viewBox="-50 -50 100 100" aria-hidden="true">' +
    '<g class="pw"><path d="M-6 -3 Q-24 -30 -40 -30 Q-44 -16 -26 -3 Z" fill="#bcae9e" stroke="#6b5a48" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 -3 Q8 -34 -10 -46 Q-24 -46 -26 -36 Q-20 -14 -8 -3 Z" fill="#a8998a" stroke="#6b5a48" stroke-width="1.6" stroke-linejoin="round"/><g fill="#6b5a48" opacity=".7"><circle cx="-6" cy="-30" r="2.2"/><circle cx="-14" cy="-20" r="1.8"/><circle cx="0" cy="-16" r="1.6"/><circle cx="-18" cy="-37" r="1.6"/></g><path d="M-24 -38 Q-12 -42 -4 -38" stroke="#d8cdc0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></g>' +
    '<g transform="scale(1,-1)"><g class="pw"><path d="M-6 -3 Q-24 -30 -40 -30 Q-44 -16 -26 -3 Z" fill="#bcae9e" stroke="#6b5a48" stroke-width="1.5" stroke-linejoin="round"/><path d="M10 -3 Q8 -34 -10 -46 Q-24 -46 -26 -36 Q-20 -14 -8 -3 Z" fill="#a8998a" stroke="#6b5a48" stroke-width="1.6" stroke-linejoin="round"/><g fill="#6b5a48" opacity=".7"><circle cx="-6" cy="-30" r="2.2"/><circle cx="-14" cy="-20" r="1.8"/><circle cx="0" cy="-16" r="1.6"/><circle cx="-18" cy="-37" r="1.6"/></g><path d="M-24 -38 Q-12 -42 -4 -38" stroke="#d8cdc0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/></g></g>' +
    '<path d="M24 -2 Q34 -10 40 -20 M24 2 Q34 10 40 20" stroke="#5a4a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="22" ry="6.5" fill="#8c7c6b" stroke="#5a4a3a" stroke-width="1.6"/><path d="M-18 0 L14 0" stroke="#6b5a48" stroke-width="1" opacity=".6"/><circle cx="23" cy="0" r="6" fill="#8c7c6b" stroke="#5a4a3a" stroke-width="1.6"/><circle cx="26" cy="-3.4" r="2.3" fill="#222"/><circle cx="26" cy="3.4" r="2.3" fill="#222"/></svg>';
  var lastSurprise = null;
  function roachRun(kind) {   // kind: 'roach' | 'zapatero' | 'palometa' (sin nada, uno al azar)
    if (roachOn) return;
    roachOn = true;
    var sp = SURPRISES.filter(function (x) { return x.kind === kind; })[0];
    if (!sp) {
      var pool = SURPRISES.filter(function (x) { return !x.xmas || isXmas(); });
      do { sp = pick(pool); } while (pool.length > 1 && sp === lastSurprise);
    }
    lastSurprise = sp;
    if (sp.xmas) { xmasRun(sp); return; }
    var fly = sp.kind === 'palometa';
    var W = window.innerWidth, H = window.innerHeight, size = Math.max(60, Math.min(W, H) * 0.16);
    var el = document.createElement('div');
    el.className = 'roach' + (sp.kind === 'roach' ? '' : ' sbug ' + sp.kind);
    el.innerHTML = sp.kind === 'roach' ? ROACH_SVG : fly ? PALO_FLY : bugArt(sp.kind);
    if (sp.kind !== 'roach') size *= 1.1;
    el.style.width = size + 'px';
    el.style.height = (sp.kind === 'roach' ? size * 0.64 : size) + 'px';
    document.body.appendChild(el);
    // entra por un borde y sale por el contrario, dando un par de giros por el medio
    var m = size, side = randInt(4);
    function edge(sd) {
      return sd === 0 ? [-m, H * (0.15 + Math.random() * 0.7)] : sd === 1 ? [W + m, H * (0.15 + Math.random() * 0.7)]
           : sd === 2 ? [W * (0.15 + Math.random() * 0.7), -m] : [W * (0.15 + Math.random() * 0.7), H + m];
    }
    var pts = [edge(side)];
    for (var k = 0; k < 2; k++) pts.push([W * (0.2 + Math.random() * 0.6), H * (0.2 + Math.random() * 0.6)]);
    pts.push(edge(side ^ 1));
    var speed = Math.min(W, H) * (fly ? 0.45 : 0.7);          // píxeles por segundo
    var seg = 1, pos = pts[0].slice(), ang = Math.atan2(pts[1][1] - pos[1], pts[1][0] - pos[0]);
    var pauseUntil = 0, fast = false, last = 0;
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (fast) return;
      fast = true; pauseUntil = 0;
      el.classList.remove('still');
      play([{ clip: sp.clip, pitch: sp.pitch, rate: sp.rate }]);
    });
    function frame(t) {
      if (!last) last = t;
      var dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      if (t < pauseUntil) { requestAnimationFrame(frame); return; }
      el.classList.remove('still');
      var target = pts[seg], dx = target[0] - pos[0], dy = target[1] - pos[1], d = Math.hypot(dx, dy);
      var step = speed * (fast ? 2.6 : 1) * dt;
      // gira poco a poco hacia donde va, como un bicho de verdad
      var want = Math.atan2(dy, dx), diff = Math.atan2(Math.sin(want - ang), Math.cos(want - ang));
      ang += diff * Math.min(1, dt * 12);
      if (d <= step) {
        pos = target.slice();
        seg++;
        if (seg >= pts.length) { el.remove(); roachOn = false; scheduleRoach(); return; }
        if (!fast && !fly && Math.random() < 0.6) {    // se para un momento y mueve las antenas
          pauseUntil = t + 300 + Math.random() * 700;
          el.classList.add('still');
        }
      } else {
        pos[0] += dx / d * step; pos[1] += dy / d * step;
      }
      var hy = sp.kind === 'roach' ? size * 0.32 : size / 2;
      var wob = fly ? Math.sin(t / 140) * size * 0.25 : 0;      // la palometa sube y baja al volar
      el.style.transform = 'translate(' + (pos[0] - size / 2) + 'px,' + (pos[1] - hy + wob) + 'px) rotate(' + ang + 'rad)';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // El elfo cruza corriendo por abajo; Papá Noel cruza volando por arriba con el trineo
  function xmasRun(sp) {
    var W = window.innerWidth, H = window.innerHeight, noel = sp.kind === 'noel';
    var h = Math.max(70, Math.min(W, H) * (noel ? 0.22 : 0.28)), w = noel ? h * 300 / 104 : h * 100 / 150;
    var el = document.createElement('div');
    var dir = Math.random() < 0.5 ? 1 : -1;
    el.className = 'roach xmas ' + sp.kind + (dir < 0 ? ' flip' : '');
    el.innerHTML = noel ? NOEL_SVG : ELF_SVG;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    document.body.appendChild(el);
    var x = dir > 0 ? -w : W, endX = dir > 0 ? W : -w;
    var baseY = noel ? H * (0.06 + Math.random() * 0.22) : H - h - Math.max(8, H * 0.03);
    var speed = (W + w) / (noel ? 7 : 5), fast = false, last = 0, jumpAt = 0;
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (fast) return;
      fast = true;
      jumpAt = performance.now();
      play([{ clip: sp.clip, pitch: sp.pitch, rate: sp.rate }]);
    });
    function frame(t) {
      if (!last) last = t;
      var dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      // al tocarlo se para un momento (el elfo da un salto) y luego se va más deprisa
      var still = fast && t - jumpAt < 1400;
      if (!still) x += dir * speed * (fast ? 1.8 : 1) * dt;
      if ((dir > 0 && x >= endX) || (dir < 0 && x <= endX)) { el.remove(); roachOn = false; scheduleRoach(); return; }
      var y;
      if (noel) y = baseY + Math.sin(t / 450) * h * 0.18;
      else if (still) y = baseY - Math.sin(Math.min(1, (t - jumpAt) / 700) * Math.PI) * h * 0.45;
      else y = baseY - Math.abs(Math.sin(t / 130)) * h * 0.08;
      el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  scheduleRoach((60 + Math.random() * 120) * 1000);   // la primera, entre 1 y 3 minutos
  loadClips();   // las frases de todos los juegos ya están en CLIPS: se cargan las que faltaban

  // Si la app pasa a segundo plano, se detiene; al volver, empieza una suma nueva
  document.addEventListener('visibilitychange', function () {
    if (state === 'idle' || rewardOpen) return;
    if (document.hidden) {
      clearTimeout(roundTimer);
      clearTimeout(nextTimer);
      pauseBar();
      clearHelp();
      stopSound();
      state = 'feedback';
    } else {
      resumeCtx();
      newRound();
    }
  });
})();
