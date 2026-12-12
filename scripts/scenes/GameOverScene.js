import * as Phaser from 'phaser';
import { P } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { Audio } from '../systems/audioManager.js';

export class GameOverScene extends Phaser.Scene{
  constructor(){super('GameOver')}
  create(){
    const {width:w,height:h}=this.scale;
    this.add.rectangle(0,0,w,h,P.bgDeep).setOrigin(0);
    this.add.text(w/2,h/2-30,'Elian est tombé...',{fontFamily:'Courier New',fontSize:'22px',color:P.textG}).setOrigin(.5);
    this.add.text(w/2,h/2+5,'Mais un Tisseur ne meurt pas vraiment.',{fontFamily:'Courier New',fontSize:'10px',color:P.textS,fontStyle:'italic'}).setOrigin(.5);
    const btn=this.add.text(w/2,h-50,'[ Réessayer ]',{fontFamily:'Courier New',fontSize:'14px',color:P.textG}).setOrigin(.5).setInteractive();
    this.tweens.add({targets:btn,alpha:.4,duration:800,yoyo:true,repeat:-1});
    btn.on('pointerdown',()=>{Audio.sfx('ui');const s=G.get('playerStats');G.set('currentHp',s.hp);this.scene.start('Overworld')});
  }
}
