import * as Phaser from 'phaser';
import { P } from '../data/constants.js';
import { G } from '../systems/gameState.js';
import { Audio } from '../systems/audioManager.js';
import { ensureArt } from '../utils/art.js';

const SERIF = 'Georgia, "Times New Roman", serif';

export class GameOverScene extends Phaser.Scene{
  constructor(){super('GameOver')}
  create(){
    const {width:w,height:h}=this.scale;
    ensureArt(this);
    this.add.image(0,0,'bg_titre').setOrigin(0);
    this.add.rectangle(0,0,w,h,0x05050a,.45).setOrigin(0).setDepth(-60);

    // Le héros tombé, silhouette refroidie
    this.add.image(w/2,h*.72,'char_tisseur').setOrigin(.5,1).setScale(.8).setTint(0x5a6478).setDepth(-55);

    this.add.text(w/2,h*.22,'FIN DU CONTE',{fontFamily:SERIF,fontSize:'9px',color:P.textM}).setOrigin(.5);
    this.add.text(w/2,h*.30,'Elian est tombé…',{fontFamily:SERIF,fontSize:'24px',color:P.textG,fontStyle:'bold'}).setOrigin(.5);
    this.add.text(w/2,h*.36,'Mais un Tisseur ne meurt pas vraiment.',{fontFamily:SERIF,fontSize:'10px',color:P.textS,fontStyle:'italic'}).setOrigin(.5);

    const g=this.add.graphics();
    g.lineStyle(1,P.gold,.5);g.lineBetween(w/2-80,h*.44,w/2+80,h*.44);

    const btn=this.add.text(w/2,h-48,'RÉESSAYER',{fontFamily:SERIF,fontSize:'12px',color:P.textG}).setOrigin(.5).setInteractive();
    this.tweens.add({targets:btn,alpha:.4,duration:900,yoyo:true,repeat:-1});
    btn.on('pointerdown',()=>{
      Audio.sfx('ui');
      const s=G.get('playerStats');
      G.set('currentHp',s.hp);
      this.scene.start('Overworld');
    });
  }
}
