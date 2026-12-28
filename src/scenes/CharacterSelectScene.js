import Phaser from 'phaser';
import characters from '../config/characters.js';

function drawPlaceholderCharacter(scene, character, x, baseY) {
  const g = scene.add.graphics();
  const heights = { ari: 128, ben: 128, adam: 116, natan: 108, raphael: 82 };
  const builds = { ari: 34, ben: 34, adam: 38, natan: 48, raphael: 28 };
  const height = heights[character.id];
  const build = builds[character.id];
  const top = baseY - height;
  const headY = top + (character.id === 'natan' ? 18 : 14);
  const headRadius = character.id === 'raphael' ? 18 : 22;

  g.fillStyle(0x38271f);
  g.fillRect(x - build / 2 - 3, baseY - 22, build + 6, 22);
  g.fillStyle(Phaser.Display.Color.HexStringToColor(character.color).color);
  g.fillRect(x - build / 2, baseY - 76, build, 54);
  g.fillStyle(0xd59a63);
  g.fillRect(x - build / 2 + 5, baseY - 76, build - 10, 12);
  g.fillStyle(0x6b4a35);
  g.fillRect(x - build / 2 + 2, baseY - 22, 12, 22);
  g.fillRect(x + build / 2 - 14, baseY - 22, 12, 22);
  g.fillStyle(0x59433d);
  g.fillRect(x - build / 2 + 2, baseY - 2, 14, 10);
  g.fillRect(x + build / 2 - 16, baseY - 2, 14, 10);

  g.fillStyle(0xe0ad78);
  g.fillCircle(x, headY, headRadius);

  g.fillStyle(0x4a3028);
  if (character.id === 'ben' || character.id === 'natan') {
    g.fillRect(x - headRadius, headY - headRadius - 5, headRadius * 2, 12);
  } else if (character.id === 'adam') {
    g.fillRect(x - headRadius - 3, headY - headRadius - 5, headRadius * 2 + 6, 10);
    g.fillStyle(0x79c267);
    g.fillRect(x - 14, headY - headRadius - 5, 28, 10);
  } else if (character.id === 'raphael') {
    g.fillCircle(x - 15, headY - 17, 8);
    g.fillCircle(x, headY - 20, 8);
    g.fillCircle(x + 15, headY - 17, 8);
  } else {
    g.fillRect(x - headRadius, headY - headRadius - 5, headRadius * 2, 8);
    g.fillRect(x - 3, headY - headRadius - 5, 6, 18);
  }

  if (character.id === 'ari' || character.id === 'ben') {
    g.lineStyle(3, 0x202530);
    g.strokeCircle(x - 8, headY + 2, 7);
    g.strokeCircle(x + 8, headY + 2, 7);
  }
  if (character.id === 'adam') {
    g.fillStyle(0x1d2636);
    g.fillRect(x - 18, headY - 3, 36, 8);
  }
  if (character.id === 'natan') {
    g.fillStyle(0xf5f5f5);
    g.fillRect(x - 24, headY - 32, 48, 10);
    g.fillStyle(0x17468f);
    g.fillRect(x - 24, headY - 38, 48, 8);
  }
  if (character.id === 'raphael') {
    g.fillStyle(0x4a3028);
    g.fillRect(x - 15, baseY - 2, 12, 8);
    g.fillRect(x + 3, baseY - 2, 12, 8);
  }

  g.lineStyle(3, 0x202530);
  g.strokeRect(x - build / 2 - 3, baseY - height + 2, build + 6, height);
  return g;
}

