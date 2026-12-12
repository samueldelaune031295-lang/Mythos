import { P } from '../data/constants.js';

// Art procédural « Webtoon » : tout est peint dans un canvas 2D (dégradés, halos,
// silhouettes, vignettage), puis utilisé comme texture Phaser.
// Aucune image externe : rien à télécharger, rien qui puisse faire un 404.

const C = {
  ink: '#050509', ink2: '#0c0c1a', ink3: '#18182e',
  gold: '#ffd700', goldMid: '#c0a060', goldPale: '#fff4c0',
  red: '#ff0033', redDeep: '#7a0018', redDark: '#3a0008',
  cyan: '#00e5ff', cyanDeep: '#0089a8',
  bone: '#e6e6ee', skin: '#e8b48a', skinShade: '#b9784f',
  hair: '#08080e', steel: '#9a9aae', steelMid: '#6a6a7e', steelDark: '#33333f',
  wood: '#8a5a2e', woodDark: '#452912', fur: '#4a3c3c', furLight: '#7a6a66',
  purple: '#3a2248'
};

// Toutes les textures de personnage font 112 x 152, les pieds à y = 142.
export const CHAR_W = 112, CHAR_H = 152, CHAR_FEET = 142;

const CLASS_ART = {
  tisseur:  { capeA: '#3a3a5e', capeB: '#0e0e1a', coatA: '#32324f', coatB: '#141226', trim: C.gold,      eye: '#ffe600', hair: '#111119', helm: false, book: false, shield: false },
  veilleur: { capeA: '#434760', capeB: '#101219', coatA: '#565a72', coatB: '#22252f', trim: C.goldMid,   eye: '#ffd700', hair: '#22222c', helm: true,  book: false, shield: true  },
  conteur:  { capeA: '#3c2858', capeB: '#100a1a', coatA: '#40305e', coatB: '#191226', trim: C.cyan,       eye: '#9ff4ff', hair: '#111119', helm: false, book: true,  shield: false }
};

/* ------------------------------------------------------------------ outils */

function paint(scene, key, w, h, fn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  fn(tex.getContext(), w, h);
  tex.refresh();
}

function lin(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  stops.forEach(s => g.addColorStop(s[0], s[1]));
  return g;
}

function rad(ctx, x, y, r0, r1, stops) {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  stops.forEach(s => g.addColorStop(s[0], s[1]));
  return g;
}

function path(ctx, pts, close = true) {
  ctx.beginPath();
  pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  if (close) ctx.closePath();
}

// Contour noir du style Webtoon, posé par-dessus les aplats.
function ink(ctx, width = 2.5) {
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = C.ink;
}

function glow(ctx, x, y, r, color, a = 0.5) {
  ctx.fillStyle = rad(ctx, x, y, 0, r, [[0, color.replace('rgb', 'rgba').replace(')', `,${a})`)], [1, 'rgba(0,0,0,0)']]);
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}

function softGlow(ctx, x, y, r, rgba) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
}

function shadow(ctx, rx = 30, ry = 7) {
  const g = ctx.createRadialGradient(CHAR_W / 2, CHAR_FEET, 0, CHAR_W / 2, CHAR_FEET, rx);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(CHAR_W / 2, CHAR_FEET, rx, ry, 0, 0, 7); ctx.fill();
}

function vignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.32, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.6, 'rgba(0,0,0,0.30)');
  g.addColorStop(1, 'rgba(0,0,0,0.85)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function stars(ctx, w, h, n) {
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w, y = Math.random() * h * 0.85;
    const r = Math.random() * 1.2 + 0.25, a = Math.random() * 0.65 + 0.12;
    ctx.fillStyle = `rgba(222,228,255,${a})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
}

function redMoon(ctx, x, y, r) {
  softGlow(ctx, x, y, r * 3.6, 'rgba(255,0,51,0.28)');
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r * 1.05);
  g.addColorStop(0, '#ff8a98');
  g.addColorStop(0.45, '#c8002a');
  g.addColorStop(1, '#38000c');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(60,0,14,0.45)';
  [[-0.30, 0.20, 0.16], [0.26, -0.28, 0.12], [0.10, 0.44, 0.10], [-0.44, -0.14, 0.09]].forEach(([dx, dy, rr]) => {
    ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, rr * r, 0, 7); ctx.fill();
  });
  ctx.strokeStyle = 'rgba(255,120,140,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
}

// Silhouettes d'arbres morts et de ruines, alignées en bas ; répétées pour un défilement continu.
function treeSilhouette(ctx, x, base, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, base);
  ctx.lineTo(x - 1.6 * s, base - 34 * s);
  ctx.lineTo(x + 1.6 * s, base - 34 * s);
  ctx.lineTo(x + 3 * s, base);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
  [[-1, -34, -9, -50], [1, -34, 9, -50], [-0.4, -30, -5, -58], [0.6, -33, 4, -44]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x + x1 * s, base + y1 * s);
    ctx.lineTo(x + x2 * s, base + y2 * s);
    ctx.stroke();
  });
}

/* ------------------------------------------------------------ personnages */

function heroArt(ctx, cls) {
  const o = CLASS_ART[cls] || CLASS_ART.tisseur;
  shadow(ctx, 30, 7);
  const cx = CHAR_W / 2;
  // Halo de détachement : le personnage se lit sur un fond noir
  softGlow(ctx, cx, 72, 54, 'rgba(255,215,0,0.10)');
  softGlow(ctx, cx, 34, 28, 'rgba(150,170,230,0.12)');

  // Cape derrière le corps
  const cape = [[cx, 26], [cx + 30, 44], [cx + 40, 120], [cx + 22, 138], [cx, 130], [cx - 22, 138], [cx - 40, 120], [cx - 30, 44]];
  ctx.fillStyle = lin(ctx, 20, 140, [[0, o.capeA], [1, o.capeB]]);
  path(ctx, cape); ctx.fill();
  ink(ctx, 2.5); ctx.stroke();

  // Manteau / plastron
  const coat = [[cx, 32], [cx + 22, 52], [cx + 26, 118], [cx + 12, 136], [cx, 130], [cx - 12, 136], [cx - 26, 118], [cx - 22, 52]];
  ctx.fillStyle = lin(ctx, 30, 136, [[0, o.coatA], [0.55, o.coatB], [1, '#050509']]);
  path(ctx, coat); ctx.fill();
  ink(ctx, 2.5); ctx.stroke();

  // Liseré lumineux sur le bord gauche (rim light)
  ctx.strokeStyle = o.trim; ctx.lineWidth = 2.4; ctx.globalAlpha = 0.95;
  path(ctx, [[cx - 22, 52], [cx - 26, 118], [cx - 12, 136]]); ctx.stroke();
  ctx.globalAlpha = 1;

  // Revers et coutures
  ctx.strokeStyle = 'rgba(0,0,0,0.65)'; ctx.lineWidth = 1.4;
  path(ctx, [[cx, 36], [cx - 10, 76], [cx - 6, 120]]); ctx.stroke();
  path(ctx, [[cx, 36], [cx + 10, 76], [cx + 6, 120]]); ctx.stroke();
  ctx.strokeStyle = o.trim; ctx.globalAlpha = 0.85; ctx.lineWidth = 1.3;
  path(ctx, [[cx, 34], [cx - 12, 74], [cx - 8, 116]]); ctx.stroke();
  path(ctx, [[cx, 34], [cx + 12, 74], [cx + 8, 116]]); ctx.stroke();
  ctx.globalAlpha = 1;

  // Bras
  ctx.strokeStyle = '#0b0b14'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 24, 58); ctx.lineTo(cx - 32, 104); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 24, 58); ctx.lineTo(cx + 32, 104); ctx.stroke();
  ctx.strokeStyle = o.trim; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.5;
  ctx.beginPath(); ctx.moveTo(cx - 28, 58); ctx.lineTo(cx - 36, 102); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 28, 58); ctx.lineTo(cx + 36, 102); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#12121e';
  ctx.beginPath(); ctx.arc(cx - 33, 108, 5.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 33, 108, 5.5, 0, 7); ctx.fill();

  // Épaules
  ctx.fillStyle = o.coatA;
  ctx.beginPath(); ctx.ellipse(cx - 24, 52, 11, 8, -0.3, 0, 7); ctx.fill(); ink(ctx, 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx + 24, 52, 11, 8, 0.3, 0, 7); ctx.fill(); ctx.stroke();

  if (o.helm) {
    // Heaume de Veilleur
    ctx.fillStyle = lin(ctx, 16, 46, [[0, C.steel], [1, C.steelDark]]);
    path(ctx, [[cx - 11, 18], [cx + 11, 18], [cx + 13, 44], [cx, 50], [cx - 13, 44]]); ctx.fill(); ink(ctx, 2.2); ctx.stroke();
    ctx.fillStyle = '#050509';
    ctx.fillRect(cx - 9, 32, 18, 5);
    softGlow(ctx, cx, 34, 9, 'rgba(255,215,0,0.85)');
  } else {
    // Visage
    ctx.fillStyle = C.skin;
    ctx.beginPath(); ctx.ellipse(cx, 34, 11, 13, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.skinShade; ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.ellipse(cx + 5, 36, 6, 11, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    // Cheveux en pics
    ctx.fillStyle = o.hair;
    path(ctx, [[cx - 11, 30], [cx - 17, 12], [cx - 8, 21], [cx - 9, 6], [cx - 1, 19], [cx, 3],
               [cx + 4, 19], [cx + 11, 7], [cx + 9, 21], [cx + 18, 15], [cx + 11, 30], [cx, 26]]);
    ctx.fill();
    ink(ctx, 1.8); ctx.stroke();
  }

  // Emblème de classe et accessoires
  if (cls === 'veilleur') {
    ctx.fillStyle = lin(ctx, 66, 104, [[0, '#3f4250'], [1, '#14151c']]);
    ctx.beginPath(); ctx.ellipse(cx - 34, 86, 15, 20, 0, 0, 7); ctx.fill(); ink(ctx, 2.2); ctx.stroke();
    ctx.strokeStyle = C.goldMid; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 34, 72); ctx.lineTo(cx - 34, 100); ctx.moveTo(cx - 42, 86); ctx.lineTo(cx - 26, 86); ctx.stroke();
  } else if (cls === 'conteur') {
    ctx.save();
    ctx.translate(cx - 33, 96); ctx.rotate(-0.22);
    ctx.fillStyle = '#141422'; ctx.fillRect(-8, -10, 16, 20);
    softGlow(ctx, 0, 0, 20, 'rgba(0,229,255,0.55)');
    ctx.fillStyle = '#f0f4ff'; ctx.fillRect(-6, -8, 12, 16);
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-5, -4 + i * 5); ctx.lineTo(5, -4 + i * 5); ctx.stroke(); }
    ctx.restore();
  } else {
    // Fil Doré qui s'enroule autour du Tisseur
    ctx.strokeStyle = C.gold; ctx.lineWidth = 2; ctx.shadowColor = C.gold; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(cx - 34, 44);
    ctx.bezierCurveTo(cx - 52, 70, cx + 48, 74, cx + 26, 108);
    ctx.stroke();
    ctx.shadowBlur = 0;
    softGlow(ctx, cx, 88, 14, 'rgba(255,215,0,0.35)');
  }

  // Yeux lumineux (sauf heaume)
  if (!o.helm) {
    softGlow(ctx, cx - 4, 35, 6, 'rgba(255,230,0,0.55)');
    softGlow(ctx, cx + 6, 35, 6, 'rgba(255,230,0,0.55)');
    ctx.fillStyle = o.eye;
    ctx.beginPath(); ctx.arc(cx - 4, 35, 1.7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 6, 35, 1.7, 0, 7); ctx.fill();
  }
}

function wolfArt(ctx) {
  shadow(ctx, 34, 8);
  const cx = CHAR_W / 2;
  softGlow(ctx, cx + 4, 64, 48, 'rgba(255,0,51,0.14)');
  softGlow(ctx, cx - 4, 70, 42, 'rgba(190,210,255,0.10)');

  // Fourrure du garrot, en plusieurs masses
  ctx.fillStyle = lin(ctx, 30, 132, [[0, '#86706c'], [0.6, '#4e3e3c'], [1, '#221818']]);
  path(ctx, [[cx - 34, 120], [cx - 30, 60], [cx - 14, 38], [cx + 16, 34], [cx + 38, 52], [cx + 34, 96], [cx + 22, 132]]);
  ctx.fill(); ink(ctx, 3); ctx.stroke();

  // Mèches de fourrure claires
  ctx.strokeStyle = C.furLight; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.8;
  [[-26, 62, -16, 78], [-18, 46, -8, 66], [6, 42, 10, 62], [22, 56, 16, 76]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(cx + x1, y1); ctx.lineTo(cx + x2, y2); ctx.stroke();
  });
  ctx.globalAlpha = 1;

  // Oreilles
  ctx.fillStyle = '#241c1c';
  path(ctx, [[cx - 26, 40], [cx - 34, 10], [cx - 12, 30]]); ctx.fill(); ink(ctx, 2.2); ctx.stroke();
  path(ctx, [[cx + 4, 30], [cx + 16, 8], [cx + 24, 40]]); ctx.fill(); ink(ctx, 2.2); ctx.stroke();

  // Tête et museau
  ctx.fillStyle = lin(ctx, 30, 96, [[0, '#937c78'], [1, '#4a3838']]);
  path(ctx, [[cx - 16, 34], [cx + 14, 32], [cx + 34, 56], [cx + 30, 78], [cx + 6, 92], [cx - 18, 84], [cx - 22, 56]]);
  ctx.fill(); ink(ctx, 3); ctx.stroke();

  // Gueule ouverte : gosier sombre, crocs
  ctx.fillStyle = '#220008';
  path(ctx, [[cx + 2, 62], [cx + 33, 66], [cx + 26, 84], [cx + 4, 80]]); ctx.fill();
  ctx.strokeStyle = '#0a0004'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = C.bone;
  [[6, 64, 4], [14, 66, 4], [22, 68, 3]].forEach(([x, y, w]) => {
    path(ctx, [[cx + x, y], [cx + x + w, y], [cx + x + w / 2, y + 9]]); ctx.fill();
  });
  [[8, 82, 3], [17, 83, 3]].forEach(([x, y, w]) => {
    path(ctx, [[cx + x, y], [cx + x + w, y], [cx + x + w / 2, y - 8]]); ctx.fill();
  });

  // Nez
  ctx.fillStyle = '#0a0a0c';
  ctx.beginPath(); ctx.ellipse(cx + 35, 60, 5, 4, 0.1, 0, 7); ctx.fill();

  // Œil rouge en amande
  softGlow(ctx, cx + 8, 50, 12, 'rgba(255,0,51,0.55)');
  ctx.fillStyle = C.red;
  path(ctx, [[cx + 1, 48], [cx + 12, 44], [cx + 18, 51], [cx + 8, 53]]); ctx.fill();
  ctx.fillStyle = '#1a0006';
  ctx.beginPath(); ctx.arc(cx + 11, 49, 1.6, 0, 7); ctx.fill();

  // Cicatrices
  ctx.strokeStyle = 'rgba(255,120,130,0.35)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx - 6, 40); ctx.lineTo(cx - 2, 56); ctx.stroke();
}

function ghostArt(ctx) {
  const cx = CHAR_W / 2;
  softGlow(ctx, cx, 70, 54, 'rgba(190,214,236,0.20)');

  // Traînées qui s'effacent vers le bas
  for (let i = 0; i < 5; i++) {
    const x = cx - 22 + i * 11;
    const g = ctx.createLinearGradient(0, 80, 0, 150);
    g.addColorStop(0, 'rgba(230,236,248,0.55)');
    g.addColorStop(1, 'rgba(230,236,248,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 2.4 - i * 0.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 86);
    ctx.bezierCurveTo(x - 5, 110, x + 6, 128, x + (i - 2) * 4, 148);
    ctx.stroke();
  }

  // Corps en suaire
  ctx.fillStyle = lin(ctx, 24, 110, [[0, 'rgba(238,242,252,0.92)'], [0.55, 'rgba(196,210,230,0.62)'], [1, 'rgba(150,170,200,0.10)']]);
  path(ctx, [[cx - 24, 34], [cx + 24, 34], [cx + 28, 84], [cx + 16, 100], [cx + 6, 88], [cx, 104],
             [cx - 8, 88], [cx - 18, 100], [cx - 28, 84]]);
  ctx.fill();
  ink(ctx, 2.6); ctx.stroke();

  // Capuche
  ctx.fillStyle = lin(ctx, 16, 62, [[0, 'rgba(248,250,255,0.95)'], [1, 'rgba(170,190,220,0.5)']]);
  ctx.beginPath(); ctx.ellipse(cx, 40, 22, 24, 0, 0, 7); ctx.fill();
  ink(ctx, 2.6); ctx.stroke();
  ctx.fillStyle = 'rgba(10,14,24,0.92)';
  ctx.beginPath(); ctx.ellipse(cx, 42, 15, 17, 0, 0, 7); ctx.fill();

  // Yeux vides qui luisent
  softGlow(ctx, cx - 6, 42, 10, 'rgba(0,229,255,0.55)');
  softGlow(ctx, cx + 6, 42, 10, 'rgba(0,229,255,0.55)');
  ctx.fillStyle = C.cyan;
  ctx.beginPath(); ctx.ellipse(cx - 6, 42, 2.4, 4, 0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 6, 42, 2.4, 4, -0.2, 0, 7); ctx.fill();

  // Larme brillante
  ctx.fillStyle = 'rgba(0,229,255,0.9)';
  ctx.beginPath(); ctx.ellipse(cx + 1, 52, 1.6, 3.4, 0, 0, 7); ctx.fill();
}

function witchArt(ctx) {
  shadow(ctx, 28, 6);
  const cx = CHAR_W / 2;
  softGlow(ctx, cx, 66, 46, 'rgba(0,229,255,0.12)');
  softGlow(ctx, cx, 40, 26, 'rgba(255,0,51,0.10)');

  // Bâton et orbe
  ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 36, 132); ctx.lineTo(cx + 30, 22); ctx.stroke();
  ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx + 36, 132); ctx.lineTo(cx + 30, 22); ctx.stroke();
  softGlow(ctx, cx + 29, 18, 26, 'rgba(0,229,255,0.55)');
  ctx.fillStyle = rad(ctx, cx + 29, 18, 1, 9, [[0, '#e8ffff'], [0.5, C.cyan], [1, C.cyanDeep]]);
  ctx.beginPath(); ctx.arc(cx + 29, 18, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(cx + 29, 18, 8, 0, 7); ctx.stroke();

  // Robe
  ctx.fillStyle = lin(ctx, 40, 140, [[0, '#6a4078'], [0.6, '#4a2a5c'], [1, '#160c20']]);
  path(ctx, [[cx - 16, 42], [cx + 16, 42], [cx + 38, 138], [cx - 38, 138]]);
  ctx.fill(); ink(ctx, 3); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1.4;
  [[-8, 60, -16, 132], [6, 62, 12, 132]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(cx + x1, y1); ctx.lineTo(cx + x2, y2); ctx.stroke();
  });

  // Visage dans l'ombre
  ctx.fillStyle = '#08060c';
  ctx.beginPath(); ctx.ellipse(cx, 38, 12, 13, 0, 0, 7); ctx.fill();
  ink(ctx, 2); ctx.stroke();
  softGlow(ctx, cx - 4, 38, 7, 'rgba(220,240,255,0.5)');
  softGlow(ctx, cx + 4, 38, 7, 'rgba(220,240,255,0.5)');
  ctx.fillStyle = '#e8faff';
  ctx.beginPath(); ctx.arc(cx - 4, 38, 1.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 4, 38, 1.5, 0, 7); ctx.fill();

  // Chapeau pointu exagéré
  ctx.fillStyle = lin(ctx, 4, 40, [[0, '#2a1836'], [1, '#0a0510']]);
  path(ctx, [[cx - 34, 24], [cx + 34, 24], [cx + 26, 18], [cx - 26, 18]]); ctx.fill(); ink(ctx, 2.6); ctx.stroke();
  path(ctx, [[cx - 20, 18], [cx + 20, 18], [cx + 4, -24], [cx - 6, -12]]); ctx.fill(); ink(ctx, 2.6); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,229,255,0.55)'; ctx.lineWidth = 1.6;
  path(ctx, [[cx - 18, 18], [cx + 18, 18]]); ctx.stroke();
  ctx.fillStyle = C.cyan;
  ctx.beginPath(); ctx.arc(cx + 4, -24, 2.4, 0, 7); ctx.fill();
}

function knightArt(ctx) {
  shadow(ctx, 36, 8);
  const cx = CHAR_W / 2;
  softGlow(ctx, cx, 70, 50, 'rgba(160,180,255,0.12)');
  softGlow(ctx, cx, 26, 20, 'rgba(255,0,51,0.16)');

  // Grande épée plantée
  ctx.strokeStyle = '#24242e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(cx + 34, 132); ctx.lineTo(cx + 34, 44); ctx.stroke();
  ctx.strokeStyle = C.steel; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx + 34, 130); ctx.lineTo(cx + 34, 46); ctx.stroke();
  ctx.strokeStyle = C.steelDark; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx + 22, 46); ctx.lineTo(cx + 46, 46); ctx.stroke();

  // Torse massif
  ctx.fillStyle = lin(ctx, 30, 132, [[0, '#b8b8cc'], [0.45, '#7e7e96'], [1, '#3e3e4e']]);
  path(ctx, [[cx - 20, 34], [cx + 20, 34], [cx + 30, 92], [cx + 20, 132], [cx - 20, 132], [cx - 30, 92]]);
  ctx.fill(); ink(ctx, 3); ctx.stroke();

  // Lignes brisées de l'armure
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2;
  [[-16, 50, -4, 62], [-4, 62, -10, 78], [4, 44, 14, 58], [14, 58, 6, 74], [-18, 96, -2, 104], [4, 96, 18, 106]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(cx + x1, y1); ctx.lineTo(cx + x2, y2); ctx.stroke();
  });

  // Épaulières
  ctx.fillStyle = lin(ctx, 22, 52, [[0, '#b0b0c2'], [1, '#4a4a58']]);
  ctx.beginPath(); ctx.ellipse(cx - 28, 46, 13, 10, -0.35, 0, 7); ctx.fill(); ink(ctx, 2.4); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx + 28, 46, 13, 10, 0.35, 0, 7); ctx.fill(); ctx.stroke();

  // Heaume vide, lueur rouge à l'intérieur
  ctx.fillStyle = lin(ctx, 6, 40, [[0, '#b8b8c8'], [0.6, C.steelMid], [1, C.steelDark]]);
  path(ctx, [[cx - 14, 8], [cx + 14, 8], [cx + 16, 34], [cx, 42], [cx - 16, 34]]);
  ctx.fill(); ink(ctx, 2.6); ctx.stroke();
  ctx.fillStyle = '#030306';
  path(ctx, [[cx - 11, 22], [cx + 11, 22], [cx + 9, 34], [cx - 9, 34]]); ctx.fill();
  softGlow(ctx, cx, 28, 16, 'rgba(255,0,51,0.75)');
  ctx.fillStyle = 'rgba(255,60,90,0.95)';
  ctx.beginPath(); ctx.ellipse(cx - 3, 28, 1.6, 2.6, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 3, 28, 1.6, 2.6, 0, 0, 7); ctx.fill();

  // Plume noire du casque
  ctx.strokeStyle = '#0a0a12'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, 8); ctx.bezierCurveTo(cx + 6, 0, cx + 16, -6, cx + 22, -14); ctx.stroke();
}

function birdArt(ctx) {
  shadow(ctx, 20, 5);
  const cx = CHAR_W / 2;
  softGlow(ctx, cx, 60, 36, 'rgba(255,0,51,0.14)');

  // Ailes déployées
  ctx.fillStyle = lin(ctx, 30, 90, [[0, '#20202c'], [1, '#08080e']]);
  path(ctx, [[cx - 4, 46], [cx - 44, 30], [cx - 30, 56], [cx - 8, 62]]); ctx.fill(); ink(ctx, 2.2); ctx.stroke();
  path(ctx, [[cx + 4, 46], [cx + 44, 30], [cx + 30, 56], [cx + 8, 62]]); ctx.fill(); ink(ctx, 2.2); ctx.stroke();

  // Corps
  ctx.fillStyle = lin(ctx, 40, 120, [[0, '#2a2a38'], [1, '#0a0a12']]);
  ctx.beginPath(); ctx.ellipse(cx, 70, 18, 28, 0, 0, 7); ctx.fill();
  ink(ctx, 2.6); ctx.stroke();

  // Plumes
  ctx.strokeStyle = 'rgba(120,130,160,0.45)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(cx - 12 + i * 5, 52);
    ctx.lineTo(cx - 10 + i * 5, 88);
    ctx.stroke();
  }

  // Tête, bec, œil rouge
  ctx.fillStyle = '#1a1a26';
  ctx.beginPath(); ctx.arc(cx + 2, 40, 13, 0, 7); ctx.fill(); ink(ctx, 2.4); ctx.stroke();
  ctx.fillStyle = '#3a3a30';
  path(ctx, [[cx + 12, 38], [cx + 26, 44], [cx + 12, 48]]); ctx.fill(); ink(ctx, 1.8); ctx.stroke();
  softGlow(ctx, cx + 5, 37, 8, 'rgba(255,0,51,0.7)');
  ctx.fillStyle = C.red;
  ctx.beginPath(); ctx.arc(cx + 5, 37, 2, 0, 7); ctx.fill();

  // Serres
  ctx.strokeStyle = '#5a5a48'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 8, 98); ctx.lineTo(cx - 12, 106); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 6, 98); ctx.lineTo(cx + 10, 106); ctx.stroke();
}

function puppetArt(ctx) {
  shadow(ctx, 20, 5);
  const cx = CHAR_W / 2;
  softGlow(ctx, cx, 62, 38, 'rgba(255,180,80,0.12)');

  // Fils
  ctx.strokeStyle = 'rgba(200,205,225,0.55)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx - 8, 0); ctx.lineTo(cx - 22, 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 8, 0); ctx.lineTo(cx + 22, 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, 34); ctx.stroke();

  // Jambes de bois
  ctx.strokeStyle = C.woodDark; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 6, 100); ctx.lineTo(cx - 12, 136); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 6, 100); ctx.lineTo(cx + 12, 136); ctx.stroke();
  ctx.strokeStyle = C.wood; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(cx - 6, 100); ctx.lineTo(cx - 12, 136); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 6, 100); ctx.lineTo(cx + 12, 136); ctx.stroke();

  // Bras
  ctx.strokeStyle = C.woodDark; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx - 14, 58); ctx.lineTo(cx - 28, 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 14, 58); ctx.lineTo(cx + 26, 92); ctx.stroke();
  ctx.strokeStyle = C.wood; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(cx - 14, 58); ctx.lineTo(cx - 28, 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 14, 58); ctx.lineTo(cx + 26, 92); ctx.stroke();

  // Corps de bois peint
  ctx.fillStyle = lin(ctx, 40, 110, [[0, '#a0703c'], [0.6, C.wood], [1, '#3a2210']]);
  path(ctx, [[cx - 16, 50], [cx + 16, 50], [cx + 18, 104], [cx - 18, 104]]);
  ctx.fill(); ink(ctx, 2.6); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.2;
  [[-12, 66, 12, 68], [-12, 80, 12, 82], [-12, 94, 12, 96]].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath(); ctx.moveTo(cx + x1, y1); ctx.lineTo(cx + x2, y2); ctx.stroke();
  });
  ctx.strokeStyle = C.red; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(cx, 52); ctx.lineTo(cx, 102); ctx.stroke();

  // Tête ronde de bois
  ctx.fillStyle = lin(ctx, 18, 50, [[0, '#e2c9a6'], [1, '#a8825a']]);
  ctx.beginPath(); ctx.arc(cx, 34, 15, 0, 7); ctx.fill(); ink(ctx, 2.6); ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.arc(cx + 6, 36, 12, -1.1, 1.1); ctx.fill();
  ctx.fillStyle = '#05050a';
  ctx.beginPath(); ctx.arc(cx - 5, 33, 2.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 5, 33, 2.4, 0, 7); ctx.fill();
  // Bouche cousue
  ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(cx - 6, 44); ctx.lineTo(cx + 6, 44); ctx.stroke();
  for (let i = -5; i <= 5; i += 2.5) {
    ctx.beginPath(); ctx.moveTo(cx + i, 42); ctx.lineTo(cx + i, 46); ctx.stroke();
  }
  // Joues peintes
  ctx.fillStyle = 'rgba(255,0,51,0.35)';
  ctx.beginPath(); ctx.arc(cx - 10, 40, 3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 10, 40, 3, 0, 7); ctx.fill();
}

function villagerArt(ctx) {
  shadow(ctx, 24, 6);
  const cx = CHAR_W / 2;
  softGlow(ctx, cx, 64, 38, 'rgba(255,215,0,0.10)');

  // Cape de villageois
  ctx.fillStyle = lin(ctx, 40, 138, [[0, '#26304a'], [1, '#0a0c14']]);
  path(ctx, [[cx - 18, 46], [cx + 18, 46], [cx + 26, 136], [cx - 26, 136]]);
  ctx.fill(); ink(ctx, 2.4); ctx.stroke();

  // Lanterne à la main
  ctx.strokeStyle = '#1a1a22'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx + 24, 80); ctx.lineTo(cx + 28, 96); ctx.stroke();
  softGlow(ctx, cx + 28, 102, 16, 'rgba(255,215,0,0.55)');
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(cx + 23, 96, 10, 12);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.strokeRect(cx + 23, 96, 10, 12);

  // Tête encapuchonnée
  ctx.fillStyle = '#101018';
  ctx.beginPath(); ctx.ellipse(cx, 36, 14, 15, 0, 0, 7); ctx.fill(); ink(ctx, 2.4); ctx.stroke();
  ctx.fillStyle = 'rgba(60,50,60,0.9)';
  ctx.beginPath(); ctx.ellipse(cx, 40, 9, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#c8c8d8';
  ctx.beginPath(); ctx.arc(cx - 3, 38, 1.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 3, 38, 1.4, 0, 7); ctx.fill();
}

/* -------------------------------------------------------------- décors */

function paintTitre(ctx, w, h) {
  ctx.fillStyle = lin(ctx, 0, h, [[0, '#04040a'], [0.5, '#0a0a16'], [1, '#05050b']]);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = rad(ctx, w / 2, h * 0.5, 10, 250, [[0, 'rgba(255,215,0,0.16)'], [0.45, 'rgba(255,215,0,0.05)'], [1, 'rgba(255,215,0,0)']]);
  ctx.fillRect(0, 0, w, h);
  redMoon(ctx, w * 0.82, h * 0.26, 26);
  stars(ctx, w, h, 240);
  // Ligne d'horizon et brume
  ctx.fillStyle = lin(ctx, h * 0.66, h, [[0, 'rgba(8,8,16,0)'], [1, 'rgba(4,4,9,0.95)']]);
  ctx.fillRect(0, h * 0.66, w, h * 0.34);
  for (let i = 0; i < 7; i++) treeSilhouette(ctx, 20 + i * 76, h * 0.94, 1.1, 'rgba(6,6,12,0.9)');
  vignette(ctx, w, h);
}

function paintCiel(ctx, w, h) {
  ctx.fillStyle = lin(ctx, 0, h, [[0, '#05050c'], [0.55, '#0c0c1c'], [1, '#101020']]);
  ctx.fillRect(0, 0, w, h);
  redMoon(ctx, w * 0.78, h * 0.24, 24);
  stars(ctx, w, h, 220);
  ctx.fillStyle = rad(ctx, w * 0.2, h * 0.8, 10, 200, [[0, 'rgba(0,229,255,0.05)'], [1, 'rgba(0,229,255,0)']]);
  ctx.fillRect(0, 0, w, h);
}

function paintNuages(ctx, w, h) {
  for (let pass = 0; pass < 3; pass++) {
    const alpha = 0.20 + pass * 0.14, yBase = h * (0.35 + pass * 0.22);
    ctx.fillStyle = `rgba(6,6,14,${alpha})`;
    for (let i = 0; i < 7; i++) {
      const cx = ((i * 71 + pass * 37) % w);
      const cy = yBase + (i % 3) * 8;
      const rw = 34 + (i % 4) * 12;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw, 9 + (i % 3) * 3, 0, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + rw * 0.55, cy + 3, rw * 0.6, 7 + (i % 2) * 3, 0, 0, 7);
      ctx.fill();
    }
  }
}

function paintRuines(ctx, w, h, dungeon) {
  const forest = dungeon === 'foret-des-murmures';
  // Arbres morts, en deux rangs pour la profondeur
  for (let i = 0; i < 7; i++) treeSilhouette(ctx, i * 76 + 18, h, 0.75, 'rgba(8,10,14,0.85)');
  for (let i = 0; i < 5; i++) treeSilhouette(ctx, i * 104 + 40, h + 6, 1.25, 'rgba(3,4,8,0.95)');

  // Ruines : arches et piliers brisés
  ctx.strokeStyle = 'rgba(20,22,32,1)'; ctx.lineWidth = 9;
  [[40, 22], [190, 34], [330, 18], [440, 30]].forEach(([x, top]) => {
    ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x, top + 24); ctx.stroke();
    if (x % 2 === 0) {
      ctx.beginPath(); ctx.moveTo(x, top + 24); ctx.quadraticCurveTo(x + 26, top + 6, x + 52, top + 24); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 52, h); ctx.lineTo(x + 52, top + 24); ctx.stroke();
    }
  });

  if (!forest) {
    // Toits du village, en silhouette
    ctx.fillStyle = '#04040a';
    [[60, 120], [150, 104], [246, 116], [344, 100]].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.moveTo(x - 34, y); ctx.lineTo(x, y - 28); ctx.lineTo(x + 34, y);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 26, y, 52, 22);
      softGlow(ctx, x, y + 16, 14, 'rgba(255,180,60,0.28)');
      ctx.fillStyle = '#f0b050';
      ctx.fillRect(x - 4, y + 6, 8, 8);
      ctx.fillStyle = '#04040a';
    });
  } else {
    // Brume du sous-bois
    ctx.fillStyle = lin(ctx, h * 0.3, h, [[0, 'rgba(0,229,255,0)'], [1, 'rgba(0,229,255,0.07)']]);
    ctx.fillRect(0, h * 0.3, w, h * 0.7);
  }
}

function paintSol(ctx, w, h, boss) {
  ctx.fillStyle = lin(ctx, 0, h, [[0, boss ? '#1b1016' : '#161a26'], [1, '#05060b']]);
  ctx.fillRect(0, 0, w, h);

  const rows = 5, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh, off = (r % 2) * 28;
    for (let x = -off; x < w; x += 76) {
      const v = Math.random();
      ctx.fillStyle = v < 0.2 ? 'rgba(8,10,16,0.9)' : `rgba(48,54,72,${0.16 + v * 0.22})`;
      ctx.fillRect(x + 2, y + 2, 73, rh - 3);
      ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 2;
      ctx.strokeRect(x + 2, y + 2, 73, rh - 3);
    }
  }

  // Fissures qui luisent rouge
  for (let i = 0; i < 5; i++) {
    const x0 = (i + 0.5) * (w / 5);
    ctx.beginPath(); ctx.moveTo(x0, 0);
    let x = x0, y = 0;
    while (y < h) { y += 8 + Math.random() * 14; x += (Math.random() - 0.5) * 14; ctx.lineTo(x, y); }
    ctx.strokeStyle = 'rgba(255,0,51,0.18)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,70,100,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
  }

  ctx.fillStyle = rad(ctx, w / 2, h, h * 0.2, h * 1.2, [[0, 'rgba(255,0,51,0.16)'], [1, 'rgba(255,0,51,0)']]);
  ctx.fillRect(0, 0, w, h);
}

function paintArene(ctx, w, h, boss) {
  const hz = h * 0.62;
  ctx.fillStyle = lin(ctx, 0, hz, [[0, boss ? '#180409' : '#05060c'], [1, boss ? '#2c0a12' : '#10131e']]);
  ctx.fillRect(0, 0, w, hz);
  redMoon(ctx, w * 0.2, h * 0.24, 16);
  stars(ctx, w, hz, 130);

  // Sol en perspective
  const g = ctx.createLinearGradient(0, hz, 0, h);
  g.addColorStop(0, boss ? '#3a1620' : '#1e2434');
  g.addColorStop(1, '#04050a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, hz); ctx.lineTo(w, hz); ctx.lineTo(w * 1.25, h); ctx.lineTo(-w * 0.25, h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.9)'; ctx.lineWidth = 3; ctx.stroke();

  // Fissures dès le point de fuite
  [-0.34, -0.12, 0.08, 0.3].forEach((f, i) => {
    ctx.beginPath();
    ctx.moveTo(w / 2 + f * w * 0.1, hz);
    let x = w / 2 + f * w * 0.1, y = hz;
    while (y < h) {
      y += 10 + Math.random() * 10;
      x += f * 16 + (Math.random() - 0.5) * 10;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(255,0,51,${0.12 + i * 0.02})`; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,80,110,0.85)'; ctx.lineWidth = 1.5; ctx.stroke();
  });

  ctx.fillStyle = rad(ctx, w / 2, hz, 6, h * 0.5, [[0, 'rgba(255,215,0,0.12)'], [1, 'rgba(255,215,0,0)']]);
  ctx.fillRect(0, 0, w, h);
  vignette(ctx, w, h);
}

