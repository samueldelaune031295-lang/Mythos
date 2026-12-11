export const P = {
  // Fond : noir bleuté profond
  bgDeep:0x0a0a0f, bgNight:0x0a0a0f, bgCard:0x16161f, bgHover:0x26263a,
  // Contours : noir pur, obligatoire
  outline:0x000000, border:0x000000,
  // Accents
  gold:0xffd700, goldBright:0xffd700, // Or : Tisseur
  red:0xff0033, // Rouge sang : corruption / ennemis
  cyan:0x00e5ff, // Cyan : magie / Focus
  // Texte
  textP:'#f0f0f0', textS:'#b8b8c8', textM:'#606078', textG:'#ffd700', textD:'#ff0033',
  // Barres et états
  hp:0x4a8a4a, hpR:0xff0033, focus:0x00e5ff, corr:0x8a4a8a,
  // Personnages : couleurs plates, ombre tranchée
  forest:0x1f3a1f, wolf:0x4a3c3c, ghost:0xe8e8f0, witch:0x4a2a5a, knight:0x6a6a78
};

export const ENEMIES={
  'corbeau-de-mauvais-augure':{name:'Corbeau de Mauvais Augure',sprite:'BIRD',level:1,baseHealth:25,baseAttack:6,baseDefense:1,gold:[4,6],xp:[8,10],items:[{id:'plume-noire',c:.5}],description:'Un oiseau qui annonce les malheurs.'},
  'pantin-ensorcele':{name:'Pantin Ensorcelé',sprite:'PUPPET',level:2,baseHealth:38,baseAttack:8,baseDefense:3,gold:[7,9],xp:[16,18],items:[{id:'fil-de-marionnette',c:.4}],description:'Il danse pour un maître invisible.'},
  'loup-des-contes':{name:'Loup des Contes',sprite:'WOLF',level:1,baseHealth:35,baseAttack:8,baseDefense:2,gold:[6,8],xp:[12,15],items:[{id:'croc-de-loup',c:.4}],description:'Un loup aux yeux trop humains.'},
  'sorciere-des-bois':{name:'Sorcière des Bois',sprite:'WITCH',level:2,baseHealth:45,baseAttack:10,baseDefense:3,gold:[10,12],xp:[18,22],items:[{id:'fiole-de-brouillard',c:.35}],description:'Elle propose des marchés qu\'on ne peut refuser.'},
  'fantome-pleureur':{name:'Fantôme Pleureur',sprite:'GHOST',level:2,baseHealth:40,baseAttack:9,baseDefense:4,gold:[8,10],xp:[20,24],items:[{id:'larme-figee',c:.3}],description:'Il répète sa propre mort.'},
  'chevalier-sans-tete':{name:'Chevalier Sans Tête',sprite:'KNIGHT',level:3,baseHealth:60,baseAttack:12,baseDefense:6,gold:[15,18],xp:[30,35],items:[{id:'armure-ternie',c:.4}],description:'Il cherche sa tête, et ne la trouvera jamais.'}
};

export const DUNGEONS={
  'village-des-contes':{name:'Village des Contes',subtitle:'Là où tout a commencé',enemyPool:['corbeau-de-mauvais-augure','pantin-ensorcele'],bossId:'loup-des-contes'},
  'foret-des-murmures':{name:'Forêt des Murmures',subtitle:'Les arbres écoutent',enemyPool:['loup-des-contes','sorciere-des-bois','fantome-pleureur'],bossId:'chevalier-sans-tete'}
};

