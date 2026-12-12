import * as Phaser from 'phaser';

// Contour noir obligatoire du style Webtoon.
export const OUTLINE = 0x000000;
const GOLD = 0xffd700;

// Ligne avec contour noir : un trait noir plus épais, puis le trait coloré par-dessus.
export function drawThickLine(graphics, x1, y1, x2, y2, color, thickness = 2) {
  graphics.lineStyle(thickness + 2, OUTLINE, 1);
  graphics.lineBetween(x1, y1, x2, y2);
  graphics.lineStyle(thickness, color, 1);
  graphics.lineBetween(x1, y1, x2, y2);
  return graphics;
}

// Polygone à remplissage plat et bordure noire.
export function drawPolygon(graphics, points, color, outlineWidth = 3) {
  graphics.fillStyle(color, 1);
  graphics.fillPoints(points, true);
  graphics.lineStyle(outlineWidth, OUTLINE, 1);
  graphics.strokePoints(points, true);
  return graphics;
}

// Forme plate (cercle ou hexagone) au remplissage vif, bordure noire de 3px.
// Retourne un Graphics centré sur (0, 0).
export function createCelShadedShape(scene, type, color, outlineColor = OUTLINE, size = 16) {
  const g = scene.add.graphics();
  g.fillStyle(color, 1);
  g.lineStyle(3, outlineColor, 1);
  if (type === 'circle') {
    g.fillCircle(0, 0, size);
    g.strokeCircle(0, 0, size);
  } else {
    const points = [];
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      points.push({ x: Math.cos(a) * size, y: Math.sin(a) * size });
    }
    g.fillPoints(points, true);
    g.strokePoints(points, true);
  }
  return g;
}


// Bulle de BD : fond blanc cassé, bordure noire de 3px, coins arrondis, queue vers (tailX, tailY).
// Retourne un Container centré sur (x, y). Texte noir pur.
export function createSpeechBubble(scene, x, y, msg, tailX, tailY, maxWidth = 200) {
  const text = scene.add.text(0, 0, msg, {
    fontFamily: 'Courier New', fontSize: '10px', color: '#000000',
    wordWrap: { width: maxWidth - 16 }, align: 'center'
  }).setOrigin(.5);
  const bw = Math.max(48, text.width + 16);
  const bh = text.height + 12;
  const g = scene.add.graphics();
  // Queue : base sur le bord vertical le plus proche de la cible, pointe vers la cible
  const dx = tailX - x, dy = tailY - y;
  const side = dy >= 0 ? 1 : -1;
  const base = side * (bh / 2 - 2);
  const tail = [{ x: -6, y: base }, { x: 6, y: base }, { x: dx, y: dy }];
  // Ombre portée, papier crème, bordure noire, liseré intérieur
  const sh = scene.add.graphics();
  sh.fillStyle(0x000000, 0.35);
  sh.fillRoundedRect(-bw / 2 + 4, -bh / 2 + 5, bw, bh, 9);
  g.fillStyle(0xf6f2e6, 1);
  g.lineStyle(3, OUTLINE, 1);
  g.fillPoints(tail, true);
  g.strokePoints(tail, true);
  g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
  g.lineStyle(3, OUTLINE, 1);
  g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
  g.lineStyle(1, 0xffffff, 0.6);
  g.strokeRoundedRect(-bw / 2 + 3, -bh / 2 + 3, bw - 6, bh - 6, 6);
  return scene.add.container(x, y, [sh, g, text]);
}

// Barre de vie style manhwa : fond noir, bordure blanche épaisse, remplissage qui pulse.
// Retourne le rectangle de remplissage (sa largeur sert de jauge, max = w - 4).
export function createManhwaBar(scene, x, y, w, h, color) {
  const frame = scene.add.graphics();
  frame.fillStyle(0x000000, 1);
  frame.fillRect(x, y, w, h);
  frame.lineStyle(3, 0xffffff, 1);
  frame.strokeRect(x, y, w, h);
  const fill = scene.add.rectangle(x + 2, y + 2, w - 4, h - 4, color).setOrigin(0);
  scene.tweens.add({ targets: fill, alpha: { from: 1, to: 0.7 }, duration: 500, yoyo: true, repeat: -1 });
  return fill;
}


