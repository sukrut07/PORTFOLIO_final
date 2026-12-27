import { setupSling } from "./game-sling.js?v=4";


const game = document.querySelector('.ttt');
const board = game.querySelector('.ttt-board');
const status = game.querySelector('output');
const scores = game.querySelectorAll('.ttt-score b');
const round = game.querySelector('.game-round');
const result = game.querySelector('.game-result');
const scorecard = game.querySelector('.get-card');
const next = game.querySelector('.continue-game');
let ticket;
function loadTicket() {
  return ticket ??= import('./game-ticket.js?v=3').then(({setupTicket}) => setupTicket(result))
    .catch(error => { ticket = null; throw error; });
}
let finished;
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const marks = Array(9).fill('');
const cells = [];
let timer, locked = false;

function updateCells() {
  cells.forEach((cell,i) => {
    cell.setAttribute('aria-label', 'Row '+(1+Math.floor(i/3))+', column '+(1+i%3)+', '+(marks[i] || 'empty'));
    cell.setAttribute('aria-disabled', String(locked || !!marks[i]));
  });
}

function move(i, mark) {
  marks[i] = mark;
  cells[i].dataset.mark = mark;
  const shape = mark === 'X' ? '<path d="M4 4L20 20M20 4L4 20"/>' : '<circle cx="12" cy="12" r="9"/>';
  cells[i].innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true">'+shape+'</svg>';
  const win = lines.find(line => line.every(n => marks[n] === mark));
  locked = !!win || !marks.includes('') || mark === 'X';
  updateCells();
  if (win) {
    win.forEach(n => cells[n].classList.add('won'));
    const score = scores[mark === 'X' ? 0 : 2];
    score.textContent = Number(score.textContent) + 1;
    status.textContent = mark === 'X' ? 'You win!' : 'Bot wins';
  } else if (!marks.includes('')) {
    scores[1].textContent = Number(scores[1].textContent) + 1;
    status.textContent = 'Draw';
  } else if (mark === 'X') {
    status.textContent = 'Bot’s turn';
    timer = setTimeout(() => move(botChoice(), 'O'), 400);
  } else {
    status.textContent = 'Your turn';
  }
  if (win || !marks.includes('')) {
    const totals = Array.from(scores, score => Number(score.textContent));
    finished = {
      marks:marks.slice(), win:win || [], result:status.textContent, scores:totals,
      round:totals.reduce((sum,n) => sum+n,0)
    };
    scorecard.hidden = false;
  }
}

function botChoice() {
  // Take a win first, then block the player, then prefer the center.
  for (const mark of ['O','X']) {
    for (const line of lines) {
      const empty = line.find(i => !marks[i]);
      if (empty !== undefined && line.filter(i => marks[i] === mark).length === 2) return empty;
    }
  }
  if (!marks[4]) return 4;
  const open = cells.map((_,i) => i).filter(i => !marks[i]);
  return open[Math.floor(Math.random()*open.length)];
}

function newRound() {
  clearTimeout(timer);
  finished = null;
  scorecard.hidden = true;
  result.hidden = true;
  round.hidden = false;
  game.querySelector('#game-title').textContent = 'Tic-tac-toe';
  locked = false;
  marks.fill('');
  cells.forEach(cell => {
    cell.replaceChildren();
    cell.classList.remove('won');
    delete cell.dataset.mark;
  });
  status.textContent = 'Your turn';
  updateCells();
}

marks.forEach((_,i) => {
  const cell = document.createElement('button');
  cell.type = 'button';
  cell.onclick = () => { if (!locked && !marks[i]) move(i,'X'); };
  board.append(cell);
  cells.push(cell);
});
function restart(reset = false) {
  if (reset) scores.forEach(score => score.textContent = '0');
  newRound();
  cells[0].focus({preventScroll:true});
}

async function review(reset = false) {
  if (!finished) return restart(reset);
  const snapshot = finished;
  let showTicket;
  try { showTicket = await loadTicket(); }
  catch { status.textContent = 'Scorecard unavailable. Try again.'; return; }
  if (!game.open || finished !== snapshot || !result.hidden) return;
  round.hidden = true;
  result.hidden = false;
  game.querySelector('#game-title').textContent = 'Scorecard';
  next.textContent = reset ? 'Reset scores' : 'Next round';
  next.onclick = () => restart(reset);
  showTicket(finished);
}

scorecard.onclick = game.querySelector('.restart').onclick = () => review();
game.querySelector('.reset').onclick = () => review(true);
game.querySelector('.game-close').onclick = () => game.close();
game.addEventListener('click', event => {
  if (event.target !== game) return;
  const rect = game.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) game.close();
});
game.onclose = () => {
  if (!result.hidden) {
    result.hidden = true;
    round.hidden = false;
    game.querySelector('#game-title').textContent = 'Tic-tac-toe';
  }
  document.querySelector('.sling-pad').focus({preventScroll:true});
};
setupSling(document.querySelector('.sling-button'), () => {
  game.showModal();
  loadTicket().catch(console.warn);
});
updateCells();
