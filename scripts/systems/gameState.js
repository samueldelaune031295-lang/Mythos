const SAVE_KEY='mythos_v1';
const DEFAULTS={playerName:'Elian',selectedClass:null,baseStats:{hp:28,atk:7,def:3,spd:10,focus:12},playerStats:{hp:28,atk:7,def:3,spd:10,focus:12},currentHp:28,currentFocus:12,corruption:0,gold:0,inventory:[],equipped:{weapon:null,armor:null,accessory:null},defeatedBosses:[],currentDungeon:'village-des-contes',flags:{}};

export const G={
  d:JSON.parse(JSON.stringify(DEFAULTS)),
  load(){try{const s=localStorage.getItem(SAVE_KEY);if(s)this.d={...JSON.parse(JSON.stringify(DEFAULTS)),...JSON.parse(s)}}catch(e){}},
  save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(this.d))}catch(e){}},
  reset(){this.d=JSON.parse(JSON.stringify(DEFAULTS));this.save()},
  set(k,v){this.d[k]=v;this.save()},
  get(k){return this.d[k]},
  addGold(n){this.d.gold+=n;this.save()},
  addItem(id,q=1){const e=this.d.inventory.find(i=>i.id===id);if(e)e.qty+=q;else this.d.inventory.push({id,qty:q});this.save()},
  removeItem(id,q=1){const i=this.d.inventory.findIndex(e=>e.id===id);if(i<0)return;this.d.inventory[i].qty-=q;if(this.d.inventory[i].qty<=0)this.d.inventory.splice(i,1);this.save()},
  countItem(id){const e=this.d.inventory.find(i=>i.id===id);return e?e.qty:0},
  bossDefeated(id){return this.d.defeatedBosses.includes(id)},
  markBoss(id){if(!this.d.defeatedBosses.includes(id)){this.d.defeatedBosses.push(id);this.save()}}
};
G.load();
