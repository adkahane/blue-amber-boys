const audio = {
  music: {
    tracks: {
      level1: {
        key: 'music-level1',
        url: '/assets/audio/level1music.mp3'
      }
    },
    screens: {
      title: 'level1',
      characterSelect: 'level1',
      levelSelect: 'level1',
      cutscene: 'level1',
      levelLaunch: 'level1',
      win: 'level1'
    },
    levels: {
      blueAmberHotel: 'level1',
      madisonAvenue: 'level1',
      boardwalk: 'level1',
      arcade: 'level1'
    }
  },
  effects: {
    playerAttack: { key: 'sfx-player-attack', url: '/assets/audio/swoosh.mp3' },
    playerHit: { key: 'sfx-player-hit', url: '/assets/audio/reg-punch.mp3' },
    playerDefeat: { key: 'sfx-player-defeat', url: '/assets/audio/big-punch.mp3' },
    enemyAttack: { key: 'sfx-enemy-attack', url: '/assets/audio/enemy-swoosh.mp3' },
    enemyHit: { key: 'sfx-enemy-hit', url: '/assets/audio/enemy-punch.mp3' },
    bossHit: { key: 'sfx-boss-hit', url: '/assets/audio/boss-punch.mp3' }
  }
};

export default audio;
