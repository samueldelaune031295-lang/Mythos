import * as Phaser from 'phaser';
import { P } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { QSys } from '../systems/questSystem.js';
import { Audio } from '../systems/audioManager.js';
import { ensureArt } from '../utils/art.js';

const SERIF = 'Georgia, "Times New Roman", serif';

const CLASSES=[
  {id:'tisseur',name:'Tisseur',sub:'Celui qui voit les fils',desc:'Tu perçois les Récits. Chaque fil tiré laisse une trace.',stats:{hp:28,atk:7,def:3,spd:10,focus:12},sig:'Fil Doré',art:'char_tisseur'},
  {id:'veilleur',name:'Veilleur',sub:'Le gardien du Seuil',desc:'Tu protèges les zones sûres. Ton bouclier est un serment.',stats:{hp:40,atk:5,def:8,spd:6,focus:8},sig:'Serment de Pierre',art:'char_veilleur'},
  {id:'conteur',name:'Conteur',sub:'La voix qui réécrit',desc:'Tu parles aux histoires. Tu ne les brises pas, tu les réécris.',stats:{hp:24,atk:9,def:4,spd:8,focus:14},sig:'Récit Alternatif',art:'char_conteur'}
];

export class SelectScene extends Phaser.Scene{
  constructor(){super('Select')}
  create(){
    const {width:w,height:h}=this.scale;
    ensureArt(this);
    this.add.image(0,0,'bg_titre').setOrigin(0);
    this.add.image(0,0,'vignette').setOrigin(0).setAlpha(.85).setDepth(-50);

    this.add.text(w/2,16,'MYTHOS',{fontFamily:SERIF,fontSize:'20px',color:P.textG,fontStyle:'bold'}).setOrigin(.5);
    this.add.text(w/2,40,'CHOISIS TA VOIE, TISSEUR',{fontFamily:SERIF,fontSize:'9px',color:P.textS}).setOrigin(.5);

    const cw=145,ch=196,gap=12,sx=(w-(cw*3+gap*2))/2,cy=62;

    CLASSES.forEach((c,i)=>{
      const x=sx+i*(cw+gap);

      // Panneau de carte : fond sombre, filet doré, liseré intérieur
      const g=this.add.graphics();
      g.fillStyle(0x101018,1);g.fillRoundedRect(x,cy,cw,ch,10);
      g.lineStyle(2,P.gold,.85);g.strokeRoundedRect(x,cy,cw,ch,10);
      g.lineStyle(1,0xffffff,.07);g.strokeRoundedRect(x+3,cy+3,cw-6,ch-6,8);

      // Personnage peint, pieds vers cy+126
      this.add.image(x+cw/2,cy+126,c.art).setOrigin(.5,1).setScale(.55);

      this.add.text(x+cw/2,cy+10,c.name,{fontFamily:SERIF,fontSize:'15px',color:P.textP,fontStyle:'bold'}).setOrigin(.5,0);
      this.add.text(x+cw/2,cy+28,c.sub,{fontFamily:SERIF,fontSize:'8px',color:P.textS,fontStyle:'italic'}).setOrigin(.5,0);
      this.add.text(x+9,cy+130,c.desc,{fontFamily:SERIF,fontSize:'7px',color:P.textP,wordWrap:{width:cw-18},lineSpacing:2});
      this.add.text(x+9,cy+158,`PV ${c.stats.hp}   ATQ ${c.stats.atk}\nDEF ${c.stats.def}   FOC ${c.stats.focus}`,{fontFamily:SERIF,fontSize:'7px',color:P.textS,lineSpacing:3});
      this.add.text(x+cw/2,cy+182,`« ${c.sig} »`,{fontFamily:SERIF,fontSize:'7px',color:P.textG,fontStyle:'italic'}).setOrigin(.5,0);

      const card=this.add.rectangle(x,cy,cw,ch,0xffffff,0).setOrigin(0).setInteractive();
      card.on('pointerover',()=>{g.clear();g.fillStyle(0x1a1a26,1);g.fillRoundedRect(x,cy,cw,ch,10);g.lineStyle(2.5,P.gold,1);g.strokeRoundedRect(x,cy,cw,ch,10);});
      card.on('pointerout',()=>{g.clear();g.fillStyle(0x101018,1);g.fillRoundedRect(x,cy,cw,ch,10);g.lineStyle(2,P.gold,.85);g.strokeRoundedRect(x,cy,cw,ch,10);g.lineStyle(1,0xffffff,.07);g.strokeRoundedRect(x+3,cy+3,cw-6,ch-6,8);});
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
