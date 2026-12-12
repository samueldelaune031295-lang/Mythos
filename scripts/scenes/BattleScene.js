import * as Phaser from 'phaser';
import { P, ENEMIES, DUNGEONS } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { QSys } from '../systems/questSystem.js';
import { Inv } from '../systems/inventorySystem.js';
import { Audio } from '../systems/audioManager.js';
import { createCharacter } from '../utils/sprites.js';
import { createSpeechBubble, createManhwaBar, spawnSpeedLines, spawnImpactText, spawnGoldenThread } from '../utils/webtoon.js';
import { drawArena } from '../utils/backgrounds.js';

const SPRITE_KIND={'WOLF':'wolf','GHOST':'ghost','WITCH':'witch','KNIGHT':'knight','BIRD':'bird','PUPPET':'puppet'};

export class BattleScene extends Phaser.Scene{
  constructor(){super('Battle')}
  init(d){this.dungeonId=d.dungeonId||'village-des-contes'}
  create(){
    const {width:w,height:h}=this.scale;
    const dungeon=DUNGEONS[this.dungeonId];
    const isBoss=!G.bossDefeated(dungeon.bossId);
    const eid=isBoss?dungeon.bossId:Phaser.Utils.Array.GetRandom(dungeon.enemyPool);
    this.isBoss=isBoss;
    this.enemyData=ENEMIES[eid];
    this.enemy={...this.enemyData,hp:this.enemyData.baseHealth,maxHp:this.enemyData.baseHealth};
    const s=G.get('playerStats');
    this.hero={hp:G.get('currentHp'),maxHp:s.hp,atk:s.atk,def:s.def};
    this.turn='hero';this.busy=false;
    drawArena(this,w,h,isBoss);
    this.enemySpr=createCharacter(this,SPRITE_KIND[this.enemyData.sprite]||'wolf',w*.74,h*.60,undefined,.66);
    this.add.text(w*.74,h*.60-112,this.enemyData.name,{fontFamily:'Georgia, serif',fontSize:'9px',color:P.textG}).setOrigin(.5);
    this.heroSpr=createCharacter(this,'hero',w*.27,h*.66,undefined,.70);
    this.add.text(w*.27,h*.66-120,G.get('playerName'),{fontFamily:'Georgia, serif',fontSize:'9px',color:P.textP}).setOrigin(.5);
    this.heroBar=createManhwaBar(this,20,18,100,11,P.gold);
    this.enemyBar=createManhwaBar(this,w-120,18,100,11,P.red);
    this.log(`Un ${this.enemyData.name} apparaît !`,'enemy');
    this.buttons=[];
    this.makeActionBtn(w*.15,h-25,'Attaquer',P.textG,()=>this.attack());
    this.makeActionBtn(w*.38,h-25,'Fil',P.textG,()=>this.fil());
    this.makeActionBtn(w*.62,h-25,'Soin',P.textS,()=>this.heal());
    this.makeActionBtn(w*.85,h-25,'Fuir',P.textD,()=>this.flee());
  }

  makeActionBtn(x,y,label,color,cb){
    const g=this.add.graphics();
    g.fillStyle(0x101018,1);g.fillRoundedRect(x-40,y-15,80,30,8);
    g.lineStyle(1.6,P.gold,.85);g.strokeRoundedRect(x-40,y-15,80,30,8);
    this.add.text(x,y,label,{fontFamily:'Georgia, serif',fontSize:'10px',color}).setOrigin(.5);
    const b=this.add.rectangle(x,y,80,30,0xffffff,0).setInteractive();
    b.on('pointerdown',()=>{if(!this.busy&&this.turn==='hero')cb()});
    this.buttons.push(b);
  }

  updateBars(){this.heroBar.width=Math.max(0,(this.hero.hp/this.hero.maxHp)*96);this.enemyBar.width=Math.max(0,(this.enemy.hp/this.enemy.maxHp)*96)}
  log(m,who='hero'){
    const {width:w,height:h}=this.scale;
    this.logBubble?.destroy();
    const s=who==='enemy'?this.enemySpr:this.heroSpr;
    this.logBubble=createSpeechBubble(this,w/2,h*.78,m,s.x,s.y,w-40);
  }

  // Camera punch : secousse brève, puis zoom 1.1 -> 1 en 100 ms.
  punch(){
    const cam=this.cameras.main;
    cam.shake(150,0.01);
    cam.zoomTo(1.1,50);
    this.time.delayedCall(50,()=>cam.zoomTo(1,50));
  }

