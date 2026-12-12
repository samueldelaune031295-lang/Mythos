import { P } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { ensureCharacters, CHAR_H, CHAR_FEET } from './art.js';

const HERO_TEX = { tisseur: 'char_tisseur', veilleur: 'char_veilleur', conteur: 'char_conteur' };
const KIND_TEX = {
  hero: 'char_tisseur', npc: 'char_villageois', puppet: 'char_pantin',
  witch: 'char_sorciere', ghost: 'char_fantome', wolf: 'char_loup',
  knight: 'char_chevalier', bird: 'char_corbeau'
};

// Les pieds du dessin sont à y = 142 sur une texture haute de 152.
export const CHAR_ORIGIN_Y = CHAR_FEET / CHAR_H;

export function characterTexture(scene, kind) {
  ensureCharacters(scene);
  if (kind === 'hero') return HERO_TEX[G.get('selectedClass')] || 'char_tisseur';
  return KIND_TEX[kind] || 'char_villageois';
}

// Crée un personnage debout à (x, y) : y est le sol, les pieds s'y posent.
// kind : hero, npc, wolf, ghost, witch, knight, bird, puppet.
export function createCharacter(scene, kind, x, y, color = P.forest, scale = 1) {
  const img = scene.add.image(x, y, characterTexture(scene, kind))
    .setOrigin(0.5, CHAR_ORIGIN_Y)
    .setScale(scale);
  const sy = img.scaleY;
  scene.tweens.add({
    targets: img, scaleY: { from: sy * 0.985, to: sy * 1.015 },
    duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut'
  });
  return img;
}
