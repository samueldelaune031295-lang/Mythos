import { G } from './gameState.js';
import { QUESTS } from '../data/constants.js';

export const QSys={
  active:new Map(), done:new Set(),
  restore(){const f=G.get('flags')||{};this.active.clear();this.done.clear();Object.keys(f).forEach(k=>{if(k.startsWith('qa_'))this.active.set(k.slice(3),f[k]);if(k.startsWith('qd_'))this.done.add(k.slice(3))})},
  persist(){const f=G.get('flags')||{};this.active.forEach((v,id)=>f['qa_'+id]=v);this.done.forEach(id=>f['qd_'+id]=true);G.set('flags',f)},
  canStart(id){const q=QUESTS[id];if(!q||this.active.has(id)||this.done.has(id))return false;if(!q.prereq)return true;return q.prereq.every(p=>this.done.has(p))},
  start(id){if(!this.canStart(id))return false;const q=QUESTS[id];this.active.set(id,{obj:q.objectives.map(o=>({id:o.id,cur:0,done:false}))});this.persist();return true},
  update(id,oid,n=1){const p=this.active.get(id);if(!p)return;const q=QUESTS[id];const obj=q.objectives.find(o=>o.id===oid);const prog=p.obj.find(o=>o.id===oid);if(!obj||!prog||prog.done)return;prog.cur=Math.min(obj.count,prog.cur+n);if(prog.cur>=obj.count)prog.done=true;this.persist();if(p.obj.every(o=>o.done))this.complete(id)},
  complete(id){const q=QUESTS[id];if(!q)return;if(q.rewards.gold)G.addGold(q.rewards.gold);if(q.rewards.items)q.rewards.items.forEach(i=>G.addItem(i.id,i.qty||1));this.active.delete(id);this.done.add(id);this.persist()},
  onKill(t){this.active.forEach((_,id)=>{const q=QUESTS[id];q.objectives.forEach(o=>{if(o.type==='kill'&&o.target===t)this.update(id,o.id,1)})})},
  onVisit(t){this.active.forEach((_,id)=>{const q=QUESTS[id];q.objectives.forEach(o=>{if(o.type==='visit'&&o.target===t)this.update(id,o.id,1)})})},
  onTalk(t){this.active.forEach((_,id)=>{const q=QUESTS[id];q.objectives.forEach(o=>{if(o.type==='talk'&&o.target===t)this.update(id,o.id,1)})})},
  onCollect(t,n=1){this.active.forEach((_,id)=>{const q=QUESTS[id];q.objectives.forEach(o=>{if(o.type==='collect'&&o.target===t)this.update(id,o.id,n)})})},
  progress(id){const p=this.active.get(id);if(!p)return null;return QUESTS[id].objectives.map(o=>({...o,cur:p.obj.find(x=>x.id===o.id).cur,done:p.obj.find(x=>x.id===o.id).done}))}
};
QSys.restore();
