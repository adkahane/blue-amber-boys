import audio from '../config/audio.js';

let currentMusic = null;
let currentTrack = null;
let musicMuted = false;

export function loadAudioAssets(scene) {
  Object.values(audio.music.tracks).forEach(({ key, url }) => scene.load.audio(key, url));
  Object.values(audio.effects).forEach(({ key, url }) => scene.load.audio(key, url));
}

export function setupSceneAudio(scene, screen, levelKey) {
  const trackName = screen === 'level'
    ? audio.music.levels[levelKey]
    : audio.music.screens[screen];
  const track = audio.music.tracks[trackName];

  if (!track) {
    throw new Error(`No music track configured for ${screen}${levelKey ? ` (${levelKey})` : ''}`);
  }

  if (currentTrack !== track.key) {
    currentMusic?.stop();
    currentMusic?.destroy();
    currentMusic = scene.sound.add(track.key, { loop: true, volume: 0.4 });
    currentMusic.play();
    currentTrack = track.key;
  }
  currentMusic.setMute(musicMuted);

  scene.musicMuteHandler = (event) => {
    if (event?.repeat) return;
    musicMuted = !musicMuted;
    currentMusic?.setMute(musicMuted);
  };
  scene.input.keyboard.on('keydown-M', scene.musicMuteHandler);
  scene.events.once('shutdown', () => {
    scene.input.keyboard.off('keydown-M', scene.musicMuteHandler);
  });
}

export function playSoundEffect(scene, effect) {
  const sound = audio.effects[effect];
  if (!sound) {
    throw new Error(`Unknown sound effect: ${effect}`);
  }
  scene.sound.play(sound.key);
}
