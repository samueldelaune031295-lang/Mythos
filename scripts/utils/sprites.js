import { P } from '../data/constants.js';
import { drawPolygon, drawThickLine, OUTLINE } from './webtoon.js';

const SKIN = 0xe0b48c;
const INK = 0x1c1c28;

// Chaque personnage est un Graphics dessiné en formes plates, avec un contour noir.
// La respiration (scaleY 0.98 -> 1.02, en boucle) est portée par le Container.

function hero(scene) {
  const g = scene.add.graphics();
  // Veste à col haut, ombre tranchée à droite
  drawPolygon(g, [{x:-9,y:-2},{x:9,y:-2},{x:11,y:15},{x:-11,y:15}], INK, 2);
  g.fillStyle(0x0b0b12, 1);
  g.fillPoints([{x:1,y:-2},{x:9,y:-2},{x:11,y:15},{x:1,y:15}], true);
  drawThickLine(g, -9, -2, -11, 15, P.gold, 1);
  drawThickLine(g, 9, -2, 11, 15, P.gold, 1);
  drawPolygon(g, [{x:-6,y:-7},{x:6,y:-7},{x:8,y:2},{x:-8,y:2}], INK, 2);
  drawThickLine(g, -8, 2, 8, 2, P.gold, 1);
  // Tête
  g.fillStyle(SKIN, 1); g.fillCircle(0, -16, 7);
  g.lineStyle(2, OUTLINE, 1); g.strokeCircle(0, -16, 7);
  // Cheveux noirs en pics
  drawPolygon(g, [{x:-8,y:-19},{x:-11,y:-28},{x:-5,y:-23},{x:-3,y:-32},{x:0,y:-24},{x:3,y:-33},{x:5,y:-23},{x:11,y:-29},{x:8,y:-19}], 0x05050a, 2);
  // Yeux jaunes lumineux
  g.fillStyle(0xffe600, 0.35); g.fillCircle(-3, -15, 3); g.fillCircle(3, -15, 3);
  g.fillStyle(0xffe600, 1); g.fillCircle(-3, -15, 1.6); g.fillCircle(3, -15, 1.6);
  return g;
}

function wolf(scene) {
  const g = scene.add.graphics();
  const FUR = 0x4a3c3c;
  drawPolygon(g, [{x:-10,y:-12},{x:-7,y:-22},{x:-2,y:-13}], FUR, 2);
  drawPolygon(g, [{x:2,y:-13},{x:6,y:-22},{x:9,y:-12}], FUR, 2);
  drawPolygon(g, [{x:-14,y:-8},{x:-6,y:-14},{x:8,y:-14},{x:16,y:-6},{x:14,y:4},{x:-14,y:4}], FUR, 3);
  g.fillStyle(0x2a2222, 1);
  g.fillPoints([{x:-14,y:0},{x:14,y:0},{x:14,y:4},{x:-14,y:4}], true);
  // Museau et gueule ouverte
  drawPolygon(g, [{x:8,y:-6},{x:26,y:-2},{x:24,y:4},{x:8,y:4}], FUR, 3);
  drawPolygon(g, [{x:8,y:4},{x:24,y:4},{x:22,y:10},{x:8,y:10}], 0x2a0008, 2);
  drawPolygon(g, [{x:8,y:10},{x:22,y:10},{x:20,y:16},{x:6,y:14}], FUR, 2);
  // Crocs blancs
  drawPolygon(g, [{x:12,y:4},{x:16,y:4},{x:14,y:11}], 0xffffff, 2);
  drawPolygon(g, [{x:19,y:4},{x:22,y:4},{x:21,y:9}], 0xffffff, 2);
  // Yeux rouges en amande
  drawPolygon(g, [{x:-10,y:-5},{x:-5,y:-9},{x:0,y:-5},{x:-5,y:-3}], P.red, 2);
  drawPolygon(g, [{x:-2,y:-7},{x:3,y:-11},{x:8,y:-7},{x:3,y:-5}], P.red, 2);
  return g;
}

function ghost(scene) {
  const g = scene.add.graphics();
  // Traînées noires vers le bas
  g.lineStyle(3, 0x000000, 0.9);
  g.lineBetween(-9, 10, -11, 30);
  g.lineBetween(0, 14, 0, 34);
  g.lineBetween(9, 10, 12, 28);
  const body = [{x:-14,y:-6},{x:14,y:-6},{x:14,y:14},{x:9,y:8},{x:4,y:16},{x:0,y:8},{x:-4,y:16},{x:-9,y:8},{x:-14,y:14}];
  // Silhouette blanche translucide (alpha 0.8)
  g.fillStyle(0xe8e8f0, 0.8);
  g.fillCircle(0, -6, 14);
  g.fillPoints(body, true);
  g.lineStyle(3, OUTLINE, 1);
  g.strokeCircle(0, -6, 14);
  g.strokePoints(body, true);
  g.fillStyle(0x000000, 1);
  g.fillEllipse(-5, -6, 4, 6); g.fillEllipse(5, -6, 4, 6);
  return g;
}

