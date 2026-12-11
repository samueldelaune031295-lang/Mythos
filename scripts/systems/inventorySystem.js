import { G } from './gameState.js';
import { ITEMS } from '../data/constants.js';

export const Inv={
  recalc(){const s={...G.get('baseStats')};Object.values(G.get('equipped')).forEach(id=>{if(!id)return;const it=ITEMS[id];if(it&&it.statBonus)Object.keys(it.statBonus).forEach(k=>{if(s[k]!==undefined)s[k]+=it.statBonus[k]})});G.set('playerStats',s);return s},
  equip(id){const it=ITEMS[id];if(!it||it.category!=='equipment')return false;if(G.countItem(id)===0)return false;const prev=G.get('equipped')[it.slot];if(prev)G.addItem(prev,1);G.removeItem(id,1);const e=G.get('equipped');e[it.slot]=id;G.set('equipped',e);this.recalc();return true},
  unequip(slot){const id=G.get('equipped')[slot];if(!id)return;G.addItem(id,1);const e=G.get('equipped');e[slot]=null;G.set('equipped',e);this.recalc()},
  use(id){const it=ITEMS[id];if(!it||it.category!=='consumable')return{ok:false,msg:'Inutilisable.'};if(G.countItem(id)===0)return{ok:false,msg:'Pas d\'objet.'};const s=G.get('playerStats');let msg='';if(it.effect.type==='heal'){const cur=G.get('currentHp');const heal=Math.min(it.effect.value,s.hp-cur);if(heal<=0)return{ok:false,msg:'PV max.'};G.set('currentHp',cur+heal);msg='+'+heal+' PV'}else if(it.effect.type==='focus'){const cur=G.get('currentFocus');const g=Math.min(it.effect.value,(s.focus||12)-cur);if(g<=0)return{ok:false,msg:'Focus max.'};G.set('currentFocus',cur+g);msg='+'+g+' Focus'}else{msg='Effet appliqué'};G.removeItem(id,1);return{ok:true,msg}}
};
Inv.recalc();
