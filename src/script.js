"use strict";
let tryAgainAvailable = false;
import { $, delay, playSound, pauseGame, resumeGame, isPaused, unlockAudio } from './helpers.js';
import { doPuzzle } from './puzzle-handler.js';
import { trMisc as tr } from './translator.js';

async function start() {
  resumeGame();
  $('#pause-control').classList.remove('paused');
  $('#pause-control').textContent = '⏸ 一時停止';
  $('#pause-control').style.display = 'block';
  $('.try-again').classList.add('hidden');
  $('.spy-icon').src = 'https://raw.githubusercontent.com/Jesper-Hustad/NoPixel-minigame/main/assets/spy-icon.png';
  tryAgainAvailable = false;
  playSound('assets/dialing.mp3',0.1);
  setInformationText(tr('ESTABLISHING CONNECTION'));
  await delay(0.8);
  setInformationText(tr('DOING SOME HACKERMANS STUFF...'));
  await delay(1);
  setInformationText(tr('ACCESS CODE FLAGGED; REQUIRES HUMAN CAPTCHA INPUT..'));
  await delay(0.8);
  $('#text-container').classList.toggle('hidden');
  $('#number-container').classList.toggle('hidden');
  let submitted, answer, result = true;
  for (let i=0;i<4 && result;i++) {
    [submitted,answer] = await doPuzzle();
    result = submitted?.toLowerCase() === answer;
  }
  $('.answer-section').classList.add('hidden');
  $('.number-container').classList.add('hidden');
  $('#text-container').classList.remove('hidden');
  tryAgainAvailable = true;
  $('#pause-control').style.display = 'none';
  setInformationText(result ? tr('the system has been bypassed.') : tr("The system didn't accept your answers"));
  if (!result) $('.spy-icon').src = 'https://raw.githubusercontent.com/Jesper-Hustad/NoPixel-minigame/main/assets/failed.png';
  $('#answer-reveal').textContent = answer;
  $('#submitted-reveal').textContent = result ? tr('Good job, ') :
    (submitted == null ? tr('The time ran out,') : `${tr('You wrote')} "${submitted || ' '}" `);
  $('.try-again').classList.remove('hidden');
}
function setInformationText(text) {
  const capitalized = text.toUpperCase();
  $('#loading-text').innerHTML = `<span class="capital">${capitalized.charAt(0)}</span>${capitalized.substring(1)}`;
}
const overlay = $('#overlay');
$('#help-on').addEventListener('click',()=>overlay.style.display='block');
$('#overlay').addEventListener('click',()=>overlay.style.display='none');
// Browsers block autoplay until the visitor interacts with the page.
let audioUnlocked = false;
function enableAudioOnFirstInteraction() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  unlockAudio();
  window.removeEventListener('pointerdown', enableAudioOnFirstInteraction);
  window.removeEventListener('keydown', enableAudioOnFirstInteraction);
}
window.addEventListener('pointerdown', enableAudioOnFirstInteraction);
window.addEventListener('keydown', enableAudioOnFirstInteraction);
$('#pause-control').addEventListener('click',()=>{
  if (isPaused()) {
    resumeGame();
    $('#pause-control').textContent = '⏸ 一時停止';
    $('#pause-control').classList.remove('paused');
  } else {
    pauseGame();
    $('#pause-control').textContent = '▶ 再開';
    $('#pause-control').classList.add('paused');
  }
});
window.addEventListener('keydown',e=>{
  if (e.code === 'Escape' && $('#overlay').style.display === 'block') overlay.style.display='none';
  if (e.code === 'Space' && tryAgainAvailable && $('#answer-placeholder') !== document.activeElement) {
    e.preventDefault(); $('#try-again-button').click();
  }
});
$('#try-again-button').addEventListener('click',start);
start();