function witch(scene) {
  const g = scene.add.graphics();
  const HAT = 0x2e1a38;
  // Bâton avec orbe cyan
  drawThickLine(g, 14, 20, 20, -22, 0x6b4a2a, 3);
  // Robe, ombre tranchée à droite
  drawPolygon(g, [{x:-10,y:-4},{x:10,y:-4},{x:16,y:20},{x:-16,y:20}], P.witch, 3);
  g.fillStyle(HAT, 1);
  g.fillPoints([{x:2,y:-4},{x:10,y:-4},{x:16,y:20},{x:2,y:20}], true);
  // Visage caché dans l'ombre, deux yeux pâles
  g.fillStyle(0x0a0a0f, 1); g.fillCircle(0, -8, 8);
  g.lineStyle(2, OUTLINE, 1); g.strokeCircle(0, -8, 8);
  g.fillStyle(P.cyan, 1); g.fillCircle(-3, -8, 1.2); g.fillCircle(3, -8, 1.2);
  // Chapeau pointu exagéré
  drawPolygon(g, [{x:-17,y:-13},{x:17,y:-13},{x:12,y:-17},{x:-12,y:-17}], HAT, 3);
  drawPolygon(g, [{x:-11,y:-14},{x:11,y:-14},{x:4,y:-46}], HAT, 3);
  // Orbe cyan
  g.fillStyle(P.cyan, 0.3); g.fillCircle(20, -25, 9);
  g.fillStyle(P.cyan, 1); g.fillCircle(20, -25, 5);
  g.lineStyle(2, OUTLINE, 1); g.strokeCircle(20, -25, 5);
  return g;
}

function knight(scene) {
  const g = scene.add.graphics();
  const PLATE = 0x6a6a78;
  // Épaulières
  drawPolygon(g, [{x:-24,y:-8},{x:-14,y:-10},{x:-12,y:0},{x:-22,y:2}], 0x7a7a8a, 3);
  drawPolygon(g, [{x:14,y:-10},{x:24,y:-8},{x:22,y:2},{x:12,y:0}], 0x7a7a8a, 3);
  // Torse massif, ombre tranchée à droite
  drawPolygon(g, [{x:-18,y:-6},{x:18,y:-6},{x:22,y:8},{x:14,y:20},{x:-14,y:20},{x:-22,y:8}], PLATE, 3);
  g.fillStyle(0x3a3a46, 1);
  g.fillPoints([{x:2,y:-6},{x:18,y:-6},{x:22,y:8},{x:14,y:20},{x:2,y:20}], true);
  // Lignes brisées de l'armure
  drawThickLine(g, -14, 2, -4, 6, 0x2a2a33, 1);
  drawThickLine(g, -4, 6, -8, 12, 0x2a2a33, 1);
  drawThickLine(g, 4, -2, 12, 4, 0x2a2a33, 1);
  drawThickLine(g, 2, 8, 10, 14, 0x2a2a33, 1);
  // Casque vide, lueur rouge à l'intérieur
  drawPolygon(g, [{x:-9,y:-20},{x:9,y:-20},{x:10,y:-6},{x:-10,y:-6}], 0x5a5a68, 3);
  drawPolygon(g, [{x:-6,y:-16},{x:6,y:-16},{x:6,y:-9},{x:-6,y:-9}], 0x0a0a0f, 2);
  g.fillStyle(P.red, 0.3); g.fillCircle(0, -13, 6);
  g.fillStyle(P.red, 0.9); g.fillCircle(0, -13, 3);
  return g;
}

function bird(scene) {
  const g = scene.add.graphics();
  drawPolygon(g, [{x:-12,y:0},{x:0,y:-8},{x:12,y:-2},{x:8,y:10},{x:-6,y:10}], 0x1a1a22, 2);
  drawPolygon(g, [{x:-2,y:-4},{x:12,y:-12},{x:6,y:2}], 0x2a2a36, 2);
  drawPolygon(g, [{x:12,y:-2},{x:20,y:0},{x:12,y:3}], 0x3a3a3a, 2);
  g.fillStyle(P.red, 1); g.fillCircle(6, -3, 1.5);
  return g;
}

function puppet(scene) {
  const g = scene.add.graphics();
  // Fils de marionnette
  drawThickLine(g, 0, -30, -10, -10, 0x9a9aa8, 1);
  drawThickLine(g, 0, -30, 10, -10, 0x9a9aa8, 1);
  // Jambes et corps en bois
  drawThickLine(g, -4, 8, -6, 18, 0x5a3a1a, 2);
  drawThickLine(g, 4, 8, 6, 18, 0x5a3a1a, 2);
  drawPolygon(g, [{x:-8,y:-10},{x:8,y:-10},{x:8,y:8},{x:-8,y:8}], 0x8a5a2a, 2);
  // Tête de bois
  g.fillStyle(0xd9c0a0, 1); g.fillCircle(0, -16, 6);
  g.lineStyle(2, OUTLINE, 1); g.strokeCircle(0, -16, 6);
  g.fillStyle(0x000000, 1); g.fillCircle(-2, -17, 1); g.fillCircle(2, -17, 1);
  return g;
}

function npc(scene, color) {
  const g = scene.add.graphics();
  drawPolygon(g, [{x:-7,y:-2},{x:7,y:-2},{x:9,y:14},{x:-9,y:14}], color, 2);
  g.fillStyle(SKIN, 1); g.fillCircle(0, -9, 6);
  g.lineStyle(2, OUTLINE, 1); g.strokeCircle(0, -9, 6);
  return g;
}

// Crée un personnage à (x, y). kind : hero, wolf, ghost, witch, knight, bird, puppet ou npc.
export function createCharacter(scene, kind, x, y, color = P.forest, scale = 1) {
  const builders = { hero, wolf, ghost, witch, knight, bird, puppet };
  const g = kind === 'npc' ? npc(scene, color) : builders[kind](scene);
  g.setScale(scale);
  const c = scene.add.container(x, y, [g]);
  scene.tweens.add({ targets: c, scaleY: { from: 0.98, to: 1.02 }, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return c;
}
