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
        { frameWidth: 380, frameHeight: 380 }
      );
    });
    this.load.image('motel-room-double', '/assets/interim/backgrounds/motel_room_double.jpeg');
  }

  create() {
    this.scene.start('Title');
  }
}
