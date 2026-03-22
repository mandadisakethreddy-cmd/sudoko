const board = Array(9).fill().map(() => Array(9).fill(0));
let originalBoard = [];
let selectedCell = null;

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('new-game').addEventListener('click', newGame);
    document.getElementById('solve').addEventListener('click', solve);
    document.getElementById('check').addEventListener('click', checkSolution);
    document.getElementById('clear-cell').addEventListener('click', () => fillNumber(0));
    setupNumberPad();
    newGame();
});

function renderBoard() {
    const boardElement = document.getElementById('sudoku-board');
    boardElement.innerHTML = '';
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            if (col % 3 === 2 && col !== 8) cell.classList.add('thick-right');
            if (row % 3 === 2 && row !== 8) cell.classList.add('thick-bottom');
            if (col % 3 === 0 && col !== 0) cell.classList.add('thick-left');
            if (row % 3 === 0 && row !== 0) cell.classList.add('thick-top');
            if (originalBoard[row] && originalBoard[row][col] !== 0) {
                cell.classList.add('pre-filled');
            }
            if (selectedCell && selectedCell.row === row && selectedCell.col === col) {
                cell.classList.add('selected');
            }
            cell.textContent = board[row][col] === 0 ? '' : board[row][col];
            cell.addEventListener('click', () => selectCell(row, col));
            boardElement.appendChild(cell);
        }
    }
    updateSelectedInfo();
}

function selectCell(row, col) {
    if (originalBoard[row][col] !== 0) return; // Can't select pre-filled cells
    selectedCell = { row, col };
    renderBoard();
}

function fillNumber(n) {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    if (originalBoard[row][col] !== 0) return;
    if (n === 0) {
        board[row][col] = 0;
    } else if (n >= 1 && n <= 9) {
        board[row][col] = n;
    }
    renderBoard();
}

function updateSelectedInfo() {
    const info = document.getElementById('selected-info');
    if (!selectedCell) {
        info.textContent = 'Select a white cell to enter a number.';
        return;
    }
    info.textContent = `Selected: row ${selectedCell.row + 1}, col ${selectedCell.col + 1}.`;
}

function setupNumberPad() {
    const pad = document.getElementById('number-pad');
    pad.innerHTML = '';
    for (let i = 1; i <= 9; i++) {
        const button = document.createElement('button');
        button.textContent = i;
        button.addEventListener('click', () => fillNumber(i));
        pad.appendChild(button);
    }
}


function newGame() {
    // Generate a new puzzle
    generatePuzzle();
    renderBoard();
}

function generatePuzzle() {
    // Reset board
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            board[i][j] = 0;
        }
    }
    // Fill the board with a valid solution
    solveBoard(board);
    // Remove some numbers to create puzzle
    const cellsToRemove = 40; // Adjust difficulty
    for (let i = 0; i < cellsToRemove; i++) {
        let row, col;
        do {
            row = Math.floor(Math.random() * 9);
            col = Math.floor(Math.random() * 9);
        } while (board[row][col] === 0);
        board[row][col] = 0;
    }
    originalBoard = board.map(row => [...row]);
}

function solve() {
    const solvedBoard = board.map(row => [...row]);
    if (solveBoard(solvedBoard)) {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                board[i][j] = solvedBoard[i][j];
            }
        }
        renderBoard();
        alert('Puzzle solved!');
    } else {
        alert('No solution found.');
    }
}

function checkSolution() {
    if (isValidSudoku(board)) {
        alert('Congratulations! The solution is correct.');
    } else {
        alert('The solution is incorrect. Try again.');
    }
}

function solveBoard(board) {
    for (let row = 0; row < 9; row++) {
        for (let col = 0; col < 9; col++) {
            if (board[row][col] === 0) {
                for (let num = 1; num <= 9; num++) {
                    if (isSafe(board, row, col, num)) {
                        board[row][col] = num;
                        if (solveBoard(board)) {
                            return true;
                        }
                        board[row][col] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}

function isSafe(board, row, col, num) {
    // Check row
    for (let x = 0; x < 9; x++) {
        if (board[row][x] === num) return false;
    }
    // Check column
    for (let x = 0; x < 9; x++) {
        if (board[x][col] === num) return false;
    }
    // Check 3x3 box
    const startRow = row - row % 3;
    const startCol = col - col % 3;
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            if (board[i + startRow][j + startCol] === num) return false;
        }
    }
    return true;
}

function isValidSudoku(board) {
    // Check rows, columns, and boxes
    const rows = Array(9).fill().map(() => new Set());
    const cols = Array(9).fill().map(() => new Set());
    const boxes = Array(9).fill().map(() => new Set());

    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const num = board[i][j];
            if (num === 0) continue;
            const boxIndex = Math.floor(i / 3) * 3 + Math.floor(j / 3);
            if (rows[i].has(num) || cols[j].has(num) || boxes[boxIndex].has(num)) {
                return false;
            }
            rows[i].add(num);
            cols[j].add(num);
            boxes[boxIndex].add(num);
        }
    }
    return true;
}