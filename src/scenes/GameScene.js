import Phaser from 'phaser';
import { getCharacter } from '../config/characters.js';
import levels from '../config/levels.js';
import { playSoundEffect, setupSceneAudio } from '../audio/audioManager.js';
import { mobileControls } from '../mobileControls.js';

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
    setupSceneAudio(this, 'level', this.levelKey);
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
    const playerRoster = data.players?.length
      ? data.players
      : [{ id: 0, characterId: data.characterId }];
    this.players = playerRoster.map((entry, index) => {
      const character = getCharacter(entry.characterId);
      return {
        id: index,
        character,
        gamepadIndex: entry.gamepadIndex,
        floorY: 610,
        playerHeight: { ari: 128, ben: 128, adam: 116, natan: 108, raphael: 82 }[character.id],
        jumpOffset: 0,
        jumpVelocity: 0,
        isJumping: false,
        attacking: false,
        attackCooldown: false,
        invulnerableUntil: 0,
        hurtUntil: 0,
        health: 100,
        lives: entry.lives ?? data.playerLives ?? 3,
        respawning: false,
        eliminated: false,
        facing: 'right',
        moveDirection: 0,
        inputState: { jump: false, attack: false }
      };
    });
    this.character = this.players[0].character;

    this.physics.world.setBounds(0, 0, this.worldWidth, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, this.worldWidth, WORLD_HEIGHT);

    this.createEnvironment();
    this.createPlayer();
    this.createMaidEnemies();
    this.createHud();
    this.createInput();

    this.cameras.main.stopFollow();
    this.cameras.main.setScroll(0, 0);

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

  }

  createPlayer() {
    if (!this.textures.exists('player-hitbox')) {
      const texture = this.make.graphics({ x: 0, y: 0, add: false });
      texture.generateTexture('player-hitbox', 48, 110);
    }

    this.players.forEach((player, index) => {
      const x = 340 + index * 48;
      player.body = this.physics.add.sprite(x, player.floorY - player.playerHeight / 2, 'player-hitbox');
      player.body.setVisible(false);
      player.body.setAlpha(0);
      player.body.setCollideWorldBounds(true);
      player.body.body.setSize(42, Math.max(70, player.playerHeight));
      player.body.body.setOffset(3, 0);

      const assetId = player.character.id === 'raphael' ? 'raffi' : player.character.id;
      player.sprite = this.add.sprite(x, player.floorY, `brother-${assetId}`, 0)
        .setOrigin(0.5, 1)
        .setScale(0.65)
        .setDepth(12 + index / 100);
    });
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
    this.players.forEach((player, index) => {
      const x = 18 + index * 230;
      const name = this.add.text(x, 14, `P${index + 1} ${player.character.name}`, {
        fontFamily: 'Arial Black',
        fontSize: '19px',
        color: '#ffffff'
      });
      const healthLabel = this.add.text(x, 43, 'HEALTH', {
        fontFamily: 'Arial',
        fontSize: '12px',
        color: '#88c0d0'
      });
      const healthBackground = this.add.rectangle(x, 63, 184, 12, 0x596174).setOrigin(0, 0.5);
      const healthBar = this.add.rectangle(x, 63, 184, 12, Phaser.Display.Color.HexStringToColor(player.character.color).color).setOrigin(0, 0.5);
      const livesText = this.add.text(x, 76, `LIVES ${player.lives}`, {
        fontFamily: 'Arial',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffdc52'
      });
      player.hud = { healthLabel, healthBackground, healthBar, livesText };
      hud.add([name, healthLabel, healthBackground, healthBar, livesText]);
    });
    hud.addAt(backing, 0);
    this.controlText = this.add.text(970, 14, 'P1 ARROWS/WASD\nSPACE JUMP  J/X ATTACK\nGAMEPAD: A JUMP  X/Y ATTACK', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#ffffff'
    });
    this.restartText = this.add.text(970, 58, 'R RESTART', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#88c0d0'
    }).setInteractive({ useHandCursor: true });
    this.restartText.on('pointerdown', () => this.restartGame());
    this.titleText = this.add.text(1080, 58, 'ESC TITLE', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#88c0d0'
    }).setInteractive({ useHandCursor: true });
    this.titleText.on('pointerdown', () => this.scene.start('Title'));
    this.roomText = this.add.text(1160, 58, this.levelType === 'rooms'
      ? `ROOM 1 OF ${this.level.rooms}`
      : (this.levelType === 'arena' ? 'ARCADE ARENA' : 'SCROLLING SCREEN'), {
      fontFamily: 'Arial',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffdc52'
    });
    this.roomClearText = this.add.text(970, 78, '', {
      fontFamily: 'Arial',
      fontSize: '12px',
      color: '#88c0d0'
    });
    hud.add([this.controlText, this.restartText, this.titleText, this.roomText, this.roomClearText]);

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

    this.restartHandler = () => this.restartGame();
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
    if (this.levelComplete) return;
    const dt = Math.min(delta / 1000, 0.032);
    this.players.forEach((player) => this.updatePlayer(player, time, dt));
    const activePlayers = this.players.filter((player) => !player.eliminated && !player.respawning);
    this.updateCameraForPlayers(activePlayers);
    this.players.forEach((player) => this.constrainPlayerToViewport(player));

    this.updateMaids(time);
    this.players.forEach((player) => this.checkPlayerAttack(player));

    if (this.levelType === 'rooms') {
      const rightDoorX = VIEW_WIDTH - 45;
      const roomCleared = this.maids
        .filter((maid) => maid.room === this.roomIndex)
        .every((maid) => maid.defeated);
      this.roomClearText.setText(roomCleared ? 'ROOM CLEAR — RIGHT DOOR OPEN' : 'DEFEAT MAIDS TO OPEN DOOR');
      const atDoor = this.players.some((player) =>
        !player.eliminated && player.moveDirection > 0 && player.body.x >= rightDoorX
      );
      if (atDoor && roomCleared && this.roomIndex < this.level.rooms - 1) {
        this.roomIndex += 1;
        this.players.forEach((player, index) => {
          const spawnX = 90 + index * 48;
          player.body.setX(spawnX);
          player.sprite.setX(spawnX);
        });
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

  }

  updatePlayer(player, time, dt) {
    if (player.eliminated || player.respawning) return;
    const input = this.getPlayerInput(player);
    const { left, right, up, down, jump, attack } = input;
    player.moveDirection = left === right ? 0 : (left ? -1 : 1);
    if (left) player.facing = 'left';
    if (right) player.facing = 'right';

    if (!player.isJumping) player.jumpOffset = 0;
    if (!player.isJumping) {
      if (up) player.floorY -= 150 * dt;
      if (down) player.floorY += 150 * dt;
      player.floorY = Phaser.Math.Clamp(player.floorY, FLOOR_MIN_Y, FLOOR_MAX_Y);
    }
    if (jump && !player.inputState.jump && !player.isJumping) {
      player.isJumping = true;
      player.jumpVelocity = 620;
    }
    if (player.isJumping) {
      player.jumpVelocity -= 1500 * dt;
      player.jumpOffset += player.jumpVelocity * dt;
      if (player.jumpOffset <= 0) {
        player.jumpOffset = 0;
        player.jumpVelocity = 0;
        player.isJumping = false;
      }
    }
    player.inputState.jump = jump;
    let nextX = player.body.x;
    if (left) nextX -= PLAYER_MOVE_SPEED * dt;
    if (right) nextX += PLAYER_MOVE_SPEED * dt;
    const bounds = this.getVisiblePlayerBounds();
    player.body.setX(Phaser.Math.Clamp(nextX, bounds.left, bounds.right));
    player.body.setY(player.floorY - player.playerHeight / 2 - player.jumpOffset);
    player.sprite.setPosition(player.body.x, player.floorY - player.jumpOffset);
    const pose = time < player.hurtUntil
      ? 3
      : (player.attacking ? 2 : (player.isJumping ? 1 : (left || right ? 1 : 0)));
    player.sprite.setFrame(pose + (player.facing === 'left' ? 4 : 0));

    if (attack && !player.inputState.attack) this.performAttack(player);
    player.inputState.attack = attack;
  }

  getVisiblePlayerBounds() {
    const scrollX = this.cameras.main.scrollX;
    return {
      left: Math.max(30, scrollX + 30),
      right: Math.min(this.worldWidth - 30, scrollX + VIEW_WIDTH - 30)
    };
  }

  constrainPlayerToViewport(player) {
    if (player.eliminated || player.respawning) return;
    const bounds = this.getVisiblePlayerBounds();
    player.body.setX(Phaser.Math.Clamp(player.body.x, bounds.left, bounds.right));
    player.sprite.setX(player.body.x);
  }

  updateCameraForPlayers(players) {
    if (this.levelType === 'rooms' || players.length === 0) return;
    const deadzone = 220;
    const scrollX = this.cameras.main.scrollX;
    const screenPositions = players.map((player) => player.body.x - scrollX);
    let targetScrollX = scrollX;
    if (screenPositions.every((x) => x > VIEW_WIDTH - deadzone)) {
      targetScrollX = Math.min(...players.map((player) => player.body.x)) - (VIEW_WIDTH - deadzone);
    } else if (screenPositions.every((x) => x < deadzone)) {
      targetScrollX = Math.max(...players.map((player) => player.body.x)) - deadzone;
    }
    this.cameras.main.setScroll(
      Phaser.Math.Clamp(targetScrollX, 0, this.worldWidth - VIEW_WIDTH),
      0
    );
  }

  getPlayerInput(player) {
    if (player.gamepadIndex === undefined) {
      return {
        left: this.cursors.left.isDown || this.keys.left.isDown || mobileControls.left,
        right: this.cursors.right.isDown || this.keys.right.isDown || mobileControls.right,
        up: this.cursors.up.isDown || this.keys.up.isDown || mobileControls.up,
        down: this.cursors.down.isDown || this.keys.down.isDown || mobileControls.down,
        jump: this.keys.jump.isDown || mobileControls.jump,
        attack: this.keys.attackJ.isDown || this.keys.attackX.isDown || mobileControls.attack
      };
    }
    const pad = this.input.gamepad?.getPad(player.gamepadIndex);
    if (!pad?.connected) return { left: false, right: false, up: false, down: false, jump: false, attack: false };
    const x = pad.axes[0]?.getValue() ?? 0;
    const y = pad.axes[1]?.getValue() ?? 0;
    return {
      left: pad.left || x < -0.35,
      right: pad.right || x > 0.35,
      up: pad.up || y < -0.45,
      down: pad.down || y > 0.45,
      jump: Boolean(pad.buttons[0]?.pressed),
      attack: Boolean(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed)
    };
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
      const target = this.getNearestActivePlayer(this.boss);
      if (!target) return;
      this.boss.targetPlayer = target;
      const dx = target.body.x - this.boss.x;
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
          playSoundEffect(this, 'enemyAttack');
          this.time.delayedCall(300, () => {
            const victim = this.boss.targetPlayer;
            if (this.boss.visible && !this.boss.defeated && victim &&
              this.characterCanBeHitBy(this.boss, 72, victim)) {
              this.damagePlayer(victim, 'boss');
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

    const target = this.getNearestActivePlayer(enemy);
    if (!target) return;
    enemy.targetPlayer = target;
    const dx = target.body.x - enemy.x;
    const dy = target.floorY - enemy.y;
    const distance = Math.abs(dx);
    const targetY = Phaser.Math.Clamp(
      target.floorY + enemy.laneOffsetY,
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

    if (this.characterCanBeHitBy(enemy, 48, target)) {
      enemy.setVelocityX(0);
      if (enemy.state !== 'attacking' && enemy.state !== 'hurt' && time > enemy.attackCooldown) {
        enemy.attackCooldown = time + 1800;
        enemy.state = 'attacking';
        enemy.setFrame(enemy.direction < 0 ? 6 : 2);
        playSoundEffect(this, 'enemyAttack');
        this.time.delayedCall(260, () => {
          const victim = enemy.targetPlayer;
          if (!enemy.defeated && enemy.active && victim && this.characterCanBeHitBy(enemy, 48, victim)) {
            this.damagePlayer(victim, 'enemy');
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
      const flankX = target.body.x + enemy.flankOffsetX;
      const flankDelta = flankX - enemy.x;
      const playerEscaping = target.moveDirection !== 0 &&
        Math.sign(dx) === target.moveDirection;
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

  getNearestActivePlayer(attacker) {
    return this.players
      .filter((player) => !player.eliminated && !player.respawning)
      .reduce((nearest, player) => {
        if (!nearest) return player;
        const distance = Math.hypot(player.body.x - attacker.x, player.floorY - attacker.y);
        const nearestDistance = Math.hypot(nearest.body.x - attacker.x, nearest.floorY - attacker.y);
        return distance < nearestDistance ? player : nearest;
      }, null);
  }

  characterCanBeHitBy(attacker, reach, player) {
    if (!player || player.isJumping) return false;
    const playerFeetY = player.floorY - player.jumpOffset;
    const yDistance = Math.abs(attacker.y - playerFeetY);
    const facingRight = (attacker.direction ?? (player.body.x >= attacker.x ? 1 : -1)) >= 0;
    const origin = facingRight ? attacker.x + 8 : attacker.x - 8;
    const attackBox = facingRight
      ? { left: origin, right: origin + reach }
      : { left: origin - reach, right: origin };
    const playerLeft = player.body.x - 26;
    const playerRight = player.body.x + 26;
    return yDistance < 95 &&
      attackBox.right >= playerLeft &&
      attackBox.left <= playerRight;
  }

  checkPlayerAttack(player) {
    if (!player.attacking || player.eliminated || player.respawning) return;
    if (this.boss && this.boss.visible && !this.boss.defeated) {
      this.boss.hitPlayersThisAttack ??= new Set();
      if (this.playerFistTouchesEnemySprite(this.boss, player) && !this.boss.hitPlayersThisAttack.has(player.id)) {
        this.boss.hitPlayersThisAttack.add(player.id);
        playSoundEffect(this, this.boss.health <= ENEMY_HIT_DAMAGE ? 'playerDefeat' : 'playerHit');
        this.damageBoss();
        this.time.delayedCall(360, () => this.boss.hitPlayersThisAttack.delete(player.id));
      }
    }
    [...this.maids, ...this.bossBattleEnemies].forEach((maid) => {
      maid.hitPlayersThisAttack ??= new Set();
      if (maid.defeated || maid.hitPlayersThisAttack.has(player.id) || !maid.visible) return;
      if (this.levelType === 'rooms' && maid.room !== this.roomIndex) return;
      if (this.levelType !== 'rooms' && maid.wave !== this.enemyWave) return;
      if (this.playerFistTouchesEnemySprite(maid, player)) {
        maid.hitPlayersThisAttack.add(player.id);
        playSoundEffect(this, maid.health <= ENEMY_HIT_DAMAGE ? 'playerDefeat' : 'playerHit');
        maid.health -= ENEMY_HIT_DAMAGE;
        maid.state = 'hurt';
        maid.hurtUntil = this.time.now + 220;
        maid.setVelocityX(player.facing === 'right' ? 95 : -95);
        maid.healthBar.width = 48 * (maid.health / maid.maxHealth);
        if (maid.health <= 0) this.defeatMaid(maid);
        this.time.delayedCall(360, () => maid.hitPlayersThisAttack.delete(player.id));
      }
    });
  }

  playerFistTouchesEnemySprite(enemy, player) {
    const direction = player.facing === 'right' ? 1 : -1;
    const fistX = player.body.x + direction * (PLAYER_ATTACK_REACH - PLAYER_FIST_RADIUS);
    const fistY = player.floorY - player.jumpOffset - player.sprite.displayHeight * PLAYER_FIST_HEIGHT_RATIO;
    const enemyHalfWidth = enemy.displayWidth * ENEMY_SPRITE_WIDTH_RATIO;
    const enemyTop = enemy.y - enemy.displayHeight * ENEMY_SPRITE_HEIGHT_RATIO;
    const enemyLeft = enemy.x - enemyHalfWidth;
    const enemyRight = enemy.x + enemyHalfWidth;

    return fistX + PLAYER_FIST_RADIUS >= enemyLeft &&
      fistX - PLAYER_FIST_RADIUS <= enemyRight &&
      fistY + PLAYER_FIST_RADIUS >= enemyTop &&
      fistY - PLAYER_FIST_RADIUS <= enemy.y;
  }

  damagePlayer(player, attacker = 'enemy') {
    if (!player || this.time.now < player.invulnerableUntil) return;
    playSoundEffect(this, attacker === 'boss' ? 'bossHit' : 'enemyHit');
    player.invulnerableUntil = this.time.now + 900;
    player.hurtUntil = this.time.now + 350;
    player.health = Math.max(0, player.health - 10);
    player.hud.healthBar.width = 184 * (player.health / 100);
    if (player.health <= 0) this.loseLife(player);
  }

  loseLife(player) {
    if (player.respawning || player.eliminated) return;
    player.lives -= 1;
    player.hud.livesText.setText(`LIVES ${player.lives}`);
    if (player.lives <= 0) {
      player.eliminated = true;
      player.hud.livesText.setText('OUT');
      player.body.setVisible(false);
      player.body.body.enable = false;
      player.sprite.setVisible(false);
      if (this.players.every((entry) => entry.eliminated)) this.restartGame();
      return;
    }

    player.respawning = true;
    player.body.setVisible(false);
    player.sprite.setVisible(false);
    player.body.body.enable = false;

    let seconds = 3;
    const respawnText = this.add.text(640, 360, String(seconds), {
      fontFamily: 'Arial Black',
      fontSize: '72px',
      color: '#ffdc52',
      stroke: '#2a1738',
      strokeThickness: 12
    }).setOrigin(0.5).setScrollFactor(0).setDepth(100);

    const respawnEvent = this.time.addEvent({
      delay: 1000,
      repeat: 2,
      callback: () => {
        seconds -= 1;
        if (seconds > 0) {
          respawnText.setText(String(seconds));
        } else {
          respawnEvent.remove();
          respawnText.destroy();
          player.respawning = false;
          player.health = 100;
          player.hud.healthBar.width = 184;
          player.body.body.enable = true;
          const bounds = this.getVisiblePlayerBounds();
          const respawnX = Phaser.Math.Clamp(
            this.cameras.main.scrollX + VIEW_WIDTH / 2,
            bounds.left,
            bounds.right
          );
          player.body.setPosition(respawnX, player.floorY - player.playerHeight / 2);
          player.body.setVisible(true);
          player.body.setAlpha(0);
          player.sprite.setPosition(respawnX, player.floorY);
          player.sprite.setVisible(true);
          player.invulnerableUntil = this.time.now + 1000;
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
      players: this.getPlayerRoster(),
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

  getPlayerRoster() {
    return this.players.map((player) => ({
      id: player.id,
      characterId: player.character.id,
      gamepadIndex: player.gamepadIndex,
      lives: player.eliminated ? 3 : player.lives
    }));
  }

  restartGame() {
    this.scene.restart({
      players: this.getPlayerRoster().map((player) => ({ ...player, lives: 3 })),
      characterId: this.character.id,
      levelKey: this.levelKey,
      levelId: this.level.id,
      playerLives: 3
    });
  }

  performAttack(player) {
    if (player.attackCooldown || player.eliminated || player.respawning) return;
    playSoundEffect(this, 'playerAttack');
    player.attackCooldown = true;
    player.attacking = true;
    this.time.delayedCall(180, () => { player.attacking = false; });
    this.time.delayedCall(300, () => { player.attackCooldown = false; });
  }
}
