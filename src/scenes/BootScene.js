import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    this.add.text(this.scale.width / 2, this.scale.height / 2 - 24, 'CAPE MAY BROTHERS', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.text(this.scale.width / 2, this.scale.height / 2 + 28, 'Milestone 1 foundation', {
      fontFamily: 'Arial',
      fontSize: '24px',
      color: '#88c0d0'
    }).setOrigin(0.5);
  }
}
