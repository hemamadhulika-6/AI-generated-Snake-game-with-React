import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Play, Pause, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 10; // Frames per move

type Point = { x: number; y: number };

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(true);
  
  const directionRef = useRef(direction);
  const snakeRef = useRef(snake);
  const foodRef = useRef(food);
  const frameCountRef = useRef(0);
  const requestRef = useRef<number>();

  const generateFood = (currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!currentSnake.some(s => s.x === newFood.x && s.y === newFood.y)) break;
    }
    return newFood;
  };

  const resetGame = () => {
    const initialSnake = [{ x: 10, y: 10 }];
    setSnake(initialSnake);
    snakeRef.current = initialSnake;
    setDirection({ x: 0, y: -1 });
    directionRef.current = { x: 0, y: -1 };
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    const newFood = generateFood(initialSnake);
    setFood(newFood);
    foodRef.current = newFood;
  };

  const update = useCallback(() => {
    if (gameOver || isPaused) return;

    frameCountRef.current++;
    const speed = Math.max(4, INITIAL_SPEED - Math.floor(score / 100));
    
    if (frameCountRef.current % speed !== 0) return;

    const head = snakeRef.current[0];
    const newHead = {
      x: head.x + directionRef.current.x,
      y: head.y + directionRef.current.y,
    };

    // Wall collision
    if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
      setGameOver(true);
      return;
    }

    // Self collision
    if (snakeRef.current.some(s => s.x === newHead.x && s.y === newHead.y)) {
      setGameOver(true);
      return;
    }

    const newSnake = [newHead, ...snakeRef.current];

    // Food collision
    if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
      setScore(s => s + 10);
      const nextFood = generateFood(newSnake);
      setFood(nextFood);
      foodRef.current = nextFood;
    } else {
      newSnake.pop();
    }

    snakeRef.current = newSnake;
    setSnake(newSnake);
  }, [gameOver, isPaused, score]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvas.width, i * cellSize);
      ctx.stroke();
    }

    // Food
    ctx.fillStyle = '#ff4e00';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff4e00';
    ctx.beginPath();
    ctx.roundRect(
      foodRef.current.x * cellSize + 2,
      foodRef.current.y * cellSize + 2,
      cellSize - 4,
      cellSize - 4,
      4
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake
    snakeRef.current.forEach((segment, i) => {
      ctx.fillStyle = i === 0 ? '#ffffff' : 'rgba(255, 255, 255, 0.8)';
      if (i === 0) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ffffff';
      }
      ctx.beginPath();
      ctx.roundRect(
        segment.x * cellSize + 1,
        segment.y * cellSize + 1,
        cellSize - 2,
        cellSize - 2,
        2
      );
      ctx.fill();
      ctx.shadowBlur = 0;
    });
  }, []);

  const loop = useCallback(() => {
    update();
    draw();
    requestRef.current = requestAnimationFrame(loop);
  }, [update, draw]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [loop]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === ' ') {
        setIsPaused(p => !p);
        return;
      }
      
      const cur = directionRef.current;
      if ((key === 'arrowup' || key === 'w') && cur.y === 0) {
        directionRef.current = { x: 0, y: -1 };
        setDirection({ x: 0, y: -1 });
      }
      if ((key === 'arrowdown' || key === 's') && cur.y === 0) {
        directionRef.current = { x: 0, y: 1 };
        setDirection({ x: 0, y: 1 });
      }
      if ((key === 'arrowleft' || key === 'a') && cur.x === 0) {
        directionRef.current = { x: -1, y: 0 };
        setDirection({ x: -1, y: 0 });
      }
      if ((key === 'arrowright' || key === 'd') && cur.x === 0) {
        directionRef.current = { x: 1, y: 0 };
        setDirection({ x: 1, y: 0 });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="flex flex-col items-center hardware-surface p-8 border border-white/5">
      <div className="flex justify-between items-end w-full mb-8">
        <div>
          <h2 className="text-xs font-mono text-white/40 uppercase tracking-[0.2em] mb-1">Logic Module</h2>
          <div className="text-3xl font-light tracking-tighter text-white">Neural Snake</div>
        </div>
        <div className="text-right">
          <div className="status-label mb-1">Score</div>
          <div className="text-2xl font-mono text-white">{score.toString().padStart(4, '0')}</div>
        </div>
      </div>

      <div className="relative group">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="border border-white/10 rounded-sm shadow-2xl"
        />
        
        <AnimatePresence>
          {(gameOver || isPaused) && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-sm z-10"
            >
              <motion.h3 
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="text-serif italic text-3xl text-white/90 mb-8"
              >
                {gameOver ? 'System Failure' : 'Paused'}
              </motion.h3>
              
              <div className="flex space-x-4">
                <button
                  onClick={gameOver ? resetGame : () => setIsPaused(false)}
                  className="flex items-center space-x-2 px-6 py-3 bg-white text-black text-xs font-mono uppercase tracking-widest hover:bg-white/90 transition-colors"
                >
                  {gameOver ? <RotateCcw size={14} /> : <Play size={14} />}
                  <span>{gameOver ? 'Reboot' : 'Resume'}</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-12 w-full">
        <div className="space-y-4">
          <div className="status-label">Navigation</div>
          <div className="flex space-x-2">
            {['W', 'A', 'S', 'D'].map(key => (
              <div key={key} className="w-8 h-8 border border-white/10 flex items-center justify-center text-[10px] text-white/40 font-mono">
                {key}
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="status-label">System</div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 border border-white/10 text-[10px] text-white/40 font-mono uppercase tracking-widest">
              Space: Pause
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
