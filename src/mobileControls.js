import { isMusicMuted, toggleMusicMute } from './audio/audioManager.js';

export const mobileControls = {
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  attack: false
};

const keyByControl = {
  up: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
  down: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
  left: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  right: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  start: { key: 'Enter', code: 'Enter', keyCode: 13 }
};

function isMobileDevice() {
  return navigator.maxTouchPoints > 0 || window.matchMedia('(any-pointer: coarse)').matches;
}

function dispatchKeyEvent(type, control) {
  const key = keyByControl[control];
  window.dispatchEvent(new KeyboardEvent(type, {
    ...key,
    which: key.keyCode,
    bubbles: true
  }));
}

function pressEnter() {
  dispatchKeyEvent('keydown', 'start');
  dispatchKeyEvent('keyup', 'start');
}

function releaseControl(control) {
  if (!mobileControls[control]) return;
  mobileControls[control] = false;
  if (keyByControl[control]) dispatchKeyEvent('keyup', control);
}

export function setupMobileControls() {
  const controls = document.querySelector('#mobile-controls');
  const mediaQuery = window.matchMedia('(any-pointer: coarse)');

  const updateVisibility = () => {
    document.body.classList.toggle('mobile-device', isMobileDevice());
  };

  updateVisibility();
  mediaQuery.addEventListener('change', updateVisibility);

  controls.querySelectorAll('button[data-control]').forEach((button) => {
    const control = button.dataset.control;
    if (control === 'start') {
      button.addEventListener('click', pressEnter);
      return;
    }

    if (control === 'mute') {
      button.setAttribute('aria-pressed', String(isMusicMuted()));
      button.addEventListener('click', toggleMusicMute);
      window.addEventListener('musicmutechange', (event) => {
        button.setAttribute('aria-pressed', String(event.detail));
      });
      return;
    }

    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (!mobileControls[control]) {
        mobileControls[control] = true;
        if (keyByControl[control]) dispatchKeyEvent('keydown', control);
      }
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointerup', () => releaseControl(control));
    button.addEventListener('pointercancel', () => releaseControl(control));
    button.addEventListener('lostpointercapture', () => releaseControl(control));
  });

  window.addEventListener('blur', () => {
    Object.keys(mobileControls).forEach(releaseControl);
  });
}
