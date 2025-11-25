let x, y;
let vx, vy;
let logoW = 110;  // bounding box aproximado (para colisiones)
let logoH = 110;
let c;            // color base (puede usarse para text)

// Barra central
let barX;
let barW = 40;
let barH;

// Canvas
let canvas;

// --- Variables de la criatura cute ---
let baseSize = 60;      // tamaño base del cuerpo
let targetSize = baseSize;
let currentSize = baseSize;

let baseAlpha = 255;    // transparencia base
let targetAlpha = baseAlpha;
let currentAlpha = baseAlpha;

let baseSpeedFactor = 1;    // factor para velocidad
let targetSpeedFactor = 1;
let currentSpeedFactor = 1;

let eyeSize = 18;       // tamaño ojo base
let earTilt = 0;        // inclinación de orejas/antenas
let tailLen = 28;       // longitud de la "cola"

// Partes mutables actuales (se interpolan de vuelta a base)
let eyeSizeBase = eyeSize;
let earTiltBase = earTilt;
let tailLenBase = tailLen;

// --- Paletas coherentes (cada paleta tiene 3-4 colores) ---
let palettes = [
  // Paleta 0: pastel cute
  [ '#FFC9E3', '#FF88C2', '#FFD68A', '#FFFFFF' ],   // rosa, accent, brillo, blanco
  // Paleta 1: menta / aqua
  [ '#C8FFF2', '#5EE1C3', '#8BD3FF', '#FFFFFF' ],
  // Paleta 2: sunset suave
  [ '#FFE3B3', '#FFB07C', '#FF7C9C', '#FFFFFF' ]
];
let currentPalette = 0;
let paletteColors = []; // p5 color objects

// --- Estado / temporizador para mutaciones ---
let stateTimer = 0;
let stateDuration = 0; // frames remaining of the current mutated state

// Configuración inicial
function setup() {
  canvas = createCanvas(windowWidth, 450);
  canvas.parent("canvas");

  frameRate(60);

  // Posición inicial del logo / criatura
  x = width / 4;
  y = height / 2;

  // Velocidad inicial
  vx = 3;
  vy = 2;

  // Color inicial (solo de referencia)
  c = color(242, 0, 73);

  // Barra central
  barX = width / 2;
  barH = height * 0.4;

  // Convertir paletas hex a color p5
  paletteColors = palettes.map(arr => arr.map(h => color(h)));

  // Valores base ya establecidos arriba
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  angleMode(DEGREES);
}

// ---------------------------
// BUCLE PRINCIPAL
// ---------------------------
function draw() {
  // Fondo con rastro ligero
  background(0, 30);

  // --- movimiento ---
  x += vx * currentSpeedFactor;
  y += vy * currentSpeedFactor;

  // Aplicar rebote con bordes y mutaciones
  // --- colisión con bordes ---
  let collided = false;
  if (x > width - logoW / 2 || x < logoW / 2) {
    vx = -vx;
    collided = true;
  }
  if (y > height - logoH / 2 || y < logoH / 2) {
    vy = -vy;
    collided = true;
  }
  if (collided) {
    cambiarEstado();
  }

  // --- BARRA CENTRAL (dibujo) ---
  noStroke();
  fill(50, 150, 255);
  rect(barX, height / 2, barW, barH, 10);

  // Detectar colisión logo-barra (AABB)
  let arribaBarra = height / 2 - barH / 2;
  let abajoBarra = height / 2 + barH / 2;
  let izquierdaBarra = barX - barW / 2;
  let derechaBarra = barX + barW / 2;

  let dentroVertical = y + logoH / 2 > arribaBarra && y - logoH / 2 < abajoBarra;
  let dentroHorizontal = x + logoW / 2 > izquierdaBarra && x - logoW / 2 < derechaBarra;

  if (dentroVertical && dentroHorizontal) {
    // Rebote contra la barra: invertir ejes y mutar
    vx = -vx;
    vy = -vy;
    cambiarEstado();
  }

  // --- actualización de estados suaves (lerp) ---
  // Reducir temporizador
  if (stateTimer > 0) {
    stateTimer--;
    if (stateTimer === 0) {
      // Iniciar vuelta gradual a valores base
      targetSize = baseSize;
      targetAlpha = baseAlpha;
      targetSpeedFactor = baseSpeedFactor;
      // partes vuelven a base también
      eyeSizeBase = 18;
      earTiltBase = 0;
      tailLenBase = 28;
    }
  }

  // Interpolaciones suaves para evitar cambios bruscos
  currentSize = lerp(currentSize, targetSize, 0.12);
  currentAlpha = lerp(currentAlpha, targetAlpha, 0.08);
  currentSpeedFactor = lerp(currentSpeedFactor, targetSpeedFactor, 0.08);

  // Partes
  eyeSize = lerp(eyeSize, eyeSizeBase, 0.12);
  earTilt = lerp(earTilt, earTiltBase, 0.12);
  tailLen = lerp(tailLen, tailLenBase, 0.12);

  // Actualizar bounding box aproximada
  logoW = currentSize * 1.8;
  logoH = currentSize * 1.6;

  // --- DIBUJO DE LA CRIATURA ---
  push();
  translate(x, y);
  drawCuteCreature();
  pop();

  // Texto de ejemplo (opcional)
  noStroke();
  fill(0, 150);
  textSize(14);
  text("MSB", x, y + currentSize * 0.55);
}

