import Phaser from 'phaser';
import BootScene from '../scenes/BootScene.js';
import TitleScene from '../scenes/TitleScene.js';
import CharacterSelectScene from '../scenes/CharacterSelectScene.js';
import GameScene from '../scenes/GameScene.js';
import LevelSelectScene from '../scenes/LevelSelectScene.js';
import CutsceneScene from '../scenes/CutsceneScene.js';
import LevelLaunchScene from '../scenes/LevelLaunchScene.js';
import WinScene from '../scenes/WinScene.js';

const gameConfig = {
  type: Phaser.AUTO,
  width: 1280,
  height: 720,
  parent: 'game-container',
  backgroundColor: '#17223b',
  render: {
    pixelArt: true
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  input: {
    gamepad: true
  },
  scene: [BootScene, TitleScene, CharacterSelectScene, LevelSelectScene, CutsceneScene, LevelLaunchScene, GameScene, WinScene]
};

export default gameConfig;