export default class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super('CharacterSelect');
  }

  create() {
    this.selectedIndex = 0;
    this.cardBorders = [];

    this.add.rectangle(0, 0, 1280, 720, 0x17223b).setOrigin(0);
    this.add.text(640, 38, 'CHOOSE YOUR BROTHER', {
      fontFamily: 'Arial Black',
      fontSize: '42px',
      color: '#ffffff',
      stroke: '#2a1738',
      strokeThickness: 8
    }).setOrigin(0.5);

    const cardXs = [128, 368, 608, 848, 1088];
    characters.forEach((character, index) => {
      const x = cardXs[index];
      const card = this.add.rectangle(x, 285, 220, 330, 0xf4efe3)
        .setStrokeStyle(3, 0x26334d);
      const border = this.add.graphics();
      this.cardBorders[index] = border;
      const assetId = character.id === 'raphael' ? 'raffi' : character.id;
      this.add.image(x, 405, `brother-${assetId}`, 0)
        .setOrigin(0.5, 1)
        .setScale(0.58);
      this.add.text(x, 438, character.name, {
        fontFamily: 'Arial Black',
        fontSize: '24px',
        color: '#202530'
      }).setOrigin(0.5);
      this.add.text(x, 466, `${character.age} YEARS OLD`, {
        fontFamily: 'Arial',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#596174'
      }).setOrigin(0.5);

      const zone = this.add.zone(x, 285, 220, 330).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => this.selectCharacter(index));
      zone.on('pointerover', () => card.setFillStyle(0xffffff));
      zone.on('pointerout', () => card.setFillStyle(0xf4efe3));
    });

    this.infoName = this.add.text(640, 532, '', {
      fontFamily: 'Arial Black',
      fontSize: '26px',
      color: '#ffdc52'
    }).setOrigin(0.5);
    this.infoPersonality = this.add.text(640, 566, '', {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: '#ffffff'
    }).setOrigin(0.5);
    this.infoStyle = this.add.text(640, 590, '', {
      fontFamily: 'Arial',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#88c0d0'
    }).setOrigin(0.5);

    this.attributeTexts = {};
    this.attributeBars = {};
    const attributeNames = ['Power', 'Speed', 'Defense', 'Health', 'Technique'];
    attributeNames.forEach((name, index) => {
      const x = 370 + index * 138;
      this.attributeTexts[index] = this.add.text(x, 626, name, {
        fontFamily: 'Arial',
        fontSize: '13px',
        color: '#ffffff'
      }).setOrigin(0.5);
      this.attributeBars[index] = this.add.graphics();
    });

    this.confirmText = this.add.text(640, 684, 'CONFIRM CHARACTER', {
      fontFamily: 'Arial Black',
      fontSize: '22px',
      color: '#202530'
    }).setOrigin(0.5);
    this.confirmBackground = this.add.rectangle(640, 684, 310, 50, 0xffdc52)
      .setStrokeStyle(4, 0xffffff);
    this.confirmText.setDepth(2);
    const confirmZone = this.add.zone(640, 684, 310, 50).setInteractive({ useHandCursor: true });
    confirmZone.on('pointerover', () => this.confirmBackground.setFillStyle(0xffffff));
    confirmZone.on('pointerout', () => this.confirmBackground.setFillStyle(0xffdc52));
    confirmZone.on('pointerdown', () => this.confirmCharacter());

    this.leftHandler = () => this.selectCharacter((this.selectedIndex - 1 + characters.length) % characters.length);
    this.rightHandler = () => this.selectCharacter((this.selectedIndex + 1) % characters.length);
    this.enterHandler = () => this.confirmCharacter();
    this.input.keyboard.on('keydown-LEFT', this.leftHandler);
    this.input.keyboard.on('keydown-RIGHT', this.rightHandler);
    this.input.keyboard.on('keydown-ENTER', this.enterHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown-LEFT', this.leftHandler);
      this.input.keyboard.off('keydown-RIGHT', this.rightHandler);
      this.input.keyboard.off('keydown-ENTER', this.enterHandler);
    });

    this.selectCharacter(0);
  }

  selectCharacter(index) {
    this.selectedIndex = index;
    this.cardBorders.forEach((border, borderIndex) => {
      border.clear();
      if (borderIndex === index) {
        border.lineStyle(7, 0xffdc52);
        border.strokeRect([128, 368, 608, 848, 1088][borderIndex] - 114, 128, 228, 314);
      }
    });

    const character = characters[index];
    this.infoName.setText(`${character.name} — ${character.color === '#ef3340' ? 'RED' : character.color === '#2979ff' ? 'BLUE' : character.color === '#ffd600' ? 'YELLOW' : character.color === '#20c933' ? 'GREEN' : 'ORANGE'}`);
    this.infoPersonality.setText(character.personality);
    this.infoStyle.setText(character.fightingStyle);

    const values = Object.values(character.attributes);
    values.forEach((value, attributeIndex) => {
      const bar = this.attributeBars[attributeIndex];
      const x = 370 + attributeIndex * 138;
      bar.clear();
      bar.fillStyle(0x596174);
      bar.fillRect(x - 42, 648, 84, 8);
      bar.fillStyle(0xffdc52);
      bar.fillRect(x - 42, 648, 84 * (value / 10), 8);
    });
  }

  confirmCharacter() {
    if (this.scene.isActive()) {
      this.scene.stop();
      this.scene.start('LevelSelect', { characterId: characters[this.selectedIndex].id });
    }
  }
}