// ================================
// FUNCIONES DE DIBUJO
// ================================
function drawCuteCreature() {
  // Paleta actual (p5 color objects)
  let pal = paletteColors[currentPalette];

  // --- cuerpo (una forma oval ligera, no geométrica básica) ---
  push();
  noStroke();
  // color principal y transparencia
  let mainCol = pal[0];
  mainCol.setAlpha(currentAlpha);
  fill(mainCol);
  ellipse(0, 0, currentSize * 1.4, currentSize);

  // ligero brillo arriba
  let shine = pal.length > 3 ? pal[3] : color(255);
  shine.setAlpha(currentAlpha * 0.7);
  fill(shine);
  ellipse(-currentSize * 0.15, -currentSize * 0.28, currentSize * 0.5, currentSize * 0.25);
  pop();

  // --- orejas / antenas (mutables) ---
  push();
  stroke(pal[1]);
  strokeWeight(4);
  strokeCap(ROUND);
  noFill();

  // izquierda
  push();
  translate(-currentSize * 0.45, -currentSize * 0.35);
  rotate(-15 + earTilt);
  line(0, 0, -currentSize * 0.35, -currentSize * 0.45);
  // puntito final
  noStroke();
  fill(pal[2]);
  ellipse(-currentSize * 0.35, -currentSize * 0.45, currentSize * 0.18, currentSize * 0.18);
  pop();

  // derecha
  push();
  translate(currentSize * 0.45, -currentSize * 0.35);
  rotate(15 - earTilt);
  stroke(pal[1]);
  strokeWeight(4);
  line(0, 0, currentSize * 0.35, -currentSize * 0.45);
  noStroke();
  fill(pal[2]);
  ellipse(currentSize * 0.35, -currentSize * 0.45, currentSize * 0.18, currentSize * 0.18);
  pop();

  pop();

  // --- cola / tail (mutabble length) ---
  push();
  stroke(pal[1]);
  strokeWeight(3);
  noFill();
  translate(0, currentSize * 0.35);
  // una curva simple estilo "cola"
  beginShape();
  vertex(0, 0);
  bezierVertex(tailLen * 0.2, tailLen * 0.6, tailLen * 0.8, tailLen * 0.6, tailLen, tailLen);
  endShape();
  pop();

  // --- ojo grande (parpadeo, reactivo) ---
  push();
  // ojo blanco
  fill(pal[3] || color(255));
  noStroke();
  ellipse(0, -currentSize * 0.05, eyeSize * 2.2, eyeSize * 1.8);

  // iris
  fill(pal[1]);
  ellipse(0, -currentSize * 0.05, eyeSize * 1.2, eyeSize * 1.2);

  // pupila (pequeña)
  fill(20, 20, 30);
  ellipse(0, -currentSize * 0.05, eyeSize * 0.6, eyeSize * 0.6);

  // Parpadeo si estamos en estado mutado (visualmente durante timer)
  if (stateTimer > 0 && frameCount % 18 < 6) {
    fill(mainCol.levels[0], mainCol.levels[1], mainCol.levels[2], currentAlpha);
    rectMode(CENTER);
    rect(0, -currentSize * 0.05, eyeSize * 2.2, eyeSize * 0.6, 6);
  }
  pop();

  // --- boca simple (cambia cuando la criatura muere o muta) ---
  push();
  noStroke();
  if (stateTimer > 0) {
    // boca más ancha cuando está mutada / excitada
    fill(pal[2]);
    ellipse(0, currentSize * 0.22, currentSize * 0.6, currentSize * 0.3);
  } else {
    fill(20, 20, 30, 180);
    ellipse(0, currentSize * 0.26, currentSize * 0.32, currentSize * 0.18);
  }
  pop();
}