// Speed lines : traits noirs qui traversent l'écran, dessinés dans un Graphics temporaire.
export function spawnSpeedLines(scene, count = 12) {
  const { width: w, height: h } = scene.scale;
  const g = scene.add.graphics().setDepth(800);
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    g.lineStyle(1 + Math.random() * 2, 0x000000, 1);
    g.lineBetween(x, y, x + 60 + Math.random() * 120, y);
  }
  scene.tweens.add({ targets: g, alpha: 0, duration: 300, onComplete: () => g.destroy() });
  return g;
}


// Onomatopée : gros texte à bordure noire épaisse qui tourne, apparaît, puis grossit en s'effaçant.
export function spawnImpactText(scene, x, y, text) {
  const t = scene.add.text(x, y, text, {
    fontFamily: 'Courier New', fontSize: '28px', color: '#ffd700', fontStyle: 'bold',
    stroke: '#000000', strokeThickness: 6
  }).setOrigin(.5).setDepth(950).setRotation(Phaser.Math.FloatBetween(-.35, .35)).setScale(.3);
  scene.tweens.add({ targets: t, scale: 1.2, duration: 150, ease: 'Back.Out' });
  scene.tweens.add({ targets: t, alpha: 0, scale: 1.6, duration: 400, delay: 350, onComplete: () => t.destroy() });
  return t;
}

// Texture de particule 2x2 px, créée une seule fois pour toute la partie.
function ensureDotTexture(scene) {
  if (scene.textures.exists('dot')) return;
  const gfx = scene.make.graphics({ x: 0, y: 0, add: false });
  gfx.fillStyle(0xffffff, 1); gfx.fillRect(0, 0, 2, 2);
  gfx.generateTexture('dot', 2, 2);
  gfx.destroy();
}

// Fil Doré : éclair doré brisé entre deux points, avec des particules dorées.
export function spawnGoldenThread(scene, x1, y1, x2, y2) {
  ensureDotTexture(scene);
  const g = scene.add.graphics().setDepth(940);
  const pts = [{ x: x1, y: y1 }];
  const steps = 5;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    pts.push({ x: x1 + (x2 - x1) * t + Phaser.Math.Between(-12, 12), y: y1 + (y2 - y1) * t + Phaser.Math.Between(-12, 12) });
  }
  pts.push({ x: x2, y: y2 });
  for (let i = 0; i < pts.length - 1; i++) {
    g.lineStyle(5, 0x000000, 1); g.lineBetween(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
    g.lineStyle(2, GOLD, 1); g.lineBetween(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
  }
  scene.tweens.add({ targets: g, alpha: 0, duration: 400, onComplete: () => g.destroy() });
  const emitter = scene.add.particles(x2, y2, 'dot', {
    speed: { min: 40, max: 120 }, lifespan: 400, quantity: 2, tint: GOLD, scale: { start: 1, end: 0 }, emitting: false
  }).setDepth(941);
  emitter.explode(16);
  scene.time.delayedCall(500, () => emitter.destroy());
  return g;
}

// Braises et cendres qui tombent lentement (particules 2x2 px).
export function spawnEmbers(scene) {
  const { width: w, height: h } = scene.scale;
  if (!scene.textures.exists('dot')) {
    const gfx = scene.make.graphics({ x: 0, y: 0, add: false });
    gfx.fillStyle(0xffffff, 1); gfx.fillRect(0, 0, 2, 2);
    gfx.generateTexture('dot', 2, 2);
    gfx.destroy();
  }
  return scene.add.particles(0, -10, 'dot', {
    x: { min: 0, max: w }, lifespan: 6000, speedY: { min: 8, max: 20 }, speedX: { min: -4, max: 4 },
    quantity: 1, frequency: 150, tint: [0xffd700, 0xff6a00, 0xb8b8c8], alpha: { start: 0.8, end: 0 }
  }).setDepth(700);
}
