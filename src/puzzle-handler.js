import { $, shuffleArray, delay, playSound, isPaused } from './helpers.js';
import { generateRandomPuzzle, generateQuestionAndAnswer } from './puzzle-factory.js';
import { getPuzzleSvg } from './svg-factory.js';

const progressBar = $('.answer-progress-bar');
const inputElement = $('.answer-input');
let puzzleTime = 7;
let puzzleAmount = 4;

export async function doPuzzle() {
  $('.answer-section').classList.add('hidden');
  $('.number-container').innerHTML = '';
  const squares = [...Array(puzzleAmount).keys()].map(i => {
    const square = document.createElement('div');
    square.id = `square-${i+1}`;
    square.className = 'square';
    $('#number-container').appendChild(square);
    return square;
  });
  const puzzles = [...Array(puzzleAmount)].map(() => generateRandomPuzzle());
  const nums = shuffleArray([...Array(puzzleAmount)].map((v,i)=>i+1));
  await displayNumbers(nums);

  const metronome = puzzleTime === 7 ? playSound('assets/metronome.mp3') : playSound('assets/long-metronome.mp3');
  $('.answer-section').classList.remove('hidden');
  inputElement.value = '';
  inputElement.focus();

  progressBar.style.transition = '';
  progressBar.classList.remove('answer-progress-bar-shrink');
  await delay(0.1);
  progressBar.style.transition = `width ${puzzleTime*1000}ms linear`;
  progressBar.classList.add('answer-progress-bar-shrink');

  squares.forEach((square,i) => {
    square.style.backgroundColor = puzzles[i].colors.background;
    square.innerHTML = getPuzzleSvg(puzzles[i]);
  });
  const [question,answer] = generateQuestionAndAnswer(nums,puzzles);
  $('.answer-question').textContent = question.toUpperCase();

  return new Promise(resolve => {
    let settled = false;
    const finish = value => {
      if (settled) return;
      settled = true;
      inputElement.removeEventListener('keydown', onKey);
      metronome.pause();
      resolve([value,answer]);
    };
    const onKey = event => {
      if (event.key === 'Enter' && !isPaused()) finish(inputElement.value);
    };
    inputElement.addEventListener('keydown',onKey);
    delay(puzzleTime).then(()=>finish(null));
  });
}

async function displayNumbers(numbers) {
  numbers.forEach((n,i)=>$('#square-'+(i+1)).innerHTML=`<div class="big-numbers can-shrink" id="num-${i+1}">${n}</div>`);
  await delay(1.5);
  numbers.forEach(n=>$('#num-'+n).classList.add('number-shrink'));
  await delay(1.5);
}

const timeRange = $('#speed-control');
const puzzleRange = $('#puzzle-control');
timeRange.addEventListener('input',()=>puzzleTime=$('.time-display').textContent=timeRange.value);
puzzleRange.addEventListener('input',()=>puzzleAmount=$('.puzzle-display').textContent=parseInt(puzzleRange.value));