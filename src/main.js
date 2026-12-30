import './styles.css';
import Phaser from 'phaser';
import gameConfig from './config/gameConfig.js';
import { setupMobileControls } from './mobileControls.js';

setupMobileControls();
new Phaser.Game(gameConfig);
