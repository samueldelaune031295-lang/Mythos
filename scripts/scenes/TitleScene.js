import * as Phaser from 'phaser';
import { P } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { Audio } from '../systems/audioManager.js';
import { ensureArt } from '../utils/art.js';
import { spawnEmbers } from '../utils/webtoon.js';

const SERIF = 'Georgia, "Times New Roman", serif';

export class TitleScene extends Phaser.Scene{
  constructor(){super('Title')}
  create(){
    const {width:w,height:h}=this.scale;
    ensureArt(this);
    this.add.image(0,0,'bg_titre').setOrigin(0);
    spawnEmbers(this);

    // Filet doré + losange, comme un titre de planche
    const deco=this.add.graphics();
    deco.lineStyle(1.5,P.gold,.8);
    deco.lineBetween(w/2-96,62,w/2+96,62);
    deco.lineBetween(w/2-96,66,w/2+96,66);
    deco.fillStyle(P.gold,1);
    deco.fillPoints([{x:w/2,y:56},{x:w/2+6,y:64},{x:w/2,y:72},{x:w/2-6,y:64}],true);
    deco.setDepth(1);

    this.add.text(w/2,32,'CHAPITRE 1',{fontFamily:SERIF,fontSize:'9px',color:P.textM}).setOrigin(.5).setDepth(2);
    this.add.text(w/2,86,'MYTHOS',{fontFamily:SERIF,fontSize:'44px',color:P.textG,fontStyle:'bold'}).setOrigin(.5).setDepth(2);
    this.add.text(w/2,124,'Le Village des Contes',{fontFamily:SERIF,fontSize:'11px',color:P.textS,fontStyle:'italic'}).setOrigin(.5).setDepth(2);
    this.add.text(w/2,148,'Le Récit s\u2019éveille…',{fontFamily:SERIF,fontSize:'9px',color:P.textM}).setOrigin(.5).setDepth(2);

    const btn=this.add.text(w/2,h-58,'TOUCHER POUR COMMENCER',{fontFamily:SERIF,fontSize:'11px',color:P.textG}).setOrigin(.5).setInteractive().setDepth(2);
    const under=this.add.graphics().setDepth(2);
    under.lineStyle(1,P.gold,.55);
    under.lineBetween(w/2-74,h-44,w/2+74,h-44);
    this.tweens.add({targets:[btn,under],alpha:.35,duration:1200,yoyo:true,repeat:-1});

    btn.on('pointerdown',()=>{Audio.init();Audio.sfx('ui');if(G.get('selectedClass'))this.scene.start('Overworld');else this.scene.start('Select')});

    const mute=this.add.text(w-14,12,'Son',{fontFamily:SERIF,fontSize:'10px',color:P.textS}).setOrigin(1,0).setInteractive().setDepth(2);
    mute.on('pointerdown',()=>{Audio.sfx('ui');mute.setText(mute.text==='Son'?'Muet':'Son')});
  }
}
