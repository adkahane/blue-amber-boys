import Phaser from 'phaser';
import { loadAudioAssets } from '../audio/audioManager.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    loadAudioAssets(this);
    ['ari', 'ben', 'adam', 'natan', 'raffi'].forEach((character) => {
      this.load.spritesheet(
        `brother-${character}`,
        `/assets/characters/brothers/${character}/${character}-4-pose-atlas.png`,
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
        `/assets/characters/npc/${character}/${character}-4-pose-atlas.png`,
        { frameWidth: 380, frameHeight: 380 }
      );
    });
    this.load.image('motel-room-double', '/assets/backgrounds/motel_room_double.jpeg');
    this.load.image('street-walk', '/assets/backgrounds/street_walk.jpeg');
    this.load.image('boardwalk', '/assets/backgrounds/boardwalk_2.jpeg');
    this.load.image('arcade-inside', '/assets/backgrounds/arcade_inside.jpeg');
  }

  create() {
    this.scene.start('Title');
  }
}
