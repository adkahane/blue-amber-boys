import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    ['ari', 'ben', 'adam', 'natan', 'raffi'].forEach((character) => {
      this.load.spritesheet(
        `brother-${character}`,
        `/assets/interim/characters/${character}-4-pose-atlas.png`,
        { frameWidth: 320, frameHeight: 320 }
      );
    });
    this.load.image('hotel-prototype', '/assets/interim/backgrounds/blue-amber-hotel-1280x720.png');
  }

  create() {
    this.scene.start('Title');
  }
}
