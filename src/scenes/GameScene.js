import Phaser from 'phaser';
import { getCharacter } from '../config/characters.js';
import levels from '../config/levels.js';

const VIEW_WIDTH = 1280;
const VIEW_HEIGHT = 720;
const WORLD_WIDTH = 1280;
const WORLD_HEIGHT = 720;
const FLOOR_MIN_Y = 530;
const FLOOR_MAX_Y = 650;
const SEGMENT_WIDTH = 1344;
const ENEMIES_PER_WAVE = 5;
const ENEMY_WAVE_COUNT = 5;
const WAVE_DELAY_MS = 3000;
const ENEMY_HIT_DAMAGE = 20;
const PLAYER_ATTACK_REACH = 82;
const PLAYER_MOVE_SPEED = 210;
const ENEMY_CHASE_SPEED = 175;
const ENEMY_ESCAPE_SPEED = 195;
const PLAYER_FIST_RADIUS = 12;
const PLAYER_FIST_HEIGHT_RATIO = 0.72;
const ENEMY_SPRITE_WIDTH_RATIO = 0.34;
const ENEMY_SPRITE_HEIGHT_RATIO = 0.96;

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create(data) {
    this.levelKey = data.levelKey || 'blueAmberHotel';
    this.level = levels[this.levelKey];
    this.levelType = this.level.type;
    this.worldWidth = this.levelType === 'rooms'
      ? VIEW_WIDTH
      : this.levelType === 'scroll'
        ? SEGMENT_WIDTH * 6
        : SEGMENT_WIDTH * 2;
    this.roomIndex = 0;
    this.enemyWave = 0;
    this.wavePhase = 'active';
    this.waveTransitionAt = 0;
    this.levelComplete = false;
    this.waveActive = true;
    this.character = getCharacter(data.characterId);
    this.floorY = 610;
    this.playerHeight = { ari: 128, ben: 128, adam: 116, natan: 108, raphael: 82 }[this.character.id];
    this.jumpOffset = 0;
    this.jumpVelocity = 0;
    this.isJumping = false;
    this.attacking = false;
    this.attackCooldown = false;
    this.invulnerableUntil = 0;
    this.playerHurtUntil = 0;
    this.playerHealth = 100;
    this.playerLives = data.playerLives ?? 3;
    this.currentLevelLives = this.playerLives;
    this.respawning = false;
    this.facing = 'right';
    this.jumpBaseOffset = 0;

    this.physics.world.setBounds(0, 0, this.worldWidth, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, this.worldWidth, WORLD_HEIGHT);

    this.createEnvironment();
    this.createPlayer();
    this.createMaidEnemies();
    this.createHud();
    this.createInput();

    if (this.levelType === 'rooms') {
      this.cameras.main.stopFollow();
      this.cameras.main.setScroll(0, 0);
    } else {
      this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
      this.cameras.main.setDeadzone(220, 120);
    }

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
    if (this.levelType === 'rooms') {
      this.add.image(640, 360, 'motel-room-double').setDisplaySize(VIEW_WIDTH, VIEW_HEIGHT).setDepth(-5);
    } else if (this.levelType === 'scroll') {
      const texture = this.levelKey === 'boardwalk' ? 'boardwalk' : 'street-walk';
      for (let i = 0; i < 6; i++) {
        this.add.image(i * SEGMENT_WIDTH + SEGMENT_WIDTH / 2, 360, texture)
          .setDisplaySize(SEGMENT_WIDTH, VIEW_HEIGHT).setDepth(-5);
      }
    } else {
      this.add.image(this.worldWidth / 2, 360, 'arcade-inside')
        .setDisplaySize(this.worldWidth, VIEW_HEIGHT).setDepth(-5);
    }

    this.playerCharacterGraphics = this.add.graphics().setDepth(12);
  }

  createPlayer() {
    if (!this.textures.exists('player-hitbox')) {
      const texture = this.make.graphics({ x: 0, y: 0, add: false });
      texture.generateTexture('player-hitbox', 48, 110);
    }

    this.player = this.physics.add.sprite(340, this.floorY - this.playerHeight / 2, 'player-hitbox');
    this.player.setVisible(false);
    this.player.setAlpha(0);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(42, Math.max(70, this.playerHeight));
    this.player.body.setOffset(3, 0);

    const assetId = this.character.id === 'raphael' ? 'raffi' : this.character.id;
    this.brotherSprite = this.add.sprite(340, this.floorY, `brother-${assetId}`, 0)
      .setOrigin(0.5, 1)
      .setScale(0.65)
      .setDepth(12);
    this.playerCharacterGraphics.setVisible(false);
  }

  createMaidEnemies() {
    const spawns = this.levelType === 'rooms'
      ? Array.from({ length: this.level.rooms }, () =>
          this.getRandomSpawnPositions(ENEMIES_PER_WAVE, 110, VIEW_WIDTH - 110)
        ).flat()
      : Array.from({ length: ENEMIES_PER_WAVE * ENEMY_WAVE_COUNT }, () => [0, 610]);
    this.maids = spawns.map(([x, y], index) => {
      const character = this.level.enemyCharacters[index % this.level.enemyCharacters.length];
      const maid = this.createEnemy(character, x, y, index);
      maid.room = this.levelType === 'rooms' ? Math.floor(index / ENEMIES_PER_WAVE) : 0;
      maid.wave = this.levelType === 'rooms' ? 0 : Math.floor(index / ENEMIES_PER_WAVE);
      if (this.levelType !== 'rooms') maid.setVisible(false);
      return maid;
    });
    if (this.levelType !== 'rooms') this.spawnEnemyWave(0);

    this.bossBattleEnemies = [];
    this.bossBattleStarted = false;
    this.bossBattleCompleted = false;
    if (this.level.bossBattleEnemies) {
      const bossX = this.worldWidth - 180;
      this.bossBattleEnemies = Array.from({ length: this.level.bossBattleEnemies.count }, (_, index) => {
        const enemy = this.createEnemy(this.level.bossBattleEnemies.character, bossX, 610, index);
        enemy.room = 0;
        enemy.wave = ENEMY_WAVE_COUNT - 1;
        enemy.setVisible(false);
        return enemy;
      });
      this.boss = null;
      this.bossHealthBar = null;
    } else {
      const bossX = this.levelType === 'rooms' ? 1100 : this.worldWidth - 180;
      this.boss = this.physics.add.sprite(bossX, 590, `enemy-${this.level.bossCharacter}`, 0);
      this.boss.setDepth(12).setOrigin(0.5, 1).setScale(0.75);
      this.boss.setCollideWorldBounds(true);
      this.boss.health = 900;
      this.boss.maxHealth = 900;
      this.boss.hitCount = 0;
      this.boss.defeated = false;
      this.boss.setVisible(false);
      this.bossHealthBar = this.add.rectangle(bossX, 485, 80, 7, 0x55d44a).setDepth(20).setVisible(false);
    }
  }

  getRandomSpawnPositions(count, left, right) {
    const sectionWidth = (right - left) / count;
    return Array.from({ length: count }, (_, index) => [
      Phaser.Math.Between(
        Math.ceil(left + sectionWidth * index),
        Math.floor(left + sectionWidth * (index + 1))
      ),
      Phaser.Math.Between(FLOOR_MIN_Y + 10, FLOOR_MAX_Y - 10)
    ]);
  }

  spawnEnemyWave(wave) {
    this.spawnEnemiesInCurrentView(this.maids.filter((enemy) => enemy.wave === wave));
  }

  spawnEnemiesInCurrentView(enemies) {
    const cameraLeft = this.cameras.main.scrollX;
    const positions = this.getRandomSpawnPositions(
      enemies.length,
      Math.max(100, cameraLeft + 100),
      Math.min(this.worldWidth - 100, cameraLeft + VIEW_WIDTH - 100)
    );
    enemies.forEach((enemy, index) => {
      const [x, y] = positions[index];
      enemy.setPosition(x, y);
      enemy.body.reset(x, y);
      enemy.healthBar.setPosition(x, y - 105);
      enemy.healthBarBackground.setPosition(x, y - 105);
      enemy.setVisible(true);
    });
  }

  createEnemy(character, x, y, index) {
    const enemy = this.physics.add.sprite(x, y, `enemy-${character}`, 0);
    enemy.setDepth(11).setOrigin(0.5, 1).setScale(0.58);
    enemy.setCollideWorldBounds(true);
    enemy.body.setSize(34, 92);
    enemy.maxHealth = Phaser.Math.Between(3, 9) * ENEMY_HIT_DAMAGE;
    enemy.health = enemy.maxHealth;
    enemy.state = 'idle';
    enemy.attackCooldown = 0;
    enemy.hurtUntil = 0;
    enemy.defeated = false;
    enemy.spawnX = x;
    enemy.room = 0;
    enemy.wave = 0;
    enemy.direction = index % 2 === 0 ? -1 : 1;
    enemy.flankOffsetX = [-72, -36, 0, 36, 72][index % ENEMIES_PER_WAVE];
    enemy.laneOffsetY = [-48, -24, 0, 24, 48][index % ENEMIES_PER_WAVE];
    enemy.healthBar = this.add.rectangle(x, y - 105, 48, 5, 0x55d44a).setDepth(20);
    enemy.healthBarBackground = this.add.rectangle(x, y - 105, 48, 5, 0x333333).setDepth(19);
    enemy.healthBar.setVisible(false);
    enemy.healthBarBackground.setVisible(false);
    return enemy;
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
    this.livesText = this.add.text(24, 78, `LIVES ${this.playerLives}`, {
      fontFamily: 'Arial',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffdc52'
    });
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
    this.controlText = this.add.text(1040, 24, 'ARROWS/WASD MOVE\nSPACE JUMP  J/X ATTACK', {
      fontFamily: 'Arial',
      fontSize: '14px',
      color: '#ffffff'
    });
    this.restartText = this.add.text(1040, 58, 'R RESTART', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#88c0d0'
    }).setInteractive({ useHandCursor: true });
    this.restartText.on('pointerdown', () => this.scene.restart({ characterId: this.character.id }));
    this.titleText = this.add.text(1160, 58, 'ESC TITLE', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#88c0d0'
    }).setInteractive({ useHandCursor: true });
    this.titleText.on('pointerdown', () => this.scene.start('Title'));
    this.roomText = this.add.text(1040, 78, this.levelType === 'rooms'
      ? `ROOM 1 OF ${this.level.rooms}`
      : (this.levelType === 'arena' ? 'ARCADE ARENA' : 'SCROLLING SCREEN'), {
      fontFamily: 'Arial',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffdc52'
    });
    this.roomClearText = this.add.text(1040, 98, '', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#88c0d0'
    });
    hud.add([backing, name, this.healthLabel, this.healthBackground, this.healthBar, this.livesText, this.scoreText, this.ticketsText, this.controlText, this.restartText, this.titleText, this.roomText, this.roomClearText]);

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

    this.restartHandler = () => this.scene.restart({ characterId: this.character.id });
    this.titleHandler = () => this.scene.start('Title');
    this.input.keyboard.on('keydown-R', this.restartHandler);
    this.input.keyboard.on('keydown-ESC', this.titleHandler);
    this.input.keyboard.on('keydown-ESCAPE', this.titleHandler);
    this.input.keyboard.on('keydown-Escape', this.titleHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard.off('keydown-R', this.restartHandler);
      this.input.keyboard.off('keydown-ESC', this.titleHandler);
      this.input.keyboard.off('keydown-ESCAPE', this.titleHandler);
      this.input.keyboard.off('keydown-Escape', this.titleHandler);
    });
  }

  update(time, delta) {
    if (this.respawning || this.levelComplete) return;
    const dt = Math.min(delta / 1000, 0.032);
    const left = this.cursors.left.isDown || this.keys.left.isDown;
    const right = this.cursors.right.isDown || this.keys.right.isDown;
    const up = this.cursors.up.isDown || this.keys.up.isDown;
    const down = this.cursors.down.isDown || this.keys.down.isDown;
    this.playerMoveDirection = left === right ? 0 : (left ? -1 : 1);

    if (left) this.facing = 'left';
    if (right) this.facing = 'right';

    if (!this.isJumping) {
      this.jumpOffset = 0;
    }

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
    if (left) nextX -= PLAYER_MOVE_SPEED * dt;
    if (right) nextX += PLAYER_MOVE_SPEED * dt;
    nextX = Phaser.Math.Clamp(nextX, 30, this.worldWidth - 30);

    this.player.x = nextX;

    this.player.setY(this.floorY - this.playerHeight / 2 - this.jumpOffset);
    this.brotherSprite.setPosition(this.player.x, this.floorY - this.jumpOffset);
    const leftFacing = this.facing === 'left';
    const spriteOffset = leftFacing ? 4 : 0;
    const pose = this.time.now < this.playerHurtUntil
      ? 3
      : (this.attacking ? 2 : (this.isJumping ? 1 : (left || right ? 1 : 0)));
    this.brotherSprite.setFrame(pose + spriteOffset);

    this.updateMaids(time);
    this.checkPlayerAttack();

    if (this.levelType === 'rooms') {
      const rightDoorX = VIEW_WIDTH - 45;
      const roomCleared = this.maids
        .filter((maid) => maid.room === this.roomIndex)
        .every((maid) => maid.defeated);
      this.roomClearText.setText(roomCleared ? 'ROOM CLEAR — RIGHT DOOR OPEN' : 'DEFEAT MAIDS TO OPEN DOOR');
      if (right && roomCleared && this.player.x >= rightDoorX && this.roomIndex < this.level.rooms - 1) {
        this.roomIndex += 1;
        this.player.x = 90;
        this.player.setX(90);
        this.brotherSprite.setX(90);
        this.cameras.main.setScroll(0, 0);
        this.roomText.setText(`ROOM ${this.roomIndex + 1} OF ${this.level.rooms}`);
      }
    } else {
      if (this.bossBattleStarted) {
        this.roomClearText.setText('BOSS BATTLE — STREET LIFEGUARDS');
      } else if (this.wavePhase === 'intermission') {
        const seconds = Math.ceil((this.waveTransitionAt - time) / 1000);
        this.roomClearText.setText(`WAVE ${this.enemyWave + 1} CLEAR — NEXT IN ${seconds}`);
      } else if (this.wavePhase === 'complete') {
        this.roomClearText.setText('BOSS FIGHT');
      } else {
        this.roomClearText.setText(`WAVE ${this.enemyWave + 1} OF ${ENEMY_WAVE_COUNT}`);
      }
      this.roomText.setText(this.levelType === 'arena' ? 'ARCADE ARENA' : 'SCROLLING SCREEN');
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.attackJ) || Phaser.Input.Keyboard.JustDown(this.keys.attackX)) {
      this.performAttack();
    }
  }

  updateMaids(time) {
    if (this.levelType !== 'rooms') {
      const waveDefeated = this.maids
        .filter((maid) => maid.wave === this.enemyWave)
        .every((maid) => maid.defeated);
      if (this.wavePhase === 'active' && waveDefeated) {
        this.wavePhase = 'intermission';
        this.waveTransitionAt = time + WAVE_DELAY_MS;
      }
      if (this.wavePhase === 'intermission' && time >= this.waveTransitionAt) {
        if (this.enemyWave < ENEMY_WAVE_COUNT - 1) {
          this.enemyWave += 1;
          this.spawnEnemyWave(this.enemyWave);
          this.wavePhase = 'active';
        } else {
          this.wavePhase = 'complete';
        }
      }
    }

    this.maids.forEach((maid) => {
      const active = this.levelType === 'rooms'
        ? maid.room === this.roomIndex
        : maid.wave === this.enemyWave && this.wavePhase === 'active';
      this.updateEnemy(maid, time, active);
    });

    const finalWave = this.levelType === 'rooms'
      ? this.roomIndex === this.level.rooms - 1 && this.maids.filter((maid) => maid.room === this.roomIndex).every((maid) => maid.defeated)
      : this.wavePhase === 'complete' && this.enemyWave === ENEMY_WAVE_COUNT - 1;
    if (finalWave && this.level.bossBattleEnemies && !this.bossBattleStarted) {
      this.bossBattleStarted = true;
      this.spawnEnemiesInCurrentView(this.bossBattleEnemies);
    } else if (finalWave && this.boss) {
      this.boss.setVisible(true);
      this.bossHealthBar.setVisible(true);
    }
    if (this.bossBattleStarted) {
      this.bossBattleEnemies.forEach((enemy) => this.updateEnemy(enemy, time, true));
      if (!this.bossBattleCompleted && this.bossBattleEnemies.every((enemy) => enemy.defeated)) {
        this.bossBattleCompleted = true;
        this.completeLevel();
      }
    }
    if (this.boss && this.boss.visible && !this.boss.defeated) {
      const dx = this.player.x - this.boss.x;
      this.boss.direction = dx < 0 ? -1 : 1;
      if (this.boss.state === 'hurt' && time >= this.boss.hurtUntil) {
        this.boss.state = 'idle';
        this.boss.setFrame(this.boss.direction < 0 ? 4 : 0);
      }
      if (this.boss.state === 'hurt' && time < this.boss.hurtUntil) {
        this.boss.setVelocityX(0);
        this.boss.setFrame(this.boss.direction < 0 ? 7 : 3);
      } else if (Math.abs(dx) > 105) {
        this.boss.state = 'idle';
        this.boss.setVelocityX(dx < 0 ? -50 : 50);
        this.boss.setFrame(this.boss.direction < 0 ? 5 : 1);
      } else {
        this.boss.setVelocityX(0);
        if (this.time.now > (this.boss.attackCooldown || 0) && this.boss.state !== 'attacking') {
          this.boss.attackCooldown = this.time.now + 1800;
          this.boss.state = 'attacking';
          this.boss.setFrame(this.boss.direction < 0 ? 6 : 2);
          this.time.delayedCall(300, () => {
            if (this.boss.visible && !this.boss.defeated && this.characterCanBeHitBy(this.boss, 72)) {
              this.damagePlayer(this.boss);
            }
          });
          this.time.delayedCall(900, () => {
            if (this.boss.visible && this.boss.state === 'attacking') {
              this.boss.state = 'idle';
              this.boss.setFrame(this.boss.direction < 0 ? 4 : 0);
            }
          });
        }
      }
      this.bossHealthBar.setPosition(this.boss.x, this.boss.y - 145);
    }
  }

  updateEnemy(enemy, time, active) {
    if (enemy.defeated) return;
    enemy.setVisible(active);
    enemy.healthBar.setVisible(active && enemy.health < enemy.maxHealth);
    enemy.healthBarBackground.setVisible(active && enemy.health < enemy.maxHealth);
    if (!active) return;

    const dx = this.player.x - enemy.x;
    const dy = this.floorY - enemy.y;
    const distance = Math.abs(dx);
    const targetY = Phaser.Math.Clamp(
      this.floorY + enemy.laneOffsetY,
      FLOOR_MIN_Y,
      FLOOR_MAX_Y
    );
    const laneDelta = targetY - enemy.y;
    enemy.direction = dx < 0 ? -1 : 1;
    enemy.setVelocityY(Math.abs(laneDelta) > 6 ? Math.sign(laneDelta) * 55 : 0);

    if (enemy.state === 'hurt' && time < enemy.hurtUntil) {
      enemy.setVelocityY(0);
      enemy.setTint(0xff7777);
      enemy.setFrame(enemy.direction < 0 ? 7 : 3);
      return;
    }
    if (enemy.state === 'hurt') enemy.state = 'idle';
    enemy.clearTint();

    if (this.characterCanBeHitBy(enemy, 48)) {
      enemy.setVelocityX(0);
      if (enemy.state !== 'attacking' && enemy.state !== 'hurt' && time > enemy.attackCooldown) {
        enemy.attackCooldown = time + 1800;
        enemy.state = 'attacking';
        enemy.setFrame(enemy.direction < 0 ? 6 : 2);
        this.time.delayedCall(260, () => {
          if (!enemy.defeated && enemy.active && this.characterCanBeHitBy(enemy, 48)) {
            this.damagePlayer(enemy);
          }
        });
        this.time.delayedCall(900, () => {
          if (!enemy.defeated && enemy.active && enemy.state === 'attacking') {
            enemy.state = 'idle';
            enemy.setFrame(enemy.direction < 0 ? 4 : 0);
          }
        });
      } else if (enemy.state !== 'attacking') {
        enemy.setFrame(enemy.direction < 0 ? 4 : 0);
      }
    } else if (distance < 520 && Math.abs(dy) < 230) {
      enemy.state = 'move';
      const flankX = this.player.x + enemy.flankOffsetX;
      const flankDelta = flankX - enemy.x;
      const playerEscaping = this.playerMoveDirection !== 0 &&
        Math.sign(dx) === this.playerMoveDirection;
      const chaseSpeed = playerEscaping ? ENEMY_ESCAPE_SPEED : ENEMY_CHASE_SPEED;
      enemy.setVelocityX(Math.abs(flankDelta) > 15 ? Math.sign(flankDelta) * chaseSpeed : 0);
      enemy.setFrame(enemy.direction < 0 ? 5 : 1);
    } else {
      enemy.state = 'idle';
      enemy.setVelocityX(0);
      enemy.setFrame(enemy.direction < 0 ? 4 : 0);
      if (distance > 20) enemy.direction = dx < 0 ? -1 : 1;
    }

    enemy.healthBar.setPosition(enemy.x, enemy.y - 105);
    enemy.healthBarBackground.setPosition(enemy.x, enemy.y - 105);
  }

  characterCanBeHitBy(attacker, reach) {
    const playerFeetY = this.floorY - this.jumpOffset;
    const yDistance = Math.abs(attacker.y - playerFeetY);
    const facingRight = (attacker.direction ?? (this.player.x >= attacker.x ? 1 : -1)) >= 0;
    const origin = facingRight ? attacker.x + 8 : attacker.x - 8;
    const attackBox = facingRight
      ? { left: origin, right: origin + reach }
      : { left: origin - reach, right: origin };
    const playerLeft = this.player.x - 26;
    const playerRight = this.player.x + 26;
    return yDistance < 95 &&
      attackBox.right >= playerLeft &&
      attackBox.left <= playerRight;
  }

  checkPlayerAttack() {
    if (!this.attacking) return;
    if (this.boss && this.boss.visible && !this.boss.defeated) {
      if (this.playerFistTouchesEnemySprite(this.boss) && !this.boss.hitThisAttack) {
        this.boss.hitThisAttack = true;
        this.damageBoss();
        this.time.delayedCall(360, () => { this.boss.hitThisAttack = false; });
      }
    }
    [...this.maids, ...this.bossBattleEnemies].forEach((maid) => {
      if (maid.defeated || maid.hitThisAttack || !maid.visible) return;
      if (this.levelType === 'rooms' && maid.room !== this.roomIndex) return;
      if (this.levelType !== 'rooms' && maid.wave !== this.enemyWave) return;
      if (this.playerFistTouchesEnemySprite(maid)) {
        maid.hitThisAttack = true;
        maid.health -= ENEMY_HIT_DAMAGE;
        maid.state = 'hurt';
        maid.hurtUntil = this.time.now + 220;
        maid.setVelocityX(this.facing === 'right' ? 95 : -95);
        maid.healthBar.width = 48 * (maid.health / maid.maxHealth);
        if (maid.health <= 0) this.defeatMaid(maid);
        this.time.delayedCall(360, () => { maid.hitThisAttack = false; });
      }
    });
  }

  playerFistTouchesEnemySprite(enemy) {
    const direction = this.facing === 'right' ? 1 : -1;
    const fistX = this.player.x + direction * (PLAYER_ATTACK_REACH - PLAYER_FIST_RADIUS);
    const fistY = this.floorY - this.jumpOffset - this.brotherSprite.displayHeight * PLAYER_FIST_HEIGHT_RATIO;
    const enemyHalfWidth = enemy.displayWidth * ENEMY_SPRITE_WIDTH_RATIO;
    const enemyTop = enemy.y - enemy.displayHeight * ENEMY_SPRITE_HEIGHT_RATIO;
    const enemyLeft = enemy.x - enemyHalfWidth;
    const enemyRight = enemy.x + enemyHalfWidth;

    return fistX + PLAYER_FIST_RADIUS >= enemyLeft &&
      fistX - PLAYER_FIST_RADIUS <= enemyRight &&
      fistY + PLAYER_FIST_RADIUS >= enemyTop &&
      fistY - PLAYER_FIST_RADIUS <= enemy.y;
  }

  damagePlayer(maid) {
    if (this.time.now < this.invulnerableUntil) return;
    this.invulnerableUntil = this.time.now + 900;
    this.playerHurtUntil = this.time.now + 350;
    this.playerHealth = Math.max(0, this.playerHealth - 10);
    this.healthBar.width = 176 * (this.playerHealth / 100);
    if (this.playerHealth <= 0) this.loseLife();
  }

  loseLife() {
    if (this.respawning) return;
    this.playerLives -= 1;
    if (this.livesText) this.livesText.setText(`LIVES ${this.playerLives}`);
    if (this.playerLives <= 0) {
      this.scene.restart({
        characterId: this.character.id,
        levelKey: this.levelKey,
        levelId: this.level.id,
        playerLives: 3
      });
      return;
    }

    this.respawning = true;
    this.player.setVisible(false);
    this.brotherSprite.setVisible(false);
    this.player.body.enable = false;

    let seconds = 3;
    this.respawnText = this.add.text(640, 360, String(seconds), {
      fontFamily: 'Arial Black',
      fontSize: '72px',
      color: '#ffdc52',
      stroke: '#2a1738',
      strokeThickness: 12
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);

    this.respawnEvent = this.time.addEvent({
      delay: 1000,
      repeat: 2,
      callback: () => {
        seconds -= 1;
        if (seconds > 0) {
          this.respawnText.setText(String(seconds));
        } else {
          this.respawnEvent.remove();
          this.respawnText.destroy();
          this.respawning = false;
          this.playerHealth = 100;
          this.healthBar.width = 176;
          this.player.body.enable = true;
          this.player.setPosition(90, this.floorY - this.playerHeight / 2);
          this.player.setVisible(true);
          this.player.setAlpha(0);
          this.brotherSprite.setPosition(90, this.floorY);
          this.brotherSprite.setVisible(true);
          this.invulnerableUntil = this.time.now + 1000;
        }
      }
    });
  }

  damageBoss() {
    if (!this.boss || !this.boss.visible || this.boss.defeated) return;
    this.boss.health -= 20;
    this.boss.hitCount += 1;
    this.bossHealthBar.width = 80 * (this.boss.health / this.boss.maxHealth);
    if (this.boss.hitCount % 3 === 0 && Phaser.Math.Between(1, 3) === 1) {
      this.boss.state = 'hurt';
      this.boss.hurtUntil = this.time.now + 1000;
      this.boss.setVelocityX(0);
      this.boss.setFrame(this.boss.direction < 0 ? 7 : 3);
    }
    if (this.boss.health <= 0) {
      this.boss.defeated = true;
      this.bossHealthBar.setVisible(false);
      this.completeLevel(this.boss);
    }
  }

  completeLevel(boss = null) {
    if (this.levelComplete) return;
    this.levelComplete = true;

    if (boss) {
      boss.state = 'defeated';
      boss.setVelocity(0, 0);
      boss.body.enable = false;
      this.tweens.add({
        targets: boss,
        angle: 90,
        y: boss.y + 20,
        duration: 700,
        ease: 'Quad.Out'
      });
    }

    this.levelCompleteText = this.add.text(640, 330, 'LEVEL COMPLETE!', {
      fontFamily: 'Arial Black',
      fontSize: '58px',
      color: '#ffdc52',
      stroke: '#603700',
      strokeThickness: 10,
      shadow: { offsetX: 0, offsetY: 6, color: '#1a1020', blur: 10, fill: true }
    }).setOrigin(0.5).setScale(0.65).setAlpha(0).setScrollFactor(0).setDepth(100);
    this.tweens.add({
      targets: this.levelCompleteText,
      alpha: 1,
      scale: 1,
      duration: 650,
      ease: 'Back.Out'
    });

    this.time.delayedCall(5000, () => this.advanceToNextLevel());
  }

  advanceToNextLevel() {
    const keys = ['blueAmberHotel', 'madisonAvenue', 'boardwalk', 'arcade'];
    const index = keys.indexOf(this.levelKey);
    if (index === keys.length - 1) {
      this.scene.start('Win');
      return;
    }
    const nextKey = keys[Math.min(index + 1, keys.length - 1)];
    this.scene.start('Cutscene', {
      characterId: this.character.id,
      levelKey: nextKey,
      levelId: levels[nextKey].id,
      nextLevelIndex: Math.min(index + 1, keys.length - 1)
    });
  }

  defeatMaid(maid) {
    maid.defeated = true;
    maid.state = 'defeated';
    maid.setVelocity(0, 0);
    maid.healthBar.setVisible(false);
    maid.healthBarBackground.setVisible(false);
    this.tweens.add({
      targets: maid,
      angle: 90,
      alpha: 0.45,
      duration: 380,
      onComplete: () => {
        maid.disableBody(true, false);
        maid.destroy();
      }
    });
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
    [...this.maids, ...this.bossBattleEnemies].forEach((maid) => { maid.hitThisAttack = false; });
    this.time.delayedCall(180, () => { this.attacking = false; });
    this.time.delayedCall(300, () => { this.attackCooldown = false; });
  }
}
