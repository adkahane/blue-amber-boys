import Phaser from 'phaser';
import { setupSceneAudio } from '../audio/audioManager.js';

export default class WinScene extends Phaser.Scene {
  constructor() {
    super('Win');
  }

  create() {
    setupSceneAudio(this, 'win');
    this.add.rectangle(0, 0, 1280, 720, 0x17223b).setOrigin(0);
    this.add.text(640, 300, 'YOU WON', {
      fontFamily: 'Arial Black',
      fontSize: '72px',
      color: '#ffdc52',
      stroke: '#2a1738',
      strokeThickness: 14
    }).setOrigin(0.5);
    const prompt = this.add.text(640, 420, 'PRESS ANY BUTTON', {
      fontFamily: 'Arial Black',
      fontSize: '28px',
      color: '#ffffff'
    }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.25, yoyo: true, repeat: -1, duration: 700 });

    this.returnToTitle = () => this.scene.start('Title');
    this.input.keyboard.once('keydown', this.returnToTitle);
    this.input.once('pointerdown', this.returnToTitle);
    this.gamepadHandler = () => this.returnToTitle();
    this.input.gamepad?.on('down', this.gamepadHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.gamepad?.off('down', this.gamepadHandler);
    });
  }
}
