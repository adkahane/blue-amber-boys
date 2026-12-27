import Phaser from 'phaser';
import BootScene from '../scenes/BootScene.js';

const gameConfig = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  parent: 'game-container',
  backgroundColor: '#17223b',
  render: {
    pixelArt: true
  },
  scene: [BootScene]
};

export default gameConfig;