  // Impact frame : flash blanc de 50 ms, puis écran assombri qui s'efface.
  impactFrame(){
    const {width:w,height:h}=this.scale;
    this.cameras.main.flash(50,255,255,255);
    const dark=this.add.rectangle(0,0,w,h,0x000000,0.5).setOrigin(0).setScrollFactor(0).setDepth(900);
    this.tweens.add({targets:dark,alpha:0,duration:200,onComplete:()=>dark.destroy()});
  }

  attack(){
    this.busy=true;Audio.sfx('hit');
    const dmg=Math.max(1,this.hero.atk-this.enemyData.baseDefense+Phaser.Math.Between(-1,2));
    this.enemy.hp-=dmg;this.log(`Elian inflige ${dmg} dégâts !`);
    this.tweens.add({targets:this.enemySpr,x:this.enemySpr.x+8,duration:80,yoyo:true});
    this.punch();spawnSpeedLines(this);
    spawnImpactText(this,this.enemySpr.x,this.enemySpr.y-30,Phaser.Utils.Array.GetRandom(['BAM','SLASH','CRACK']));
    this.updateBars();
    this.time.delayedCall(900,()=>this.check());
  }

  fil(){
    this.busy=true;Audio.sfx('fil');
    const dmg=Math.max(2,Math.floor(this.hero.atk*1.6)-this.enemyData.baseDefense);
    this.enemy.hp-=dmg;G.set('corruption',(G.get('corruption')||0)+5);
    this.log(`Fil Doré : ${dmg} dégâts ! (+5 corruption)`);
    this.tweens.add({targets:this.enemySpr,alpha:.3,duration:100,yoyo:true,repeat:2});
    this.punch();spawnSpeedLines(this,20);this.impactFrame();
    spawnGoldenThread(this,this.heroSpr.x,this.heroSpr.y,this.enemySpr.x,this.enemySpr.y);
    this.updateBars();
    this.time.delayedCall(900,()=>this.check());
  }

  heal(){
    this.busy=true;
    const r=Inv.use('potion-de-seve');
    if(r.ok){this.hero.hp=G.get('currentHp');Audio.sfx('heal');this.log('Potion : '+r.msg)}
    else this.log(r.msg);
    this.updateBars();
    this.time.delayedCall(900,()=>this.enemyTurn());
  }

  flee(){
    this.busy=true;
    if(Math.random()<.5){this.log('Tu fuis...');Audio.sfx('ui');this.time.delayedCall(800,()=>this.end(false))}
    else{this.log('Fuite impossible !');this.time.delayedCall(800,()=>this.enemyTurn())}
  }

  check(){if(this.enemy.hp<=0){this.enemy.hp=0;this.updateBars();this.log(`${this.enemyData.name} est vaincu !`);this.time.delayedCall(1000,()=>this.end(true))}else this.enemyTurn()}

  enemyTurn(){
    this.turn='enemy';
    const dmg=Math.max(1,this.enemyData.baseAttack-this.hero.def+Phaser.Math.Between(-1,1));
    this.hero.hp-=dmg;this.log(`${this.enemyData.name} inflige ${dmg} dégâts !`,'enemy');
    this.tweens.add({targets:this.heroSpr,x:this.heroSpr.x-8,duration:80,yoyo:true});
    this.punch();
    this.updateBars();
    this.time.delayedCall(900,()=>{
      if(this.hero.hp<=0){this.hero.hp=0;Audio.sfx('defeat');this.time.delayedCall(900,()=>this.end(false,true))}
      else{this.turn='hero';this.busy=false}
    });
  }

  end(victory,died=false){
    G.set('currentHp',Math.max(0,this.hero.hp));
    if(died){this.scene.start('GameOver');return}
    if(victory){
      const gold=Phaser.Math.Between(this.enemyData.gold[0],this.enemyData.gold[1]);
      G.addGold(gold);
      this.enemyData.items?.forEach(i=>{if(Math.random()<i.c)G.addItem(i.id);QSys.onCollect(i.id)});
      QSys.onKill(this.enemyData.name);
      if(this.isBoss)G.markBoss(this.enemyData.name);
      Audio.sfx('victory');
      this.log(`Victoire ! +${gold} or`);
      this.time.delayedCall(1200,()=>this.scene.start('Overworld'));
    } else this.time.delayedCall(600,()=>this.scene.start('Overworld'));
  }
}
