const characters = [
  {
    id: 'ari',
    name: 'ARI',
    color: '#ef3340',
    age: 13,
    personality: 'Confident, calm, and naturally in charge.',
    fightingStyle: 'Balanced and technically precise.',
    attributes: { power: 7, speed: 7, defense: 6, health: 7, technique: 9 }
  },
  {
    id: 'ben',
    name: 'BEN',
    color: '#2979ff',
    age: 13,
    personality: 'Laid-back, reckless, and unpredictable.',
    fightingStyle: 'Wild aggression and high damage.',
    attributes: { power: 9, speed: 6, defense: 5, health: 7, technique: 6 }
  },
  {
    id: 'adam',
    name: 'ADAM',
    color: '#ffd600',
    age: 11,
    personality: 'Rebellious, energetic, and eager to stand out.',
    fightingStyle: 'Fast, agile, and versatile.',
    attributes: { power: 7, speed: 9, defense: 6, health: 6, technique: 7 }
  },
  {
    id: 'natan',
    name: 'NATAN',
    color: '#20c933',
    age: 9,
    personality: 'Serious, straight-laced, and all business.',
    fightingStyle: 'Slow, powerful, and highly durable.',
    attributes: { power: 9, speed: 4, defense: 9, health: 10, technique: 5 }
  },
  {
    id: 'raphael',
    name: 'RAPHAEL',
    color: '#ff7a00',
    age: 5,
    personality: 'Feisty, fearless, and confident beyond his years.',
    fightingStyle: 'Very fast, with powerful kicks.',
    attributes: { power: 8, speed: 10, defense: 3, health: 4, technique: 7 }
  }
];

export default characters;

export function getCharacter(id) {
  return characters.find((character) => character.id === id) ?? characters[0];
}