export const ITEMS={
  'potion-de-seve':{name:'Potion de Sève',category:'consumable',description:'Restaure 20 PV.',effect:{type:'heal',value:20},value:15},
  'elixir-de-recits':{name:'Élixir de Récits',category:'consumable',description:'Restaure 15 Focus.',effect:{type:'focus',value:15},value:40},
  'fiole-de-brouillard':{name:'Fiole de Brouillard',category:'consumable',description:'Soigne les statuts.',effect:{type:'clear_status'},value:18},
  'voile-d-oubli':{name:'Voile d\'Oubli',category:'consumable',description:'Ennemi passe son tour.',effect:{type:'skip_turn'},value:60},
  'plume-noire':{name:'Plume Noire',category:'material',description:'Une plume lourde.',value:3},
  'oeil-de-verre':{name:'Œil de Verre',category:'material',description:'Voit les fils invisibles.',value:12},
  'fil-de-marionnette':{name:'Fil de Marionnette',category:'material',description:'Refuse d\'être coupé.',value:8},
  'bois-peint':{name:'Bois Peint',category:'material',description:'Garde une chaleur disparue.',value:5},
  'croc-de-loup':{name:'Croc de Loup',category:'material',description:'A rêvé de mordre.',value:6},
  'fourrure-sombre':{name:'Fourrure Sombre',category:'material',description:'Absorbe la lumière.',value:10},
  'echo-de-conte':{name:'Écho de Conte',category:'quest',description:'Une voix qui répète.',value:0},
  'grimoire-efface':{name:'Grimoire Effacé',category:'quest',description:'Saigne de l\'encre.',value:0},
  'fil-de-recits':{name:'Fil de Récits',category:'material',description:'Relie deux histoires.',value:50},
  'larme-figee':{name:'Larme Figée',category:'material',description:'Brille comme un souvenir.',value:14},
  'souvenir-brise':{name:'Souvenir Brisé',category:'quest',description:'Supplie d\'être rendu.',value:0},
  'armure-ternie':{name:'Armure Ternie',category:'equipment',slot:'armor',statBonus:{def:3},description:'Protège encore.',value:30},
  'epee-rouillee':{name:'Épée Rouillée',category:'equipment',slot:'weapon',statBonus:{atk:2},description:'A oublié comment tuer.',value:25},
  'heaume-vide':{name:'Heaume Vide',category:'quest',description:'Respire tout seul.',value:0}
};

export const QUESTS={
  'P1':{id:'P1',name:'Le Réveil du Tisseur',type:'main',objectives:[{id:'o1',desc:'Parler au Veilleur',type:'talk',target:'veilleur',count:1},{id:'o2',desc:'Vaincre le Loup',type:'kill',target:'loup-des-contes',count:1}],rewards:{gold:50,items:[{id:'potion-de-seve',qty:3}]},prereq:null},
  'P2':{id:'P2',name:'Les Murmures de la Forêt',type:'main',objectives:[{id:'o1',desc:'Entrer dans la forêt',type:'visit',target:'foret-des-murmures',count:1},{id:'o2',desc:'Vaincre la Sorcière',type:'kill',target:'sorciere-des-bois',count:1}],rewards:{gold:100,items:[{id:'elixir-de-recits',qty:2}]},prereq:['P1']},
  'P3':{id:'P3',name:'La Tête Perdue',type:'main',objectives:[{id:'o1',desc:'Vaincre le Chevalier',type:'kill',target:'chevalier-sans-tete',count:1}],rewards:{gold:200,items:[{id:'epee-rouillee',qty:1}]},prereq:['P2']},
  'S1':{id:'S1',name:'Le Corbeau Boiteux',type:'side',objectives:[{id:'o1',desc:'Vaincre 3 Corbeaux',type:'kill',target:'corbeau-de-mauvais-augure',count:3}],rewards:{gold:30,items:[{id:'plume-noire',qty:3}]},prereq:['P1']},
  'S2':{id:'S2',name:'La Marionnette Triste',type:'side',objectives:[{id:'o1',desc:'Parler au Pantin',type:'talk',target:'pantin',count:1}],rewards:{gold:40,items:[{id:'fil-de-marionnette',qty:1}]},prereq:['P1']},
  'S3':{id:'S3',name:'Le Puits des Murmures',type:'side',objectives:[{id:'o1',desc:'Vaincre le Fantôme',type:'kill',target:'fantome-pleureur',count:1}],rewards:{gold:60,items:[{id:'epee-rouillee',qty:1}]},prereq:['P1']},
  'S4':{id:'S4',name:'La Lettre Jamais Lue',type:'side',objectives:[{id:'o1',desc:'Trouver la lettre',type:'collect',target:'echo-de-conte',count:1}],rewards:{gold:30,items:[{id:'potion-de-seve',qty:2}]},prereq:['P1']},
  'S6':{id:'S6',name:'La Sorcière qui Voulait Aider',type:'side',objectives:[{id:'o1',desc:'5 Crocs de Loup',type:'collect',target:'croc-de-loup',count:5}],rewards:{gold:0,items:[{id:'potion-de-seve',qty:5}]},prereq:['P2']},
  'S7':{id:'S7',name:'Le Fantôme qui Attend',type:'side',objectives:[{id:'o1',desc:'Parler au Fantôme 3 fois',type:'talk',target:'fantome',count:3}],rewards:{gold:40,items:[{id:'voile-d-oubli',qty:1}]},prereq:['P2']}
};
