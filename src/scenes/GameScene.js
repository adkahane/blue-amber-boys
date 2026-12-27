import Phaser from 'phaser';
import { getCharacter } from '../config/characters.js';

const WORLD_WIDTH = 2200;
const WORLD_HEIGHT = 720;
const FLOOR_MIN_Y = 530;
const FLOOR_MAX_Y = 650;
const OBSTACLE_CENTER_Y = 585;
const OBSTACLE_COLLISION_HEIGHT = 45;

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create(data) {
    this.character = getCharacter(data.characterId);
    this.floorY = 610;
    this.playerHeight = { ari: 128, ben: 128, adam: 116, natan: 108, raphael: 82 }[this.character.id];
    this.jumpOffset = 0;
    this.jumpVelocity = 0;
    this.isJumping = false;
    this.attacking = false;
    this.attackCooldown = false;
    this.invulnerableUntil = 0;
    this.playerHealth = 100;

    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.createEnvironment();
    this.createPlayer();
    this.createCollisions();
    this.createTargets();
    this.createHud();
    this.createInput();

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(220, 120);

    const levelTitle = this.add.text(640, 120, 'LEVEL 1 — THE BLUE AMBER HOTEL', {
      fontFamily: 'Arial Black',
      fontSize: '34px',
      color: '#ffffff',
      stroke: '#2a1738',
      strokeThickness: 8
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);
    this.tweens.add({
      targets: levelTitle,
      alpha: 0,
      delay: 1800,
      duration: 700
    });
  }

  createEnvironment() {
    [640, 1920].forEach((x) => {
      this.add.image(x, 360, 'hotel-prototype').setDepth(-5);
    });
    this.add.rectangle(0, 610, WORLD_WIDTH, 110, 0xf8f1df).setOrigin(0);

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
    });

    motel.fillStyle(0x9bc4b2);
    motel.fillRect(1110, 545, 1090, 65);
    motel.fillStyle(0xc5a46f);
    motel.fillRect(1180, 500, 220, 110);
    motel.fillStyle(0x6d4b35);
    motel.fillRect(1200, 520, 180, 90);
    motel.fillStyle(0xf4d38c);
    motel.fillRect(1230, 540, 120, 70);

    this.playerCharacterGraphics = this.add.graphics().setDepth(12);
  }

  createPlayer() {
    if (!this.textures.exists('player-body')) {
      const texture = this.make.graphics({ x: 0, y: 0, add: false });
      texture.fillStyle(0xffffff);
      texture.fillRect(0, 0, 48, 110);
      texture.generateTexture('player-body', 48, 110);
    }

    this.player = this.physics.add.sprite(340, this.floorY - this.playerHeight / 2, 'player-body');
    this.player.setVisible(false);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(42, Math.max(70, this.playerHeight));
    this.player.body.setOffset(3, 0);

    const assetId = this.character.id === 'raphael' ? 'raffi' : this.character.id;
    this.brotherSprite = this.add.sprite(340, this.floorY, `brother-${assetId}`, 0)
      .setOrigin(0.5, 1)
      .setScale(0.75)
      .setDepth(12);
    this.playerCharacterGraphics.setVisible(false);
  }

  createCollisions() {
    if (!this.textures.exists('obstacle')) {
      const texture = this.make.graphics({ x: 0, y: 0, add: false });
      texture.fillStyle(0xffffff);
      texture.fillRect(0, 0, 1, 1);
      texture.generateTexture('obstacle', 1, 1);
    }

    this.obstacleGroup = this.physics.add.staticGroup();
    [820, 1700].forEach((x) => {
      const obstacle = this.obstacleGroup.create(x, 570, 'obstacle');
      obstacle.setDisplaySize(72, 80).refreshBody();
      obstacle.setVisible(false);
      this.add.rectangle(x, 570, 72, 80, 0x805b45).setStrokeStyle(5, 0x202530);
    });
    this.physics.add.collider(this.player, this.obstacleGroup);
  }

  createTargets() {
    this.target = this.add.container(1450, 560);
    const targetBody = this.add.rectangle(0, 0, 70, 120, 0xd8d8d8).setStrokeStyle(5, 0x202530);
    const targetHead = this.add.circle(0, -58, 24, 0xe0ad78).setStrokeStyle(4, 0x202530);
    const targetText = this.add.text(0, -100, 'PRACTICE', {
      fontFamily: 'Arial',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#202530',
      backgroundColor: '#ffffff'
    }).setOrigin(0.5);
    this.target.add([targetBody, targetHead, targetText]);
    this.targetHealth = 100;

    this.hazard = this.add.container(980, 570);
    const hazard = this.add.rectangle(0, 0, 86, 22, 0xffdc52).setStrokeStyle(4, 0x202530);
    const hazardText = this.add.text(0, 0, 'WET FLOOR', {
      fontFamily: 'Arial',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#202530'
    }).setOrigin(0.5);
    this.hazard.add([hazard, hazardText]);
  }

  createHud() {
    const hud = this.add.container(0, 0).setScrollFactor(0).setDepth(50);
    const backing = this.add.rectangle(640, 46, 1280, 92, 0x17223b, 0.96);
    const name = this.add.text(24, 18, this.character.name, {
      fontFamily: 'Arial Black',
      fontSize: '27px',
      color: '#ffffff'
    });
    this.healthLabel = this.add.text(24, 52, 'HEALTH', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#88c0d0'
    });
    this.healthBackground = this.add.rectangle(98, 58, 220, 18, 0x596174).setOrigin(0, 0.5);
    this.healthBar = this.add.rectangle(98, 58, 176, 18, 0xef3340).setOrigin(0, 0.5);
    this.scoreText = this.add.text(370, 22, 'SCORE\n000000', {
      fontFamily: 'Arial',
      fontSize: '15px',
      color: '#88c0d0'
    });
    this.ticketsText = this.add.text(580, 22, 'TICKETS\n50,000', {
      fontFamily: 'Arial',
      fontSize: '15px',
      color: '#88c0d0'
    });
    this.targetHealthText = this.add.text(790, 22, 'PRACTICE TARGET\n100%', {
      fontFamily: 'Arial',
      fontSize: '15px',
      color: '#ffdc52'
    });
    this.controlText = this.add.text(1040, 24, 'ARROWS/WASD MOVE\nSPACE JUMP  J/X ATTACK', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff'
    });
    this.collisionStatus = this.add.text(1040, 66, 'COLLISION: CLEAR', {
      fontFamily: 'Arial',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#88c0d0'
    });
    hud.add([backing, name, this.healthLabel, this.healthBackground, this.healthBar, this.scoreText, this.ticketsText, this.targetHealthText, this.controlText, this.collisionStatus]);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => hud.destroy());
  }

  createInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      attackJ: Phaser.Input.Keyboard.KeyCodes.J,
      attackX: Phaser.Input.Keyboard.KeyCodes.X
    });
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.032);
    const left = this.cursors.left.isDown || this.keys.left.isDown;
    const right = this.cursors.right.isDown || this.keys.right.isDown;
    const up = this.cursors.up.isDown || this.keys.up.isDown;
    const down = this.cursors.down.isDown || this.keys.down.isDown;

    if (!this.isJumping) {
      if (up) this.floorY -= 150 * dt;
      if (down) this.floorY += 150 * dt;
      this.floorY = Phaser.Math.Clamp(this.floorY, FLOOR_MIN_Y, FLOOR_MAX_Y);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.jump) && !this.isJumping) {
      this.isJumping = true;
      this.jumpVelocity = 620;
    }

    if (this.isJumping) {
      this.jumpVelocity -= 1500 * dt;
      this.jumpOffset += this.jumpVelocity * dt;
      if (this.jumpOffset <= 0) {
        this.jumpOffset = 0;
        this.jumpVelocity = 0;
        this.isJumping = false;
      }
    }

    let nextX = this.player.x;
    if (left) nextX -= 210 * dt;
    if (right) nextX += 210 * dt;
    nextX = Phaser.Math.Clamp(nextX, 30, WORLD_WIDTH - 30);

    const depthInsideObstacle = Math.abs(this.floorY - OBSTACLE_CENTER_Y) <= OBSTACLE_COLLISION_HEIGHT;
    const jumpingOverObstacle = this.isJumping;
    const blocked = !jumpingOverObstacle && depthInsideObstacle && [820, 1700].some((obstacleX) =>
      Math.abs(nextX - obstacleX) <= 100
    );
    if (!blocked) {
      this.player.x = nextX;
    }
    const touchingObstacle = !jumpingOverObstacle && depthInsideObstacle && [820, 1700].some((obstacleX) =>
      Math.abs(this.player.x - obstacleX) <= 100
    );
    const nearestObstacle = [820, 1700].reduce((nearest, obstacleX) =>
      Math.min(nearest, Math.abs(this.player.x - obstacleX)), Infinity
    );
    this.collisionStatus.setText(
      `${touchingObstacle ? 'COLLISION: BLOCKED' : 'COLLISION: CLEAR'} | X:${Math.round(this.player.x)} | Y:${Math.round(this.floorY)} | J:${Math.round(this.jumpOffset)}`
    );
    this.collisionStatus.setColor(touchingObstacle ? '#ffdc52' : '#88c0d0');

    this.player.setY(this.floorY - this.playerHeight / 2 - this.jumpOffset);
    this.brotherSprite.setPosition(this.player.x, this.floorY - this.jumpOffset);
    this.brotherSprite.setFrame(this.attacking ? 2 : (left || right ? 1 : 0));

    if (Phaser.Input.Keyboard.JustDown(this.keys.attackJ) || Phaser.Input.Keyboard.JustDown(this.keys.attackX)) {
      this.performAttack();
    }

    if (Math.abs(this.player.x - this.hazard.x) < 55 && Math.abs(this.floorY - this.hazard.y) < 55 && time > this.invulnerableUntil) {
      this.playerHealth = Math.max(0, this.playerHealth - 10);
      this.invulnerableUntil = time + 900;
      this.updateHealth();
    }
  }

  drawPlayer(moving, attacking) {
    const g = this.playerCharacterGraphics;
    g.clear();
    const x = this.player.x;
    const feetY = this.floorY - this.jumpOffset;
    const height = this.playerHeight;
    const build = { ari: 34, ben: 34, adam: 38, natan: 48, raphael: 28 }[this.character.id];
    const bob = moving && !this.isJumping ? Math.sin(this.time.now / 75) * 3 : 0;

    g.fillStyle(Phaser.Display.Color.HexStringToColor(this.character.color).color);
    g.fillRect(x - build / 2, feetY - height + 48 + bob, build, height - 48);
    g.fillStyle(0xe0ad78);
    g.fillCircle(x, feetY - height + 28 + bob, this.character.id === 'raphael' ? 18 : 22);
    g.fillStyle(0x4a3028);
    g.fillRect(x - 22, feetY - height + 2 + bob, 44, 12);

    if (this.character.id === 'ari' || this.character.id === 'ben') {
      g.lineStyle(3, 0x202530);
      g.strokeCircle(x - 8, feetY - height + 30 + bob, 7);
      g.strokeCircle(x + 8, feetY - height + 30 + bob, 7);
    }

    g.fillStyle(0x59433d);
    g.fillRect(x - build / 2 + 2, feetY - 10 + bob, 14, 10);
    g.fillRect(x + build / 2 - 16, feetY - 10 + bob, 14, 10);
    g.lineStyle(3, 0x202530);
    g.strokeRect(x - build / 2 - 2, feetY - height + 2 + bob, build + 4, height);

    if (attacking) {
      g.lineStyle(6, 0xffdc52);
      g.beginPath();
      g.moveTo(x + build / 2, feetY - height * 0.55);
      g.lineTo(x + build / 2 + 65, feetY - height * 0.55);
      g.strokePath();
    }
  }

  performAttack() {
    if (this.attackCooldown) return;
    this.attackCooldown = true;
    this.attacking = true;
    const distance = Math.abs(this.player.x - this.target.x);
    if (distance < 150 && Math.abs(this.floorY - 560) < 90) {
      this.targetHealth = Math.max(0, this.targetHealth - 25);
      this.targetHealthText.setText(`PRACTICE TARGET\n${this.targetHealth}%`);
      this.target.setAlpha(this.targetHealth === 0 ? 0.35 : 1);
    }
    this.time.delayedCall(180, () => { this.attacking = false; });
    this.time.delayedCall(300, () => { this.attackCooldown = false; });
  }

  updateHealth() {
    const width = 176 * (this.playerHealth / 100);
    this.healthBar.width = width;
  }
}
