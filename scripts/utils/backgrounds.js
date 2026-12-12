import * as Phaser from 'phaser';
import { P } from '../data/constants.js';
import { OUTLINE } from './webtoon.js';

const RED_MOON = 0xff0033;

// Overworld : ciel noir, lune rouge, nuages et ruines en défilement lent (parallaxe), dalles brisées.
// Les couches défilent sur une période exacte de w, donc la boucle est continue.
export function drawOverworldBackdrop(scene, w, h) {
  const horizon = h * .55;
  scene.add.rectangle(0, 0, w, h, 0x0a0a0f).setOrigin(0);

  const moon = scene.add.graphics();
  moon.fillStyle(RED_MOON, .25); moon.fillCircle(w * .78, h * .22, 34);
  moon.fillStyle(RED_MOON, 1); moon.fillCircle(w * .78, h * .22, 22);
  moon.lineStyle(3, OUTLINE, 1); moon.strokeCircle(w * .78, h * .22, 22);

  // Nuages noirs, couche lointaine : lente
  const clouds = scene.add.graphics();
  clouds.fillStyle(0x000000, .85);
  for (let i = 0; i < 9; i++) {
    const cx = i * w / 4;
    clouds.fillCircle(cx, h * .14, 16);
    clouds.fillCircle(cx + 18, h * .14 + 4, 12);
  }
  scene.tweens.add({ targets: clouds, x: -w, duration: 60000, repeat: -1 });

  // Ruines lointaines, couche moyenne : plus rapide
  const ruins = scene.add.graphics();
  ruins.fillStyle(0x14141c, 1);
  ruins.lineStyle(3, OUTLINE, 1);
  for (let i = 0; i < 9; i++) {
    const rx = i * w / 4 + 6;
    const top = horizon - 28 - (i % 4) * 10;
    const pts = [{ x: rx, y: horizon }, { x: rx, y: top }, { x: rx + 10, y: top - 6 }, { x: rx + 18, y: top + 4 }, { x: rx + 26, y: horizon }];
    ruins.fillPoints(pts, true);
    ruins.strokePoints(pts, true);
  }
  scene.tweens.add({ targets: ruins, x: -w, duration: 30000, repeat: -1 });

  // Sol : dalles grises brisées, contours noirs épais
  const ground = scene.add.graphics();
  ground.fillStyle(0x3a3a44, 1);
  ground.fillRect(0, horizon, w, h - horizon);
  const rowH = 22;
  for (let row = 0, y = horizon; y < h; row++, y += rowH) {
    const offset = row % 2 ? 16 : 0;
    for (let x = -offset; x < w; x += 32) {
      ground.fillStyle(Phaser.Math.Between(0, 4) === 0 ? 0x2a2a33 : 0x4a4a55, 1);
      ground.fillRect(x, y, 32, rowH);
      ground.lineStyle(3, OUTLINE, 1);
      ground.strokeRect(x, y, 32, rowH);
      if (Phaser.Math.Between(0, 3) === 0) {
        ground.lineBetween(x + 6, y + 4, x + 14, y + rowH - 4);
      }
    }
  }
}

// Arène de combat : sol en perspective, fissures qui émettent une lueur rouge (la Fracture).
export function drawArena(scene, w, h, isBoss) {
  const horizon = h * .65;
  scene.add.rectangle(0, 0, w, h, isBoss ? 0x1a0a0a : 0x0a0a0f).setOrigin(0);

  const floor = [{ x: 0, y: horizon }, { x: w, y: horizon }, { x: w + w * .3, y: h }, { x: -w * .3, y: h }];
  const g = scene.add.graphics();
  g.fillStyle(isBoss ? 0x2a1a1a : 0x16161f, 1);
  g.fillPoints(floor, true);
  g.lineStyle(3, OUTLINE, 1);
  g.strokePoints(floor, true);

  // Fissures depuis le point de fuite, avec lueur rouge (trait large atténué + trait fin vif)
  const cracks = scene.add.graphics();
  const vanish = { x: w / 2, y: horizon };
  [-w * .2, w * .1, w * .45, w * .8].forEach(bx => {
    const pts = [
      vanish,
      { x: vanish.x + (bx - vanish.x) * .45 + Phaser.Math.Between(-8, 8), y: horizon + (h - horizon) * .5 },
      { x: bx + Phaser.Math.Between(-10, 10), y: h }
    ];
    cracks.lineStyle(6, P.red, .35); cracks.strokePoints(pts, false);
    cracks.lineStyle(2, P.red, 1); cracks.strokePoints(pts, false);
  });
  scene.tweens.add({ targets: cracks, alpha: { from: .5, to: 1 }, duration: 900, yoyo: true, repeat: -1 });
}
