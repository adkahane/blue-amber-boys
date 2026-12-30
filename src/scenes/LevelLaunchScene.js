import Phaser from 'phaser';
import levels from '../config/levels.js';
import { setupSceneAudio } from '../audio/audioManager.js';

export default class LevelLaunchScene extends Phaser.Scene {
  constructor() {
    super('LevelLaunch');
  }

  create(data) {
    setupSceneAudio(this, 'levelLaunch');
    const level = levels[data.levelKey];
    this.add.rectangle(0, 0, 1280, 720, 0x17223b).setOrigin(0);
    this.add.text(640, 300, level.name, {
      fontFamily: 'Arial Black', fontSize: '48px', color: '#ffffff',
      stroke: '#2a1738', strokeThickness: 10
    }).setOrigin(0.5);
    const prompt = this.add.text(640, 420, 'PRESS ANY BUTTON TO START', {
      fontFamily: 'Arial Black', fontSize: '28px', color: '#ffdc52'
    }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.25, yoyo: true, repeat: -1, duration: 700 });

    this.launch = () => this.scene.start('Game', data);
    this.input.keyboard.once('keydown', this.launch);
    this.input.once('pointerdown', this.launch);
    this.gamepadHandler = (pad, button) => {
      if (button.index === 0) this.launch();
    };
    this.input.gamepad?.on('down', this.gamepadHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.gamepad?.off('down', this.gamepadHandler);
    });
  }
}
