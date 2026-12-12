const CACHE_NAME='mythos-v17';
const ASSETS=[
  './',
  './index.html',
  './manifest.json',
  './scripts/main.js',
  './scripts/data/constants.js',
  './scripts/utils/webtoon.js',
  './scripts/utils/art.js',
  './scripts/utils/sprites.js',
  './scripts/utils/backgrounds.js',
  './scripts/systems/gameState.js',
  './scripts/systems/questSystem.js',
  './scripts/systems/inventorySystem.js',
  './scripts/systems/audioManager.js',
  './scripts/scenes/TitleScene.js',
  './scripts/scenes/SelectScene.js',
  './scripts/scenes/OverworldScene.js',
  './scripts/scenes/BattleScene.js',
  './scripts/scenes/GameOverScene.js',
  'https://cdn.jsdelivr.net/npm/phaser@3.70.0/dist/phaser.esm.js'
];

// Chaque fichier est mis en cache séparément : un CDN indisponible ne bloque pas
// l'installation (sinon l'ancien cache, avec les anciens scripts, resterait actif).
self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(CACHE_NAME)
      .then(c=>Promise.allSettled(ASSETS.map(url=>c.add(url).catch(()=>null))))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(
    caches.match(e.request).then(cached=>cached||fetch(e.request).then(res=>{
      if(res.ok&&new URL(e.request.url).origin===self.location.origin){
        const copy=res.clone();
        caches.open(CACHE_NAME).then(c=>c.put(e.request,copy));
      }
      return res;
    }))
  );
});
