import Phaser from 'phaser';
import { setupSceneAudio } from '../audio/audioManager.js';

export default class CutsceneScene extends Phaser.Scene {
  constructor() {
    super('Cutscene');
  }

  create(data) {
    setupSceneAudio(this, 'cutscene');
    this.nextData = data;
    this.add.rectangle(0, 0, 1280, 720, 0x111827).setOrigin(0);
    this.add.text(640, 300, 'LEVEL CUTSCENE PLACEHOLDER', {
      fontFamily: 'Arial Black', fontSize: '38px', color: '#ffdc52'
    }).setOrigin(0.5);
    this.add.text(640, 370, 'Placeholder scene — story artwork goes here', {
      fontFamily: 'Arial', fontSize: '22px', color: '#ffffff'
    }).setOrigin(0.5);
    this.time.delayedCall(1800, () => this.scene.start('LevelLaunch', this.nextData));
  }
}
