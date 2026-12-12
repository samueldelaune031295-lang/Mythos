import { P } from '../data/constants.js';
import { ensureArt } from './art.js';

// Les décors sont des textures peintes (art.js) : ciel, nuages et ruines en
// parallaxe, sol, arène. Le grain et le vignettage restent sous l'interface.
const GRAIN_DEPTH = -60, VIGNETTE_DEPTH = -50;

function overlay(scene, w, h, alpha) {
  scene.add.image(0, 0, 'grain').setOrigin(0).setScale(w / 80, h / 80).setAlpha(alpha).setDepth(GRAIN_DEPTH);
  scene.add.image(0, 0, 'vignette').setOrigin(0).setAlpha(0.9).setDepth(VIGNETTE_DEPTH);
}

export function drawOverworldBackdrop(scene, w, h, dungeon) {
  ensureArt(scene);
  const forest = dungeon === 'foret-des-murmures';

  scene.add.image(0, 0, 'bg_ciel').setOrigin(0).setDepth(-100);

  const clouds = scene.add.tileSprite(0, 8, w, 110, 'bg_nuages').setOrigin(0).setDepth(-90);
  scene.tweens.add({ targets: clouds, tilePositionX: 480, duration: 70000, repeat: -1 });

  const ruins = scene.add.tileSprite(0, h - 270, w, 120, forest ? 'bg_ruines_foret' : 'bg_ruines_village')
    .setOrigin(0).setDepth(-80);
  scene.tweens.add({ targets: ruins, tilePositionX: 480, duration: 32000, repeat: -1 });

  scene.add.image(0, h - 150, 'bg_sol').setOrigin(0).setDepth(-70);
  overlay(scene, w, h, 0.5);
}

export function drawArena(scene, w, h, isBoss) {
  ensureArt(scene);
  scene.add.image(0, 0, isBoss ? 'bg_arene_boss' : 'bg_arene').setOrigin(0).setDepth(-100);
  overlay(scene, w, h, 0.45);
}
