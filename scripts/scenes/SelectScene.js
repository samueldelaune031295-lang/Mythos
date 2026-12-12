import * as Phaser from 'phaser';
import { P } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { QSys } from '../systems/questSystem.js';
import { Audio } from '../systems/audioManager.js';

const CLASSES=[
  {id:'tisseur',name:'Tisseur',sub:'Celui qui voit les fils',desc:'Tu perçois les Récits. Chaque fil tiré laisse une trace.',stats:{hp:28,atk:7,def:3,spd:10,focus:12},sig:'Fil Doré'},
  {id:'veilleur',name:'Veilleur',sub:'Le gardien du Seuil',desc:'Tu protèges les zones sûres. Ton bouclier est un serment.',stats:{hp:40,atk:5,def:8,spd:6,focus:8},sig:'Serment de Pierre'},
  {id:'conteur',name:'Conteur',sub:'La voix qui réécrit',desc:'Tu parles aux histoires. Tu ne les brises pas, tu les réécris.',stats:{hp:24,atk:9,def:4,spd:8,focus:14},sig:'Récit Alternatif'}
];

export class SelectScene extends Phaser.Scene{
  constructor(){super('Select')}
  create(){
    const {width:w,height:h}=this.scale;
    this.add.rectangle(0,0,w,h,P.bgNight).setOrigin(0);
    this.add.text(w/2,20,'MYTHOS',{fontFamily:'Courier New',fontSize:'24px',color:P.textG,fontStyle:'bold'}).setOrigin(.5);
    this.add.text(w/2,50,'Choisis ta voie, Tisseur.',{fontFamily:'Courier New',fontSize:'11px',color:P.textS,fontStyle:'italic'}).setOrigin(.5);
    const cw=145,ch=186,gap=12,sx=(w-(cw*3+gap*2))/2,cy=68;
    CLASSES.forEach((c,i)=>{
      const x=sx+i*(cw+gap);
      const card=this.add.rectangle(x,cy,cw,ch,P.bgCard).setOrigin(0).setStrokeStyle(2,P.border).setInteractive();
      this.add.text(x+cw/2,cy+10,c.name,{fontFamily:'Courier New',fontSize:'16px',color:P.textP,fontStyle:'bold'}).setOrigin(.5,0);
      this.add.text(x+cw/2,cy+30,c.sub,{fontFamily:'Courier New',fontSize:'8px',color:P.textS,fontStyle:'italic',wordWrap:{width:cw-16},align:'center'}).setOrigin(.5,0);
      this.add.text(x+8,cy+52,c.desc,{fontFamily:'Courier New',fontSize:'8px',color:P.textP,wordWrap:{width:cw-16},lineSpacing:2});
      this.add.text(x+8,cy+100,`PV ${c.stats.hp}  ATQ ${c.stats.atk}\nDEF ${c.stats.def}  FOC ${c.stats.focus}`,{fontFamily:'Courier New',fontSize:'8px',color:P.textS,lineSpacing:3});
      this.add.text(x+8,cy+136,`« ${c.sig} »`,{fontFamily:'Courier New',fontSize:'8px',color:P.textG,fontStyle:'bold',wordWrap:{width:cw-16}});
      card.on('pointerover',()=>{card.setFillStyle(P.bgHover);card.setStrokeStyle(2,P.gold)});
      card.on('pointerout',()=>{card.setFillStyle(P.bgCard);card.setStrokeStyle(2,P.border)});
      card.on('pointerdown',()=>{
        Audio.sfx('ui');
        G.set('selectedClass',c.id);
        G.set('baseStats',{...c.stats});
        G.set('playerStats',{...c.stats});
        G.set('currentHp',c.stats.hp);
        G.set('currentFocus',c.stats.focus);
        G.set('signature',c.sig);
        QSys.start('P1');
        this.scene.start('Overworld');
      });
    });
  }
}
