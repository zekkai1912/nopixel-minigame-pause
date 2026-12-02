const $ = name => document.querySelector(name);
let gamePaused = false;
const activeSounds = new Set();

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
}
function resumeGame() {
  if (!gamePaused) return;
  gamePaused = false;
  document.body.classList.remove('game-paused');
  document.getAnimations().forEach(animation => { try { animation.play(); } catch {} });
  activeSounds.forEach(sound => {
    try {
      if (sound.dataset.wasPlaying === '1') sound.play().catch(()=>{});
      delete sound.dataset.wasPlaying;
    } catch {}
  });
}
function isPaused() { return gamePaused; }
function unlockAudio() {
  // Play a fresh test sound directly inside the user's click gesture.
  // This reliably unlocks browser audio even if the startup sound was blocked.
  const testSound = new Audio('https://raw.githubusercontent.com/Jesper-Hustad/NoPixel-minigame/main/assets/dialing.mp3');
  testSound.volume = 0.25;
  testSound.play().catch(error => console.warn('Audio test could not play:', error));
  activeSounds.forEach(sound => {
    try {
      if (sound.paused && !sound.ended) sound.play().catch(error => console.warn('Audio resume failed:', error));
    } catch {}
  });
}

function randomInt(max) { return Math.floor(Math.random() * Math.floor(max)); }
const sample = arr => arr[randomInt(arr.length)];
const shuffleArray = arr => arr.map(a => ({sort:Math.random(),value:a})).sort((a,b)=>a.sort-b.sort).map(a=>a.value);
function playSound(name, volume) {
  const sound = new Audio('https://raw.githubusercontent.com/Jesper-Hustad/NoPixel-minigame/main/' + name);
  sound.volume = volume || 0.15;
  activeSounds.add(sound);
  sound.addEventListener('ended', () => activeSounds.delete(sound), {once:true});
  sound.play().catch(()=>{});
  if (gamePaused) sound.pause();
  return sound;
}
export { $, delay, randomInt, sample, shuffleArray, playSound, pauseGame, resumeGame, isPaused, unlockAudio };