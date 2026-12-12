import * as Phaser from 'phaser';
import { P, DUNGEONS, ITEMS, QUESTS } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { QSys } from '../systems/questSystem.js';
import { Inv } from '../systems/inventorySystem.js';
import { Audio } from '../systems/audioManager.js';
import { createCharacter } from '../utils/sprites.js';
import { createSpeechBubble, spawnEmbers } from '../utils/webtoon.js';
import { drawOverworldBackdrop } from '../utils/backgrounds.js';

export class OverworldScene extends Phaser.Scene{
  constructor(){super('Overworld')}
  create(){
    const {width:w,height:h}=this.scale;
    const dungeon=DUNGEONS[G.get('currentDungeon')];
    drawOverworldBackdrop(this,w,h,G.get('currentDungeon'));
    const hero=createCharacter(this,'hero',w/2,h*.70,undefined,.62);
    this.tweens.add({targets:hero,y:hero.y-2,duration:1600,yoyo:true,repeat:-1,ease:'Sine.inOut'});
    this.add.text(w/2,15,dungeon.name,{fontFamily:'Georgia, serif',fontSize:'14px',color:P.textG,fontStyle:'bold'}).setOrigin(.5,0);
    this.add.text(w/2,32,dungeon.subtitle,{fontFamily:'Georgia, serif',fontSize:'8px',color:P.textM,fontStyle:'italic'}).setOrigin(.5,0);
    const bossOk=G.bossDefeated(dungeon.bossId);
    const nextDungeon=G.get('currentDungeon')==='village-des-contes'?'foret-des-murmures':'village-des-contes';
    const zoneBtn=this.add.rectangle(w-50,h*.5,50,50,bossOk?P.forest:P.bgCard).setStrokeStyle(2,bossOk?P.gold:P.border).setInteractive();
    this.add.text(w-50,h*.5+35,bossOk?'Passage':'Verrouillé',{fontFamily:'Courier New',fontSize:'8px',color:bossOk?P.textG:P.textM}).setOrigin(.5);
    zoneBtn.on('pointerdown',()=>{Audio.sfx('ui');if(bossOk){G.set('currentDungeon',nextDungeon);QSys.onVisit(nextDungeon);this.scene.restart()}});
    this.makeBtn(w*.5-60,h-30,'Explorer',()=>{Audio.sfx('ui');this.scene.start('Battle',{dungeonId:G.get('currentDungeon')})},60,38,11);
    this.makeBtn(w*.5+60,h-30,'Sac',()=>{Audio.sfx('ui');this.openInventory()});
    this.makeBtn(w-30,20,'Récits',()=>{Audio.sfx('ui');this.openQuests()},56,24,8);
    this.makeBtn(w-30,52,'Menu',()=>{Audio.sfx('ui');this.openMenu()},56,24,8);
    const stats=G.get('playerStats');
    this.add.text(15,h-15,`PV ${G.get('currentHp')}/${stats.hp}  Or ${G.get('gold')}`,{fontFamily:'Courier New',fontSize:'9px',color:P.textS}).setOrigin(0,1);
    this.spawnNPCs(dungeon);
    spawnEmbers(this);
  }

  makeBtn(x,y,label,cb,bw=60,bh=38,fs=11){
    const g=this.add.graphics();
    g.fillStyle(0x101018,1);g.fillRoundedRect(x-bw/2,y-bh/2,bw,bh,8);
    g.lineStyle(1.6,P.gold,.9);g.strokeRoundedRect(x-bw/2,y-bh/2,bw,bh,8);
    g.lineStyle(1,0xffffff,.06);g.strokeRoundedRect(x-bw/2+2,y-bh/2+2,bw-4,bh-4,7);
    this.add.text(x,y,label,{fontFamily:'Georgia, serif',fontSize:fs+'px',color:P.textG}).setOrigin(.5);
    const btn=this.add.rectangle(x,y,bw,bh,0xffffff,0).setInteractive();
    btn.on('pointerdown',cb);
    return btn;
  }

  spawnNPCs(dungeon){
    const npcs={
      'village-des-contes':[
        {id:'veilleur',name:'Veilleur',x:100,y:168,kind:'npc',color:P.forest,quest:null},
        {id:'conteuse',name:'Conteuse',x:200,y:180,kind:'npc',color:0x8a6a4a,quest:'S1'},
        {id:'pantin',name:'Pantin',x:300,y:168,kind:'puppet',quest:'S2'}
      ],
      'foret-des-murmures':[
        {id:'sorciere',name:'Sorcière',x:150,y:172,kind:'witch',quest:'S6'},
        {id:'fantome',name:'Fantôme',x:320,y:184,kind:'ghost',quest:'S7'}
      ]
    }[G.get('currentDungeon')]||[];
    npcs.forEach(n=>{
      const s=createCharacter(this,n.kind,n.x,n.y,n.color,.62).setInteractive(new Phaser.Geom.Rectangle(26,24,60,118),Phaser.Geom.Rectangle.Contains);
      this.add.text(n.x,n.y-106,n.name,{fontFamily:'Georgia, serif',fontSize:'8px',color:P.textS}).setOrigin(.5);
      if(n.quest&&QSys.canStart(n.quest)){const m=this.add.text(n.x+18,n.y-90,'!',{fontFamily:'Georgia, serif',fontSize:'11px',color:P.textG,fontStyle:'bold'}).setOrigin(.5);this.tweens.add({targets:m,y:m.y-2,duration:600,yoyo:true,repeat:-1})}
      s.on('pointerdown',()=>{
        Audio.sfx('ui');
        QSys.onTalk(n.id);
        if(n.quest&&QSys.canStart(n.quest)){QSys.start(n.quest);Audio.sfx('quest')}
        this.toast(`${n.name} : « Le Récit t'attend, Tisseur. »`,n.x,n.y-96);
      });
    });
  }

