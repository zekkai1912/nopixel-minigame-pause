const $ = name => document.querySelector(name);
let gamePaused = false;
const activeSounds = new Set();
let audioUnlocked = false;

function tryPlay(sound) {
  if (gamePaused) { sound.dataset.pendingPlay = '1'; return; }
  sound.play().then(() => { delete sound.dataset.pendingPlay; }).catch(() => { sound.dataset.pendingPlay = '1'; });
}

// Retry blocked audio on every real user gesture. The first gesture can happen
// before the metronome is created, so a one-shot listener is not sufficient.
function unlockAudio() {
  audioUnlocked = true;
  activeSounds.forEach(sound => {
    if (sound.dataset.pendingPlay === '1') tryPlay(sound);
  });
}
document.addEventListener('pointerdown', unlockAudio, true);
document.addEventListener('keydown', unlockAudio, true);

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const delay = async seconds => {
  let remaining = seconds * 1000;
  let last = performance.now();
  while (remaining > 0) {
    await sleep(25);
    const now = performance.now();
    if (!gamePaused) remaining -= now - last;
    last = now;
  }
};

function pauseGame() {
  if (gamePaused) return;
  activeSounds.forEach(sound => { sound.dataset.wasPlaying = sound.paused ? '0' : '1'; });
  gamePaused = true;
  document.body.classList.add('game-paused');
  document.getAnimations().forEach(animation => { try { animation.pause(); } catch {} });
  activeSounds.forEach(sound => { try { sound.pause(); } catch {} });
  document.dispatchEvent(new Event('gamepause'));
}
function resumeGame() {
  if (!gamePaused) return;
  gamePaused = false;
  document.body.classList.remove('game-paused');
  document.getAnimations().forEach(animation => { try { animation.play(); } catch {} });
  activeSounds.forEach(sound => { try { if (sound.dataset.wasPlaying === '1' || sound.dataset.pendingPlay === '1') tryPlay(sound); delete sound.dataset.wasPlaying; } catch {} });
  document.dispatchEvent(new Event('gameresume'));
}
function isPaused() { return gamePaused; }

document.addEventListener('gamepause', () => {
  activeSounds.forEach(sound => { sound.dataset.wasPlaying = sound.paused ? '0' : '1'; });
});
function randomInt(max) { return Math.floor(Math.random() * Math.floor(max)); }
const sample = arr => arr[randomInt(arr.length)];
const shuffleArray = arr => arr.map(a => ({sort:Math.random(),value:a})).sort((a,b)=>a.sort-b.sort).map(a=>a.value);
function playSound(name, volume) {
  const sound = new Audio('https://raw.githubusercontent.com/Jesper-Hustad/NoPixel-minigame/main/' + name);
  sound.volume = volume || 0.15;
  activeSounds.add(sound);
  sound.addEventListener('ended', () => activeSounds.delete(sound), {once:true});
  // If the page has already received a user gesture, play new sounds normally.
  tryPlay(sound);
  if (gamePaused) sound.pause();
  return sound;
}
export { $, delay, randomInt, sample, shuffleArray, playSound, pauseGame, resumeGame, isPaused };