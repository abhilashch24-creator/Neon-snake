import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Music, Trophy, Gamepad2, Volume2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
}

// --- Constants ---
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 80; // Faster speed

const DUMMY_TRACKS: Track[] = [
  {
    id: 1,
    title: "Neon Dreams",
    artist: "AI Synthwave",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/neon1/200/200"
  },
  {
    id: 2,
    title: "Cyber Pulse",
    artist: "Digital Mind",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/cyber/200/200"
  },
  {
    id: 3,
    title: "Midnight Grid",
    artist: "Retro Future",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/grid/200/200"
  }
];

export default function App() {
  // --- Music Player State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // --- Snake Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);

  // --- Music Controls ---
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.log("Playback failed:", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const skipForward = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  const skipBackward = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + DUMMY_TRACKS.length) % DUMMY_TRACKS.length);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.log("Playback failed:", e));
    }
  }, [currentTrackIndex]);

  // --- Snake Game Logic ---
  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setIsGameOver(false);
    setScore(0);
    setFood(generateFood(INITIAL_SNAKE));
    setGameStarted(true);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || !gameStarted) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Check collisions
      if (
        newHead.x < 0 || newHead.x >= GRID_SIZE ||
        newHead.y < 0 || newHead.y >= GRID_SIZE ||
        prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setIsGameOver(true);
        setGameStarted(false);
        if (score > highScore) setHighScore(score);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, isGameOver, gameStarted, score, highScore, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (direction !== 'DOWN') setDirection('UP'); break;
        case 'ArrowDown': if (direction !== 'UP') setDirection('DOWN'); break;
        case 'ArrowLeft': if (direction !== 'RIGHT') setDirection('LEFT'); break;
        case 'ArrowRight': if (direction !== 'LEFT') setDirection('RIGHT'); break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake]);

  const currentTrack = DUMMY_TRACKS[currentTrackIndex];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-slate-950 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon-cyan/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-neon-magenta/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Header */}
      <motion.header 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10 mb-8 text-center"
      >
        <h1 
          className="text-6xl md:text-8xl font-digital font-bold tracking-tighter neon-text-cyan mb-2 glitch"
          data-text="NEON SNAKE"
        >
          NEON <span className="text-neon-magenta neon-text-magenta">SNAKE</span>
        </h1>
        <p className="text-slate-400 font-digital text-sm uppercase tracking-[0.3em]">Retro Vibes • AI Beats</p>
      </motion.header>

      <div className="relative z-10 w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Sidebar - Music Info (Left) */}
        <motion.div 
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="lg:col-span-3 space-y-6 hidden lg:block"
        >
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-6 text-neon-cyan neon-icon">
              <Music size={20} />
              <h2 className="font-digital font-bold uppercase tracking-tight">Now Playing</h2>
            </div>
            
            <div className="relative group mb-4">
              <div className="absolute -inset-1 bg-gradient-to-r from-neon-cyan to-neon-magenta rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
              <img 
                src={currentTrack.cover} 
                alt={currentTrack.title}
                className="relative w-full aspect-square object-cover rounded-xl border border-slate-700"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-xl font-digital font-bold text-white truncate">{currentTrack.title}</h3>
              <p className="text-slate-400 text-sm font-mono truncate">{currentTrack.artist}</p>
            </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4 text-neon-lime neon-icon">
              <Trophy size={20} />
              <h2 className="font-digital font-bold uppercase tracking-tight">Stats</h2>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-sm font-digital">High Score</span>
                <span className="text-neon-lime font-mono text-lg">{highScore}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-sm font-digital">Current Score</span>
                <span className="text-white font-mono text-lg">{score}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Center - Game Window */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="lg:col-span-6 flex flex-col items-center"
        >
          <div className="relative p-2 bg-slate-900 rounded-2xl border-4 border-slate-800 neon-glow-cyan">
            {/* Game Grid */}
            <div 
              className="grid bg-slate-950 rounded-lg overflow-hidden relative"
              style={{ 
                gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
                width: 'min(85vw, 500px)',
                height: 'min(85vw, 500px)'
              }}
            >
              {/* Snake Trail (Glowing Trail) */}
              {snake.map((segment, i) => (
                <div
                  key={`trail-${i}`}
                  className="absolute rounded-full bg-neon-cyan/20 blur-md"
                  style={{
                    width: `${150 / GRID_SIZE}%`,
                    height: `${150 / GRID_SIZE}%`,
                    left: `${(segment.x * 100) / GRID_SIZE - 1}%`,
                    top: `${(segment.y * 100) / GRID_SIZE - 1}%`,
                    transition: 'all 0.1s linear'
                  }}
                />
              ))}

              {/* Snake Body */}
              {snake.map((segment, i) => (
                <div
                  key={i}
                  className={`absolute rounded-sm transition-all duration-75 ${i === 0 ? 'bg-neon-cyan neon-glow-cyan z-10' : 'bg-neon-cyan/80'}`}
                  style={{
                    width: `${100 / GRID_SIZE}%`,
                    height: `${100 / GRID_SIZE}%`,
                    left: `${(segment.x * 100) / GRID_SIZE}%`,
                    top: `${(segment.y * 100) / GRID_SIZE}%`,
                  }}
                />
              ))}

              {/* Food */}
              <motion.div
                animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ repeat: Infinity, duration: 0.6 }}
                className="absolute bg-neon-magenta rounded-full neon-glow-magenta"
                style={{
                  width: `${100 / GRID_SIZE}%`,
                  height: `${100 / GRID_SIZE}%`,
                  left: `${(food.x * 100) / GRID_SIZE}%`,
                  top: `${(food.y * 100) / GRID_SIZE}%`,
                }}
              />

              {/* Overlay: Start / Game Over */}
              <AnimatePresence>
                {(!gameStarted || isGameOver) && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-md p-8 text-center"
                  >
                    {isGameOver ? (
                      <>
                        <h2 className="text-5xl font-digital font-bold text-neon-magenta mb-2 glitch" data-text="GAME OVER">GAME OVER</h2>
                        <p className="text-slate-300 mb-6 font-mono text-xl">Final Score: {score}</p>
                      </>
                    ) : (
                      <>
                        <Gamepad2 size={64} className="text-neon-cyan mb-4 neon-icon" />
                        <h2 className="text-4xl font-digital font-bold text-white mb-2">READY?</h2>
                        <p className="text-slate-400 mb-8 max-w-xs font-digital text-sm">Use arrow keys to navigate the grid and collect the neon pulses.</p>
                      </>
                    )}
                    <button
                      onClick={resetGame}
                      className="px-10 py-4 bg-neon-cyan text-slate-950 font-digital font-bold text-lg rounded-full hover:scale-105 transition-transform flex items-center gap-2 neon-glow-cyan"
                    >
                      <RefreshCw size={24} className="neon-icon" />
                      {isGameOver ? 'REBOOT' : 'INITIALIZE'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile Stats (Visible only on small screens) */}
          <div className="lg:hidden w-full mt-6 flex justify-between items-center bg-slate-900/50 border border-slate-800 p-4 rounded-xl">
             <div className="flex flex-col">
                <span className="text-xs text-slate-500 uppercase font-digital">Score</span>
                <span className="text-neon-cyan font-mono text-xl">{score}</span>
             </div>
             <div className="flex flex-col items-end">
                <span className="text-xs text-slate-500 uppercase font-digital">High Score</span>
                <span className="text-neon-lime font-mono text-xl">{highScore}</span>
             </div>
          </div>
        </motion.div>

        {/* Sidebar - Controls & Playlist (Right) */}
        <motion.div 
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="lg:col-span-3 space-y-6"
        >
          {/* Music Controls */}
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-6 text-neon-magenta neon-icon">
              <Volume2 size={20} />
              <h2 className="font-digital font-bold uppercase tracking-tight">Audio Control</h2>
            </div>
            
            <div className="flex flex-col items-center gap-6">
              <div className="flex items-center gap-6">
                <button 
                  onClick={skipBackward}
                  className="p-2 text-slate-400 hover:text-white transition-colors neon-icon"
                >
                  <SkipBack size={24} />
                </button>
                <button 
                  onClick={togglePlay}
                  className="w-16 h-16 flex items-center justify-center bg-white text-slate-950 rounded-full hover:scale-110 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                >
                  {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-1" />}
                </button>
                <button 
                  onClick={skipForward}
                  className="p-2 text-slate-400 hover:text-white transition-colors neon-icon"
                >
                  <SkipForward size={24} />
                </button>
              </div>
              
              <div className="w-full space-y-2">
                <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ width: isPlaying ? '100%' : '30%' }}
                    transition={{ duration: 30, ease: "linear" }}
                    className="h-full bg-neon-magenta neon-glow-magenta"
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>0:45</span>
                  <span>3:20</span>
                </div>
              </div>
            </div>
          </div>

          {/* Playlist */}
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl backdrop-blur-xl">
            <h2 className="text-xs font-digital font-bold text-slate-500 uppercase tracking-widest mb-4">Playlist</h2>
            <div className="space-y-2">
              {DUMMY_TRACKS.map((track, idx) => (
                <button
                  key={track.id}
                  onClick={() => {
                    setCurrentTrackIndex(idx);
                    setIsPlaying(true);
                  }}
                  className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors text-left ${currentTrackIndex === idx ? 'bg-neon-cyan/10 text-neon-cyan' : 'hover:bg-slate-800 text-slate-400'}`}
                >
                  <div className="w-10 h-10 rounded overflow-hidden flex-shrink-0">
                    <img src={track.cover} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-digital font-bold truncate">{track.title}</p>
                    <p className="text-[10px] font-mono opacity-60 truncate">{track.artist}</p>
                  </div>
                  {currentTrackIndex === idx && isPlaying && (
                    <div className="flex gap-0.5 items-end h-3">
                      <motion.div animate={{ height: [4, 12, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-0.5 bg-neon-cyan" />
                      <motion.div animate={{ height: [8, 4, 8] }} transition={{ repeat: Infinity, duration: 0.6 }} className="w-0.5 bg-neon-cyan" />
                      <motion.div animate={{ height: [12, 8, 12] }} transition={{ repeat: Infinity, duration: 0.4 }} className="w-0.5 bg-neon-cyan" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Hidden Audio Element */}
      <audio 
        ref={audioRef} 
        src={currentTrack.url} 
        onEnded={skipForward}
      />

      {/* Footer / Controls Hint */}
      <motion.footer 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mt-12 text-slate-500 text-xs font-digital flex items-center gap-8"
      >
        <span className="flex items-center gap-2"><span className="px-1.5 py-0.5 border border-slate-700 rounded text-slate-400">↑↓←→</span> MOVE</span>
        <span className="flex items-center gap-2"><span className="px-1.5 py-0.5 border border-slate-700 rounded text-slate-400">SPACE</span> PAUSE MUSIC</span>
      </motion.footer>
    </div>
  );
}
