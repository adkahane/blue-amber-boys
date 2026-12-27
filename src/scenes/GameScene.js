import Phaser from 'phaser';
import { getCharacter } from '../config/characters.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create(data) {
    const character = getCharacter(data.characterId);

    this.add.rectangle(0, 0, 1280, 720, 0x79bde8).setOrigin(0);
    this.add.rectangle(0, 470, 1280, 250, 0x50614b).setOrigin(0);
    this.add.rectangle(0, 610, 1280, 110, 0x6f4b35).setOrigin(0);

    const motel = this.add.graphics();
    motel.fillStyle(0xe8c48d);
    motel.fillRect(170, 150, 940, 330);
    motel.fillStyle(0x6d2f28);
    motel.fillRect(170, 150, 940, 38);
    motel.fillStyle(0xf4efe3);
    motel.fillRect(190, 188, 900, 292);
    motel.fillStyle(0x8dc6d8);
    motel.fillRect(240, 220, 120, 120);
    motel.fillRect(920, 220, 120, 120);
    motel.fillStyle(0x4a5968);
    motel.fillRect(230, 210, 140, 10);
    motel.fillRect(910, 210, 140, 10);

    [420, 590, 760].forEach((x) => {
      motel.fillStyle(0x8d5138);
      motel.fillRect(x, 235, 105, 245);
      motel.fillStyle(0xd9ae73);
      motel.fillRect(x + 12, 247, 81, 233);
      motel.fillStyle(0x5f392d);
      motel.fillCircle(x + 82, 365, 5);
      motel.fillStyle(0xf2ddaa);
      motel.fillRect(x + 18, 270, 69, 45);
      motel.lineStyle(3, 0x5f392d);
      motel.strokeRect(x + 18, 270, 69, 45);
    });

    motel.fillStyle(0x9bc4b2);
    motel.fillRect(0, 545, 1280, 65);
    motel.fillStyle(0xf8f1df);
    motel.fillRect(0, 610, 1280, 110);

    const levelTitle = this.add.text(640, 72, 'LEVEL 1 — THE BLUE AMBER HOTEL', {
      fontFamily: 'Arial Black',
      fontSize: '34px',
      color: '#ffffff',
      stroke: '#2a1738',
      strokeThickness: 8
    }).setOrigin(0.5).setDepth(10);
    this.tweens.add({
      targets: levelTitle,
      alpha: 0,
      delay: 1800,
      duration: 700
    });

    this.createHud(character);
    this.drawSelectedCharacter(character);
  }

  createHud(character) {
    this.add.rectangle(0, 0, 1280, 92, 0x17223b, 0.94).setOrigin(0);
    this.add.text(24, 18, character.name, {
      fontFamily: 'Arial Black',
      fontSize: '27px',
      color: '#ffffff'
    });
    this.add.text(24, 52, 'HEALTH', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#88c0d0'
    });
    this.add.rectangle(98, 58, 220, 18, 0x596174).setOrigin(0, 0.5);
    this.add.rectangle(98, 58, 176, 18, 0xef3340).setOrigin(0, 0.5);
    this.add.text(370, 22, 'SCORE', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#88c0d0'
    });
    this.add.text(370, 45, '000000', {
      fontFamily: 'Arial Black',
      fontSize: '24px',
      color: '#ffffff'
    });
    this.add.text(580, 22, 'TICKETS', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#88c0d0'
    });
    this.add.text(580, 45, '50,000', {
      fontFamily: 'Arial Black',
      fontSize: '24px',
      color: '#ffdc52'
    });
  }

  drawSelectedCharacter(character) {
    const heights = { ari: 128, ben: 128, adam: 116, natan: 108, raphael: 82 };
    const builds = { ari: 34, ben: 34, adam: 38, natan: 48, raphael: 28 };
    const x = 640;
    const baseY = 610;
    const height = heights[character.id];
    const build = builds[character.id];
    const g = this.add.graphics();
    g.fillStyle(Phaser.Display.Color.HexStringToColor(character.color).color);
    g.fillRect(x - build / 2, baseY - height + 48, build, height - 48);
    g.fillStyle(0xe0ad78);
    g.fillCircle(x, baseY - height + 28, character.id === 'raphael' ? 18 : 22);
    g.fillStyle(0x4a3028);
    g.fillRect(x - 22, baseY - height + 2, 44, 12);
    if (character.id === 'ari' || character.id === 'ben') {
      g.lineStyle(3, 0x202530);
      g.strokeCircle(x - 8, baseY - height + 30, 7);
      g.strokeCircle(x + 8, baseY - height + 30, 7);
    }
    g.fillStyle(0x59433d);
    g.fillRect(x - build / 2 + 2, baseY - 10, 14, 10);
    g.fillRect(x + build / 2 - 16, baseY - 10, 14, 10);
    g.lineStyle(3, 0x202530);
    g.strokeRect(x - build / 2 - 2, baseY - height + 2, build + 4, height);
  }
}
