// Álbumes de premios: [nombre, dibujo de la portada, [[pegatina, nombre], ...]].
// La pegatina es un emoji o un dibujo propio (premios/*.svg).
// Se completan en orden: al llenar uno empieza el siguiente. Cada nombre tiene
// su audio en audio/w-<nombre>.mp3 (espacios -> guiones, sin tildes, ñ -> ny).
self.ALBUMES = [
  ['Animales', '🐾', [
    ['🐱', 'gato'], ['🐶', 'perro'], ['🦆', 'pato'], ['🐸', 'rana'], ['🐰', 'conejo'],
    ['🦁', 'león'], ['🐒', 'mono'], ['🐄', 'vaca'], ['🐭', 'ratón'], ['🐯', 'tigre'],
    ['🦒', 'jirafa'], ['🦓', 'cebra'], ['🐴', 'caballo'], ['🦊', 'zorro'], ['🐺', 'lobo'],
    ['🦜', 'loro'], ['🦉', 'búho'], ['🐥', 'pollo'], ['🕊️', 'paloma'], ['🦢', 'cisne'],
    ['🐢', 'tortuga'], ['🐙', 'pulpo'], ['🐬', 'delfín'], ['🐋', 'ballena'], ['🦭', 'foca'],
    ['🐂', 'toro'], ['🦃', 'pavo'], ['🦙', 'llama'], ['🐎', 'yegua'], ['🦏', 'rinoceronte'],
    ['🦇', 'murciélago'], ['🐛', 'gusano'], ['🐜', 'hormiga'], ['🕷️', 'araña'], ['🦕', 'dinosaurio']
  ]],
  ['Fantasía', '🦄', [
    ['🦄', 'unicornio'], ['🐉', 'dragón'], ['🧚', 'hada'], ['🧜‍♀️', 'sirena'], ['🧙', 'mago'],
    ['👸', 'princesa'], ['🤴', 'príncipe'], ['🏰', 'castillo'], ['👑', 'corona'], ['🪄', 'varita mágica'],
    ['🌈', 'arcoíris'], ['⭐', 'estrella'], ['🌙', 'luna'], ['👻', 'fantasma'], ['🤖', 'robot'],
    ['👽', 'extraterrestre'], ['🧞', 'genio'], ['🧝', 'elfo'], ['🔮', 'bola mágica'], ['🦸', 'superhéroe'],
    ['🪐', 'planeta']
  ]],
  ['Dinosaurios', '🦖', [
    ['🦖', 'tiranosaurio'], ['premios/triceratops.svg', 'triceratops'], ['premios/estegosaurio.svg', 'estegosaurio'],
    ['premios/braquiosaurio.svg', 'braquiosaurio'], ['premios/pterodactilo.svg', 'pterodáctilo'],
    ['premios/velocirraptor.svg', 'velocirraptor'], ['premios/anquilosaurio.svg', 'anquilosaurio'],
    ['premios/espinosaurio.svg', 'espinosaurio'], ['premios/parasaurolofo.svg', 'parasaurolofo'],
    ['premios/plesiosaurio.svg', 'plesiosaurio'], ['premios/bebe.svg', 'dinosaurio bebé'],
    ['🥚', 'huevo de dinosaurio'], ['premios/huella.svg', 'huella de dinosaurio'], ['🦴', 'hueso'],
    ['🌋', 'volcán'], ['☄️', 'meteorito'], ['🦣', 'mamut']
  ]],
  ['Frutas y comida', '🍓', [
    ['🍎', 'manzana'], ['🍐', 'pera'], ['🍌', 'plátano'], ['🍇', 'uvas'], ['🍓', 'fresa'],
    ['🍉', 'sandía'], ['🍊', 'naranja'], ['🍋', 'limón'], ['🍍', 'piña'], ['🍒', 'cerezas'],
    ['🍑', 'melocotón'], ['🥝', 'kiwi'], ['🥥', 'coco'], ['🥑', 'aguacate'], ['🍅', 'tomate'],
    ['🥕', 'zanahoria'], ['🌽', 'maíz'], ['🍞', 'pan'], ['🧀', 'queso'], ['🥚', 'huevo'],
    ['🍕', 'pizza'], ['🍔', 'hamburguesa'], ['🍟', 'patatas fritas'], ['🍦', 'helado'], ['🎂', 'tarta'],
    ['🍪', 'galleta'], ['🍫', 'chocolate'], ['🍭', 'piruleta'], ['🍿', 'palomitas'], ['🧁', 'magdalena']
  ]],
  ['Vehículos', '🚗', [
    ['🚗', 'coche'], ['🚌', 'autobús'], ['🚚', 'camión'], ['🏍️', 'moto'], ['🚲', 'bicicleta'],
    ['🚆', 'tren'], ['✈️', 'avión'], ['🚁', 'helicóptero'], ['🚢', 'barco'], ['⛵', 'velero'],
    ['🚀', 'cohete'], ['🚜', 'tractor'], ['🚑', 'ambulancia'], ['🚒', 'camión de bomberos'], ['🚓', 'coche de policía'],
    ['🚕', 'taxi'], ['🛴', 'patinete'], ['🛶', 'canoa'], ['🛹', 'monopatín'], ['🚋', 'tranvía'],
    ['🛸', 'platillo volante'], ['🪂', 'paracaídas'], ['🏎️', 'coche de carreras'], ['🚐', 'furgoneta']
  ]],
  ['Juguetes y música', '🧸', [
    ['⚽', 'pelota'], ['🏀', 'baloncesto'], ['🧸', 'osito'], ['🪁', 'cometa'], ['🎈', 'globo'],
    ['🎁', 'regalo'], ['🪀', 'yoyó'], ['🎲', 'dado'], ['🧩', 'puzle'], ['🪆', 'muñeca rusa'],
    ['🥁', 'tambor'], ['🎸', 'guitarra'], ['🎺', 'trompeta'], ['🎹', 'piano'], ['🎻', 'violín'],
    ['🎨', 'pinturas'], ['📷', 'cámara'], ['🎾', 'tenis'], ['🎳', 'bolos'], ['🎯', 'diana'],
    ['🛼', 'patines']
  ]],
  ['Más animales', '🐼', [
    ['🐟', 'pez'], ['🐠', 'pez tropical'], ['🐡', 'pez globo'], ['🦈', 'tiburón'], ['🦀', 'cangrejo'],
    ['🦐', 'gamba'], ['🦞', 'langosta'], ['🦑', 'calamar'], ['🐚', 'caracola'], ['🦦', 'nutria'],
    ['🐧', 'pingüino'], ['🐊', 'cocodrilo'], ['🦩', 'flamenco'], ['🐨', 'koala'], ['🐼', 'panda'],
    ['🐻', 'oso'], ['🐘', 'elefante'], ['🦘', 'canguro'], ['🦔', 'erizo'], ['🐿️', 'ardilla'],
    ['🦋', 'mariposa'], ['🐝', 'abeja'], ['🐞', 'mariquita'], ['🐌', 'caracol'], ['🐓', 'gallo'],
    ['🐷', 'cerdo'], ['🐑', 'oveja'], ['🐐', 'cabra'], ['🐹', 'hámster'], ['🦥', 'perezoso']
  ]],
  ['Navidad', '🎄', [
    ['premios/arbol-decorado.svg', 'árbol de Navidad'], ['🎅', 'Papá Noel'], ['🤶', 'Mamá Noel'], ['premios/elfo-navidad.svg', 'elfo de Navidad'],
    ['🦌', 'reno'], ['premios/trineo.svg', 'trineo de Papá Noel'], ['⛄', 'muñeco de nieve'], ['premios/bola-navidad.svg', 'bola de Navidad'],
    ['🔔', 'campana'], ['🌟', 'estrella de Navidad'], ['🕯️', 'vela'], ['🧦', 'calcetín'], ['❄️', 'copo de nieve'], ['🧤', 'guantes'],
    ['🧣', 'bufanda'], ['🍬', 'caramelo'], ['🐫', 'camello'], ['🎀', 'lazo'], ['🍪', 'galleta de Navidad'], ['👑', 'rey mago']
  ]],
  ['Sirenas', '🧜‍♀️', [
    ['premios/sirena-rosa.svg', 'sirena rosa'], ['premios/sirena-azul.svg', 'sirena azul'], ['premios/sirena-morada.svg', 'sirena morada'],
    ['premios/estrella-de-mar.svg', 'estrella de mar'], ['premios/sirena-verde.svg', 'sirena verde'], ['🦪', 'ostra con perla'],
    ['premios/sirena-amarilla.svg', 'sirena amarilla'], ['🪸', 'coral'], ['premios/sirena-pelirroja.svg', 'sirena pelirroja'],
    ['🫧', 'burbujas'], ['🌊', 'ola'], ['🔱', 'tridente'], ['🏝️', 'isla'], ['premios/sirena-princesa.svg', 'sirena princesa'],
    ['premios/sirena-arcoiris.svg', 'sirena arcoíris']
  ]],
  ['Unicornios', '🦄', [
    ['premios/unicornio-rosa.svg', 'unicornio rosa'], ['premios/unicornio-blanco.svg', 'unicornio blanco'], ['☁️', 'nube'],
    ['premios/unicornio-morado.svg', 'unicornio morado'], ['🌸', 'flor'], ['premios/unicornio-azul.svg', 'unicornio azul'], ['💖', 'corazón'],
    ['premios/unicornio-amarillo.svg', 'unicornio amarillo'], ['🎠', 'tiovivo'], ['✨', 'brillos'], ['🌷', 'tulipán'], ['🍰', 'pastel'],
    ['premios/unicornio-arcoiris.svg', 'unicornio arcoíris'], ['premios/unicornio-con-alas.svg', 'unicornio con alas'],
    ['premios/unicornio-magico.svg', 'unicornio mágico']
  ]],
  ['Gatitos', '🐱', [
    ['premios/gatito-naranja.svg', 'gatito naranja'], ['premios/gatito-gris.svg', 'gatito gris'], ['😸', 'gatito sonriente'],
    ['premios/gatito-negro.svg', 'gatito negro'], ['premios/gatito-blanco.svg', 'gatito blanco'], ['🐾', 'huellas de gato'],
    ['premios/gatito-siames.svg', 'gatito siamés'], ['premios/gatito-tricolor.svg', 'gatito tricolor'], ['😹', 'gatito de risa'],
    ['premios/gatito-dormilon.svg', 'gatito dormilón'], ['🧶', 'ovillo de lana'], ['premios/gatito-con-ovillo.svg', 'gatito con ovillo'],
    ['premios/gatito-con-lazo.svg', 'gatito con lazo'], ['🙀', 'gatito asustado'], ['premios/gatito-en-una-caja.svg', 'gatito en una caja'],
    ['premios/gatito-con-leche.svg', 'gatito con leche'], ['😽', 'gatito que da un beso'], ['premios/gatito-con-pez.svg', 'gatito con pez'],
    ['premios/gatito-con-mariposa.svg', 'gatito con mariposa'], ['😼', 'gatito pícaro'], ['premios/gatito-con-corazon.svg', 'gatito con corazón'],
    ['premios/gatito-de-navidad.svg', 'gatito de Navidad'], ['premios/gatito-princesa.svg', 'gatito princesa'],
    ['premios/gatito-sirena.svg', 'gatito sirena'], ['premios/gatito-unicornio.svg', 'gatito unicornio']
  ]]
];

// Audio del nombre de una pegatina: 'camión de bomberos' -> 'w-camion-de-bomberos'
self.premioClip = function (name) {
  return 'w-' + name.toLowerCase().replace(/ñ/g, 'ny').normalize('NFD')
    .replace(/[̀-ͯ]/g, '').replace(/ /g, '-');
};
