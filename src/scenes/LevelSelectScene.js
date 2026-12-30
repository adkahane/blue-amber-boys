import Phaser from 'phaser';
import levels from '../config/levels.js';
import { setupSceneAudio } from '../audio/audioManager.js';

export default class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelect');
  }

  create(data) {
    setupSceneAudio(this, 'levelSelect');
    this.characterId = data.characterId;
    this.players = data.players ?? [{ id: 0, characterId: data.characterId }];
    this.levelKeys = Object.keys(levels);
    this.selectedIndex = 0;
    this.controllerStates = new Map();

    this.add.rectangle(0, 0, 1280, 720, 0x17223b).setOrigin(0);
    this.add.text(640, 70, 'SELECT LEVEL', {
      fontFamily: 'Arial Black', fontSize: '48px', color: '#ffdc52',
      stroke: '#2a1738', strokeThickness: 10
    }).setOrigin(0.5);

    this.levelButtons = this.levelKeys.map((key, index) => {
      const y = 190 + index * 105;
      const level = levels[key];
      const box = this.add.rectangle(640, y, 620, 78, 0xf4efe3)
        .setStrokeStyle(4, 0x26334d)
        .setInteractive({ useHandCursor: true });
      const label = this.add.text(640, y, `${index + 1}. ${level.name}`, {
        fontFamily: 'Arial Black', fontSize: '26px', color: '#202530'
      }).setOrigin(0.5);
      box.on('pointerdown', () => this.selectLevel(index));
      box.on('pointerover', () => box.setFillStyle(0xffffff));
      box.on('pointerout', () => box.setFillStyle(0xf4efe3));
      return { box, label };
    });

    this.upHandler = () => this.selectLevel((this.selectedIndex - 1 + this.levelKeys.length) % this.levelKeys.length);
    this.downHandler = () => this.selectLevel((this.selectedIndex + 1) % this.levelKeys.length);
    this.enterHandler = () => this.startLevel();
    this.input.keyboard.on('keydown-UP', this.upHandler);
    this.input.keyboard.on('keydown-DOWN', this.downHandler);
    this.input.keyboard.on('keydown-ENTER', this.enterHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown-UP', this.upHandler);
      this.input.keyboard.off('keydown-DOWN', this.downHandler);
      this.input.keyboard.off('keydown-ENTER', this.enterHandler);
    });
    this.selectLevel(0);
  }

  update(time) {
    this.players.forEach((player) => {
      if (player.gamepadIndex === undefined) return;
      const pad = this.input.gamepad?.getPad(player.gamepadIndex);
      if (!pad?.connected) return;
      const state = this.controllerStates.get(player.gamepadIndex) ?? { confirmDown: false, navAt: 0 };
      const vertical = pad.axes[1]?.getValue() ?? 0;
      const up = pad.up || vertical < -0.55;
      const down = pad.down || vertical > 0.55;
      if (time >= state.navAt && (up || down)) {
        this.selectLevel((this.selectedIndex + (up ? -1 : 1) + this.levelKeys.length) % this.levelKeys.length);
        state.navAt = time + 220;
      }
      const confirmDown = Boolean(pad.buttons[0]?.pressed);
      if (confirmDown && !state.confirmDown) this.startLevel();
      state.confirmDown = confirmDown;
      this.controllerStates.set(player.gamepadIndex, state);
    });
  }

  selectLevel(index) {
    this.selectedIndex = index;
    this.levelButtons.forEach(({ box }, i) => box.setStrokeStyle(4, i === index ? 0xef3340 : 0x26334d));
  }

  startLevel() {
    this.scene.start('Cutscene', {
      characterId: this.characterId,
      levelId: levels[this.levelKeys[this.selectedIndex]].id,
      levelKey: this.levelKeys[this.selectedIndex],
      nextLevelIndex: this.selectedIndex,
      players: this.players
    });
  }
}
