import * as Phaser from 'phaser';
import { TitleScene } from './scenes/TitleScene.js';
import { SelectScene } from './scenes/SelectScene.js';
import { OverworldScene } from './scenes/OverworldScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { GameOverScene } from './scenes/GameOverScene.js';

const config={
  type:Phaser.AUTO,width:480,height:270,parent:'game',
  backgroundColor:'#05050b',pixelArt:false,antialias:true,roundPixels:false,
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH,max:{width:960,height:540}},
  scene:[TitleScene,SelectScene,OverworldScene,BattleScene,GameOverScene]
};

const game=new Phaser.Game(config);
window.game=game;
setTimeout(()=>document.getElementById('splash').classList.add('h'),800);

if('serviceWorker' in navigator){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js'));
}