  toast(msg,tx,ty){
    const {width:w,height:h}=this.scale;
    const b=createSpeechBubble(this,w/2,h-90,msg,tx??w/2,ty??h-40,w-60);
    b.setDepth(1000);
    this.tweens.add({targets:b,alpha:0,y:b.y-20,duration:1800,onComplete:()=>b.destroy()});
  }

  openInventory(){
    const {width:w,height:h}=this.scale;
    const c=this.add.container(0,0).setDepth(500);
    const bg=this.add.rectangle(0,0,w,h,0x0a0a12,.95).setOrigin(0).setInteractive();
    c.add(bg);
    c.add(this.add.text(w/2,20,'INVENTAIRE',{fontFamily:'Courier New',fontSize:'14px',color:P.textG,fontStyle:'bold'}).setOrigin(.5,0));
    const inv=G.get('inventory');
    if(inv.length===0){c.add(this.add.text(w/2,h/2,'Sac vide',{fontFamily:'Courier New',fontSize:'10px',color:P.textM}).setOrigin(.5))}
    else{
      let y=55;
      inv.slice(0,8).forEach(({id,qty})=>{
        const it=ITEMS[id];if(!it)return;
        c.add(this.add.text(20,y,`${it.name} ×${qty}`,{fontFamily:'Courier New',fontSize:'9px',color:P.textP}));
        if(it.category==='consumable'){
          const b=this.add.rectangle(w-40,y+4,50,20,P.bgCard).setStrokeStyle(1,P.gold).setInteractive();
          c.add(b);
          c.add(this.add.text(w-40,y+4,'Utiliser',{fontFamily:'Courier New',fontSize:'7px',color:P.textG}).setOrigin(.5));
          b.on('pointerdown',()=>{const r=Inv.use(id);this.toast(r.msg);Audio.sfx('heal');c.destroy()});
        }else if(it.category==='equipment'){
          const b=this.add.rectangle(w-40,y+4,50,20,P.bgCard).setStrokeStyle(1,P.gold).setInteractive();
          c.add(b);
          c.add(this.add.text(w-40,y+4,'Équiper',{fontFamily:'Courier New',fontSize:'7px',color:P.textG}).setOrigin(.5));
          b.on('pointerdown',()=>{Inv.equip(id);this.toast('Équipé.');c.destroy()});
        }
        y+=24;
      });
    }
    const close=this.add.rectangle(w/2,h-25,80,28,P.bgCard).setStrokeStyle(1,P.gold).setInteractive();
    c.add(close);
    c.add(this.add.text(w/2,h-25,'Fermer',{fontFamily:'Courier New',fontSize:'10px',color:P.textG}).setOrigin(.5));
    close.on('pointerdown',()=>c.destroy());
  }

  openQuests(){
    const {width:w,height:h}=this.scale;
    const c=this.add.container(0,0).setDepth(500);
    c.add(this.add.rectangle(0,0,w,h,0x0a0a12,.95).setOrigin(0).setInteractive());
    c.add(this.add.text(w/2,20,'JOURNAL DES RÉCITS',{fontFamily:'Courier New',fontSize:'13px',color:P.textG,fontStyle:'bold'}).setOrigin(.5,0));
    const active=[...QSys.active.keys()];
    if(active.length===0){c.add(this.add.text(w/2,h/2,'Aucune quête active.',{fontFamily:'Courier New',fontSize:'10px',color:P.textM}).setOrigin(.5))}
    else{
      let y=50;
      active.forEach(id=>{
        const q=QUESTS[id];const prog=QSys.progress(id);
        c.add(this.add.text(15,y,`${q.type==='main'?'★':'·'} ${q.name}`,{fontFamily:'Courier New',fontSize:'10px',color:q.type==='main'?P.textG:P.textP,fontStyle:'bold'}));
        y+=14;
        prog.forEach(p=>{c.add(this.add.text(25,y,`${p.done?'✓':'○'} ${p.desc} (${p.cur}/${p.count})`,{fontFamily:'Courier New',fontSize:'8px',color:p.done?P.textM:P.textS}));y+=12});
        y+=4;
      });
    }
    const close=this.add.rectangle(w/2,h-25,80,28,P.bgCard).setStrokeStyle(1,P.gold).setInteractive();
    c.add(close);c.add(this.add.text(w/2,h-25,'Fermer',{fontFamily:'Courier New',fontSize:'10px',color:P.textG}).setOrigin(.5));
    close.on('pointerdown',()=>c.destroy());
  }

  openMenu(){
    const {width:w,height:h}=this.scale;
    const c=this.add.container(0,0).setDepth(500);
    c.add(this.add.rectangle(0,0,w,h,0x0a0a12,.95).setOrigin(0).setInteractive());
    c.add(this.add.text(w/2,60,'MENU',{fontFamily:'Courier New',fontSize:'16px',color:P.textG,fontStyle:'bold'}).setOrigin(.5));
    const items=[['Reprendre',()=>c.destroy()],['Réinitialiser',()=>{G.reset();this.scene.start('Title')}],['Retour au titre',()=>this.scene.start('Title')]];
    items.forEach(([label,cb],i)=>{
      const b=this.add.rectangle(w/2,120+i*40,140,30,P.bgCard).setStrokeStyle(1,P.gold).setInteractive();
      c.add(b);c.add(this.add.text(w/2,120+i*40,label,{fontFamily:'Courier New',fontSize:'11px',color:P.textG}).setOrigin(.5));
      b.on('pointerdown',()=>{Audio.sfx('ui');cb()});
    });
  }
}
