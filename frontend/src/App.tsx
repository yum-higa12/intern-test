import { useEffect, useState, type ReactElement } from 'react';
import { getWinCounts, incrementWinCount } from './api/countResult';

type WinCounts = { X: number; O: number };

const calculateWinner = (squares: (string | null)[]) => {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a]; 
    }
  }
  return null;
};

const Square = ({
  value,
  onClickFunc,
}: {
  value: string | null;
  onClickFunc: () => void;
}): ReactElement => {
  return (
    <button className="square" onClick={onClickFunc}>
      {value ?? ''}
    </button>
  );
};

function Board({
  xIsNext,
  squares,
  onPlay,
  onGameEnd,
  winCounts,
}: {
  xIsNext: boolean;
  squares: (string | null)[];
  onPlay: (nextSquares: (string | null)[]) => void;
  onGameEnd: (winner: 'X' | 'O') => void;
  winCounts: WinCounts;
}) {
  function handleClick(i: number) {
   
    if (calculateWinner(squares) || squares[i]) return;

    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(nextSquares);
  }

  const winner = calculateWinner(squares);

 
  useEffect(() => {
    if (winner === 'X' || winner === 'O') {
      onGameEnd(winner);
    }
  }, [winner, onGameEnd]);

  const status = winner
    ? `Winner: ${winner}`
    : `Next player: ${xIsNext ? 'X' : 'O'}`;

  return (
    <>
      <h1>三目並べ</h1>
      <div className="status">{status}</div>
      <div className="status">Score — X: {winCounts.X} / O: {winCounts.O}</div>

      <div className="board-row">
        <Square value={squares[0]} onClickFunc={() => handleClick(0)} />
        <Square value={squares[1]} onClickFunc={() => handleClick(1)} />
        <Square value={squares[2]} onClickFunc={() => handleClick(2)} />
      </div>
      <div className="board-row">
        <Square value={squares[3]} onClickFunc={() => handleClick(3)} />
        <Square value={squares[4]} onClickFunc={() => handleClick(4)} />
        <Square value={squares[5]} onClickFunc={() => handleClick(5)} />
      </div>
      <div className="board-row">
        <Square value={squares[6]} onClickFunc={() => handleClick(6)} />
        <Square value={squares[7]} onClickFunc={() => handleClick(7)} />
        <Square value={squares[8]} onClickFunc={() => handleClick(8)} />
      </div>
    </>
  );
}

export default function Game() {
  const [winCounts, setWinCounts] = useState<WinCounts>({ X: 0, O: 0 });
  const [history, setHistory] = useState<(string | null)[][]>([
    Array(9).fill(null),
  ]);
  const [currentMove, setCurrentMove] = useState(0);
  const [reportedWinner, setReportedWinner] = useState<'X' | 'O' | null>(null);

  const currentSquares = history[currentMove];
  const xIsNext = currentMove % 2 === 0;


  useEffect(() => {
    (async () => {
      try {
        const data = await getWinCounts();
        setWinCounts(data);
      } catch (e) {
        console.error('Failed to fetch win counts', e);
      }
    })();
  }, []);

  function handlePlay(nextSquares: (string | null)[]) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  
  async function handleGameEnd(winner: 'X' | 'O') {
    if (reportedWinner) return; 
    setReportedWinner(winner);
    try {
      const updated = await incrementWinCount(winner);
      setWinCounts(updated);
    } catch (e) {
      console.error('Failed to increment win count', e);
      setReportedWinner(null);
    }
  }

  function jumpTo(nextMove: number) {
    setCurrentMove(nextMove);
  }

  function resetGame() {
    setHistory([Array(9).fill(null)]);
    setCurrentMove(0);
    setReportedWinner(null);
  }

  const moves = history.map((_squares, move) => {
    const description = move > 0 ? 'Go to move #' + move : 'Go to game start';
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  return (
    <div className="game">
      <div className="game-board">
        <Board
          xIsNext={xIsNext}
          squares={currentSquares}
          onPlay={handlePlay}
          onGameEnd={handleGameEnd}
          winCounts={winCounts}
        />
        <button onClick={resetGame} style={{ marginTop: 12 }}>
          Reset
        </button>
      </div>
      <div className="game-info">
        <ol>{moves}</ol>
      </div>
    </div>
  );
}
