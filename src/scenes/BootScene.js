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
    [
      'mrs-emma', 'maid-1', 'maid-2',
      'street-skater', 'street-cyclist', 'street-lifeguard',
      'boardwalk-surfer', 'boardwalk-beachgoer', 'boardwalk-lifeguard',
      'arcade-employee', 'arcade-teen', 'arcade-bouncer'
    ].forEach((character) => {
      this.load.spritesheet(
        `enemy-${character}`,
        `/assets/interim/characters/${character}-4-pose-atlas.png`,
        { frameWidth: 380, frameHeight: 380 }
      );
    });
    this.load.image('motel-room-double', '/assets/interim/backgrounds/motel_room_double.jpeg');
    this.load.image('street-walk', '/assets/interim/backgrounds/street_walk.jpeg');
    this.load.image('boardwalk', '/assets/interim/backgrounds/boardwalk_2.jpeg');
    this.load.image('arcade-inside', '/assets/interim/backgrounds/arcade_inside.jpeg');
  }

  create() {
    this.scene.start('Title');
  }
}