function paintVignette(ctx, w, h) { vignette(ctx, w, h); }

function paintGrain(ctx, w, h) {
  for (let i = 0; i < 2200; i++) {
    const a = Math.random() * 0.05;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.6})`;
    ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
  }
}

/* --------------------------------------------------------------- build */

const CHARS = {
  char_tisseur: ctx => heroArt(ctx, 'tisseur'),
  char_veilleur: ctx => heroArt(ctx, 'veilleur'),
  char_conteur: ctx => heroArt(ctx, 'conteur'),
  char_villageois: villagerArt,
  char_loup: wolfArt,
  char_fantome: ghostArt,
  char_sorciere: witchArt,
  char_chevalier: knightArt,
  char_corbeau: birdArt,
  char_pantin: puppetArt
};

// Personnages : 112 x 152, pieds à y = 142.
export function ensureCharacters(scene) {
  if (!scene.textures.exists('char_tisseur')) {
    Object.keys(CHARS).forEach(key => paint(scene, key, CHAR_W, CHAR_H, CHARS[key]));
  }
  if (!scene.textures.exists('vignette')) paint(scene, 'vignette', 480, 270, paintVignette);
}

// Décors : appelés une fois par scène, les textures sont ensuite réutilisées.
export function ensureArt(scene) {
  ensureCharacters(scene);
  paint(scene, 'bg_titre', 480, 270, paintTitre);
  paint(scene, 'bg_ciel', 480, 270, paintCiel);
  paint(scene, 'bg_nuages', 480, 110, paintNuages);
  paint(scene, 'bg_ruines_village', 480, 120, (c, w, h) => paintRuines(c, w, h, 'village-des-contes'));
  paint(scene, 'bg_ruines_foret', 480, 120, (c, w, h) => paintRuines(c, w, h, 'foret-des-murmures'));
  paint(scene, 'bg_sol', 480, 150, (c, w, h) => paintSol(c, w, h, false));
  paint(scene, 'bg_sol_boss', 480, 150, (c, w, h) => paintSol(c, w, h, true));
  paint(scene, 'bg_arene', 480, 270, (c, w, h) => paintArene(c, w, h, false));
  paint(scene, 'bg_arene_boss', 480, 270, (c, w, h) => paintArene(c, w, h, true));
  paint(scene, 'grain', 80, 80, paintGrain);
}
