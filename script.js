const HUMAN = "X";
const COMPUTER = "O";
const WINNING_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const cells = Array.from(document.querySelectorAll("[data-cell]"));
const status = document.querySelector("#status");
const newGameButton = document.querySelector("#new-game");
const scoreElements = {
  [HUMAN]: document.querySelector("#player-score"),
  draw: document.querySelector("#draw-score"),
  [COMPUTER]: document.querySelector("#computer-score"),
};

let board = Array(9).fill("");
let gameOver = false;
let computerThinking = false;
let computerTurnTimeout;
const scores = { [HUMAN]: 0, draw: 0, [COMPUTER]: 0 };

function getWinner(position) {
  for (const [first, second, third] of WINNING_LINES) {
    if (position[first] && position[first] === position[second] && position[first] === position[third]) {
      return position[first];
    }
  }
  return null;
}

function minimax(position, isComputerTurn, depth, alpha, beta) {
  const winner = getWinner(position);
  if (winner === COMPUTER) return 10 - depth;
  if (winner === HUMAN) return depth - 10;

  const availableMoves = position.reduce((moves, cell, index) => {
    if (!cell) moves.push(index);
    return moves;
  }, []);
  if (availableMoves.length === 0) return 0;

  if (isComputerTurn) {
    let bestScore = -Infinity;
    for (const move of availableMoves) {
      position[move] = COMPUTER;
      bestScore = Math.max(bestScore, minimax(position, false, depth + 1, alpha, beta));
      position[move] = "";
      alpha = Math.max(alpha, bestScore);
      if (beta <= alpha) break;
    }
    return bestScore;
  }

  let bestScore = Infinity;
  for (const move of availableMoves) {
    position[move] = HUMAN;
    bestScore = Math.min(bestScore, minimax(position, true, depth + 1, alpha, beta));
    position[move] = "";
    beta = Math.min(beta, bestScore);
    if (beta <= alpha) break;
  }
  return bestScore;
}

function chooseComputerMove(position) {
  let bestScore = -Infinity;
  let bestMoves = [];

  for (let index = 0; index < position.length; index += 1) {
    if (position[index]) continue;
    position[index] = COMPUTER;
    const score = minimax(position, false, 1, -Infinity, Infinity);
    position[index] = "";

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [index];
    } else if (score === bestScore) {
      bestMoves.push(index);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
}

function renderCell(index) {
  const cell = cells[index];
  const mark = board[index];
  const row = Math.floor(index / 3) + 1;
  const column = (index % 3) + 1;
  cell.textContent = mark;
  cell.classList.toggle("cell-x", mark === HUMAN);
  cell.classList.toggle("cell-o", mark === COMPUTER);
  cell.setAttribute("aria-label", `Row ${row}, column ${column}, ${mark || "empty"}`);
  cell.disabled = Boolean(mark) || gameOver || computerThinking;
}

function renderBoard() {
  cells.forEach((_, index) => renderCell(index));
}

function finishRound(winner) {
  gameOver = true;
  scores[winner || "draw"] += 1;
  scoreElements[winner || "draw"].textContent = scores[winner || "draw"];
  status.textContent = winner === HUMAN
    ? "You win! Nicely played."
    : winner === COMPUTER
      ? "The computer wins this round."
      : "It’s a draw!";
  renderBoard();
}

function checkRoundEnd() {
  const winner = getWinner(board);
  if (winner || board.every(Boolean)) {
    finishRound(winner);
    return true;
  }
  return false;
}

function playComputerTurn() {
  computerThinking = true;
  status.textContent = "Computer is thinking…";
  renderBoard();

  computerTurnTimeout = window.setTimeout(() => {
    computerTurnTimeout = undefined;
    const move = chooseComputerMove(board);
    board[move] = COMPUTER;
    computerThinking = false;
    renderCell(move);

    if (!checkRoundEnd()) {
      status.textContent = "Your turn — choose a square.";
      renderBoard();
    }
  }, 350);
}

function handleHumanMove(event) {
  const index = Number(event.currentTarget.dataset.cell);
  if (gameOver || computerThinking || board[index]) return;

  board[index] = HUMAN;
  renderCell(index);
  if (!checkRoundEnd()) playComputerTurn();
}

function startNewGame() {
  if (computerTurnTimeout !== undefined) {
    window.clearTimeout(computerTurnTimeout);
    computerTurnTimeout = undefined;
  }
  board = Array(9).fill("");
  gameOver = false;
  computerThinking = false;
  status.textContent = "Your turn — choose a square.";
  renderBoard();
}

cells.forEach((cell) => cell.addEventListener("click", handleHumanMove));
newGameButton.addEventListener("click", startNewGame);
renderBoard();
