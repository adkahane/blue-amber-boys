import Phaser from 'phaser';
import { setupSceneAudio } from '../audio/audioManager.js';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    setupSceneAudio(this, 'title');
    const { width, height } = this.scale;

    this.add.rectangle(0, 0, width, height, 0x17365a).setOrigin(0);
    this.add.rectangle(0, 470, width, 250, 0xf2d492).setOrigin(0);
    this.add.rectangle(0, 500, width, 220, 0x39a6a3).setOrigin(0);

    const moon = this.add.circle(1060, 150, 70, 0xffefad);
    moon.setStrokeStyle(5, 0xffffff);
    this.add.text(80, 85, 'KAHANE', {
      fontFamily: 'Arial Black',
      fontSize: '80px',
      color: '#ffdc52',
      stroke: '#2a1738',
      strokeThickness: 12
    }).setOrigin(0, 0);
    this.add.text(80, 155, 'BROTHERS', {
      fontFamily: 'Arial Black',
      fontSize: '88px',
      color: '#ef3340',
      stroke: '#2a1738',
      strokeThickness: 14
    }).setOrigin(0, 0);

    this.add.text(width / 2, 278, 'CAPE MAY ARCADE!', {
      fontFamily: 'Arial',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.add.rectangle(width / 2, 590, 360, 72, 0x2a1738).setStrokeStyle(5, 0xffdc52);
    const startText = this.add.text(width / 2, 590, 'START GAME', {
      fontFamily: 'Arial Black',
      fontSize: '32px',
      color: '#ffffff'
    }).setOrigin(0.5);

    const startZone = this.add.zone(width / 2, 590, 360, 72).setInteractive({ useHandCursor: true });
    startZone.on('pointerover', () => startText.setColor('#ffdc52'));
    startZone.on('pointerout', () => startText.setColor('#ffffff'));
    startZone.on('pointerdown', () => this.startGame());

    this.add.text(width / 2, 672, 'ENTER or click START GAME', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#ffffff'
    }).setOrigin(0.5);

    this.enterHandler = () => this.startGame();
    this.input.keyboard.on('keydown-ENTER', this.enterHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown-ENTER', this.enterHandler);
    });

    this.tweens.add({
      targets: moon,
      y: 160,
      duration: 2200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut'
    });
  }

  startGame() {
    if (this.scene.isActive()) {
      this.scene.stop();
      this.scene.start('CharacterSelect');
    }
  }
}
