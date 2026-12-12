import * as Phaser from 'phaser';
import { P } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { Audio } from '../systems/audioManager.js';

export class TitleScene extends Phaser.Scene{
  constructor(){super('Title')}
  create(){
    const {width:w,height:h}=this.scale;
    this.add.rectangle(0,0,w,h,P.bgNight).setOrigin(0);
    for(let i=0;i<30;i++){const s=this.add.rectangle(Phaser.Math.Between(0,w),Phaser.Math.Between(0,h),1,1,P.goldBright).setAlpha(Math.random()*.6+.2);this.tweens.add({targets:s,alpha:.1,duration:1000+i*50,yoyo:true,repeat:-1})}
    const title=this.add.text(w/2,h/2-40,'MYTHOS',{fontFamily:'Courier New',fontSize:'48px',color:P.textG,fontStyle:'bold'}).setOrigin(.5);
    this.add.text(w/2,h/2+5,'Chapitre 1 : Le Village des Contes',{fontFamily:'Courier New',fontSize:'12px',color:P.textS}).setOrigin(.5);
    const btn=this.add.text(w/2,h-50,'[ Toucher pour commencer ]',{fontFamily:'Courier New',fontSize:'14px',color:P.textG}).setOrigin(.5).setInteractive();
    this.tweens.add({targets:btn,alpha:.4,duration:900,yoyo:true,repeat:-1});
    btn.on('pointerdown',()=>{Audio.init();Audio.sfx('ui');if(G.get('selectedClass'))this.scene.start('Overworld');else this.scene.start('Select')});
    const mute=this.add.text(w-14,12,'Son',{fontFamily:'Courier New',fontSize:'10px',color:P.textS}).setOrigin(1,0).setInteractive();
    mute.on('pointerdown',()=>{Audio.sfx('ui');mute.setText(mute.text==='Son'?'Muet':'Son')});
  }
}
