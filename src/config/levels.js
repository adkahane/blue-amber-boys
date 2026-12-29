const levels = {
  blueAmberHotel: {
    id: 'blue-amber-hotel',
    key: 'blueAmberHotel',
    name: 'THE BLUE AMBER HOTEL',
    rooms: 5,
    type: 'rooms',
    enemyCharacters: ['maid-1', 'maid-2'],
    bossCharacter: 'mrs-emma'
  },
  madisonAvenue: {
    id: 'madison-avenue',
    key: 'madisonAvenue',
    name: 'MADISON AVENUE',
    rooms: 2,
    type: 'scroll',
    segments: 3,
    enemyCharacters: ['street-skater', 'street-cyclist'],
    bossBattleEnemies: { character: 'street-lifeguard', count: 20 }
  },
  boardwalk: {
    id: 'boardwalk',
    key: 'boardwalk',
    name: 'THE BOARDWALK',
    rooms: 2,
    type: 'scroll',
    segments: 3,
    enemyCharacters: ['boardwalk-surfer', 'boardwalk-beachgoer'],
    bossCharacter: 'boardwalk-lifeguard'
  },
  arcade: {
    id: 'arcade',
    key: 'arcade',
    name: 'THE ARCADE',
    rooms: 1,
    type: 'arena',
    enemyCharacters: ['arcade-employee', 'arcade-teen'],
    bossCharacter: 'arcade-bouncer'
  }
};

export default levels;