// ================================
// FUNCIONES DE MUTACIÓN / ESTADO
// ================================

// Cambiar estado principal: combina varias reacciones (se llaman subfunciones)
function cambiarEstado() {
  // Establecer duración del estado (frames)
  stateTimer = int(random(80, 180));
  stateDuration = stateTimer;

  // Al menos 2 reacciones (de una lista)
  let actions = ['tam', 'alpha', 'speed', 'parts', 'paleta'];
  shuffle(actions, true);

  // Activamos 2 a 4 reacciones aleatorias
  let count = floor(random(2, 5));
  for (let i = 0; i < count; i++) {
    let a = actions[i];
    if (a === 'tam') mutarTamaño();
    if (a === 'alpha') mutarTransparencia();
    if (a === 'speed') mutarVelocidad();
    if (a === 'parts') mutarPartes();
    if (a === 'paleta') cambiarPaleta();
  }
}

// Cambiar a una paleta coherente (de las definidas)
function cambiarPaleta() {
  // elegir paleta distinta a la actual
  let idx;
  do {
    idx = floor(random(paletteColors.length));
  } while (idx === currentPalette && paletteColors.length > 1);
  currentPalette = idx;
  // aumentar ligeramente alfa para hacerla notar
  targetAlpha = constrain(currentAlpha + random(40, 100), 120, 255);
}

// Mutar tamaño (aumentar o reducir)
function mutarTamaño() {
  // tamaño objetivo aleatorio dentro de un rango
  targetSize = baseSize * random(0.6, 1.35);
}

// Mutar transparencia (targetAlpha ya usada)
function mutarTransparencia() {
  // toggle: puede hacerse más translúcida o más opaca
  if (random() < 0.5) {
    targetAlpha = random(80, 160); // más translúcida
  } else {
    targetAlpha = random(200, 255); // más visible
  }
}

// Mutar velocidad (cambiar factor de velocidad, aceleración o frenar)
function mutarVelocidad() {
  // randomizar factor de velocidad objetivo
  targetSpeedFactor = random(0.5, 1.8);
  // además, podemos sacudir las componentes de velocidad ligeramente
  vx += random(-1.6, 1.6);
  vy += random(-1.2, 1.2);
}

// Mutar partes: ojo, orejas, cola -> cambios visuales reconocibles
function mutarPartes() {
  // ojo más grande o pequeño
  eyeSizeBase = random(10, 28);

  // orejas / antenas más levantadas o caídas
  earTiltBase = random(-18, 28);

  // cola más larga o curta
  tailLenBase = random(12, 70);
}

// --------------------
// UTILS
// --------------------
// Mezclar array in-place (Fisher-Yates), si wantShuffle es true
function shuffle(array, inPlace) {
  // simple wrapper para p5's shuffle si existe
  if (typeof window.shuffle === 'function') {
    return window.shuffle(array, inPlace);
  }
  // fallback JS
  let arr = inPlace ? array : array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// --------------------
// AJUSTE AL CAMBIAR TAMAÑO DE VENTANA
// --------------------
function windowResized() {
  resizeCanvas(windowWidth, 450);
  // reajustar barra si hace falta
  barH = height * 0.4;
}
