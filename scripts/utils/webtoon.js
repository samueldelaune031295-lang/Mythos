// Contour noir obligatoire du style Webtoon.
export const OUTLINE = 0x000000;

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
