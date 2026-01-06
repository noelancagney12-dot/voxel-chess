
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Chess } from 'chess.js';
import ChessScene from './components/ChessScene';
import { getChessAdvice, getBestMove } from './services/geminiService';
import { audioService } from './services/audioService';
import { 
  Trophy, 
  RotateCcw, 
  BrainCircuit, 
  History, 
  AlertCircle,
  Clock,
  User,
  Cpu,
  Loader2
} from 'lucide-react';

const App: React.FC = () => {
  const [game, setGame] = useState(new Chess());
  const [advice, setAdvice] = useState<string | null>(null);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [vsAi, setVsAi] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  
  const prevMoveCount = useRef(0);

  const handleGameStateChange = useCallback((newGame: Chess) => {
    const history = newGame.history({ verbose: true });
    const lastMove = history[history.length - 1];

    if (newGame.history().length > prevMoveCount.current) {
      if (newGame.isCheckmate() || newGame.isDraw()) {
        audioService.playGameOver(!newGame.isCheckmate() || newGame.turn() === 'b');
      } else if (newGame.isCheck()) {
        audioService.playCheck();
      } else if (lastMove && (lastMove.captured || lastMove.san.includes('x'))) {
        audioService.playCapture();
      } else {
        audioService.playMove();
      }
    }

    prevMoveCount.current = newGame.history().length;
    setGame(newGame);
    setAdvice(null);
    setAiError(null); // Clear AI error on new game state
  }, []);

  useEffect(() => {
    if (vsAi && game.turn() === 'b' && !game.isGameOver()) {
      const triggerAi = async () => {
        setIsAiThinking(true);
        setAiError(null); // Clear previous AI error when thinking
        // Small delay to make it feel human/procedural
        await new Promise(r => setTimeout(r, 1200));
        
        const aiMoveSan = await getBestMove(game.fen(), game.history());
        
        if (aiMoveSan) {
          try {
            const gameCopy = new Chess(game.fen());
            gameCopy.move(aiMoveSan);
            handleGameStateChange(gameCopy);
          } catch (e) {
            console.warn("AI suggested illegal move, falling back to random valid move", aiMoveSan);
            const moves = game.moves();
            if (moves.length > 0) {
              const gameCopy = new Chess(game.fen());
              gameCopy.move(moves[Math.floor(Math.random() * moves.length)]);
              handleGameStateChange(gameCopy);
            } else {
              setAiError("AI cannot find a valid move.");
            }
          }
        } else {
          setAiError("Gemini could not provide a move. Check API quota or try again.");
        }
        setIsAiThinking(false);
      };
      triggerAi();
    }
  }, [game.fen(), vsAi, handleGameStateChange]);

  const resetGame = () => {
    const newGame = new Chess();
    setGame(newGame);
    setAdvice(null);
    prevMoveCount.current = 0;
    audioService.playMove();
    setAiError(null); // Clear AI error on reset
  };

  const askGemini = async () => {
    setIsLoadingAdvice(true);
    const result = await getChessAdvice(game.fen(), game.history());
    setAdvice(result);
    setIsLoadingAdvice(false);
    // If the advice is a quota error, store it in aiError state as well
    if (result.includes("quota exceeded")) {
      setAiError(result);
    } else {
      setAiError(null);
    }
  };

  const turnLabel = game.turn() === 'w' ? 'White' : 'Black';
  const isGameOver = game.isGameOver();

  return (
    <div className="flex flex-col h-screen w-screen text-slate-100 overflow-hidden font-sans">
      <header className="absolute top-0 left-0 w-full p-6 flex justify-between items-start z-10 pointer-events-none">
        <div className="flex flex-col gap-2 pointer-events-auto">
          <div className="bg-slate-900/80 backdrop-blur-md border border-slate-700/50 p-4 rounded-2xl shadow-2xl min-w-[200px]">
            <h1 className="text-xl font-black tracking-tighter bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              VOXEL CHESS 3D
            </h1>
            
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${game.turn() === 'w' ? 'bg-white shadow-[0_0_8px_white]' : 'bg-slate-600'} transition-all duration-300`}></div>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-300">
                  {turnLabel}'s Turn
                </span>
              </div>
              {isAiThinking && (
                <Loader2 size={14} className="animate-spin text-blue-400" />
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase">
                {vsAi ? <Cpu size={12} /> : <User size={12} />}
                {vsAi ? "vs Gemini AI" : "Local PvP"}
              </div>
              <button 
                onClick={() => setVsAi(!vsAi)}
                disabled={isAiThinking}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${vsAi ? 'bg-blue-600' : 'bg-slate-700'} ${isAiThinking ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${vsAi ? 'translate-x-5' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          {game.isCheck() && !game.isCheckmate() && (
             <div className="bg-amber-500/90 text-amber-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg animate-bounce mt-2">
                <AlertCircle size={16} /> CHECK!
             </div>
          )}
          {aiError && (
            <div className="bg-red-500/90 text-red-950 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg mt-2">
               <AlertCircle size={16} /> {aiError}
            </div>
          )}
        </div>

        <div className="flex flex-col items-end gap-3 pointer-events-auto">
          <button 
            onClick={resetGame}
            disabled={isAiThinking}
            className="group flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800 transition-all p-3 rounded-xl border border-slate-700/50 shadow-lg text-slate-300 disabled:opacity-50"
            title="Reset Game"
          >
            <RotateCcw size={20} className={`${!isAiThinking && 'group-hover:rotate-[-45deg]'} transition-transform`} />
          </button>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800 transition-all p-3 rounded-xl border border-slate-700/50 shadow-lg text-slate-300"
          >
            <History size={20} />
          </button>
        </div>
      </header>

      <main className="flex-1 bg-slate-950 relative">
        <ChessScene 
          game={game} 
          onGameStateChange={handleGameStateChange} 
          disabled={isAiThinking || isGameOver} 
        />
        
        {isGameOver && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
            <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center">
              <Trophy size={64} className="mx-auto mb-4 text-yellow-500" />
              <h2 className="text-3xl font-black mb-2">Game Over</h2>
              <p className="text-slate-400 mb-6">
                {game.isCheckmate() ? `Checkmate! ${game.turn() === 'w' ? 'Black' : 'White'} Wins!` : 
                 game.isDraw() ? 'Draw!' : 'Stalemate!'}
              </p>
              <button 
                onClick={resetGame}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-lg"
              >
                New Game
              </button>
            </div>
          </div>
        )}
      </main>

      <aside className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-4xl px-6 flex flex-col gap-4 z-10 pointer-events-none">
        <div className="pointer-events-auto">
          <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-slate-800/50 bg-slate-800/30">
              <div className="flex items-center gap-2 text-blue-400">
                <BrainCircuit size={18} />
                <span className="text-xs font-bold tracking-widest uppercase">Gemini Grandmaster</span>
              </div>
              {!advice && !isLoadingAdvice && (
                <button 
                  onClick={askGemini}
                  className="text-[10px] font-bold bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded-full transition-all uppercase tracking-tighter"
                >
                  Get Hint
                </button>
              )}
            </div>
            
            <div className="p-4 min-h-[60px] flex items-center">
              {isLoadingAdvice ? (
                <div className="flex items-center gap-3 text-slate-500 animate-pulse">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span className="text-sm italic">Grandmaster is analyzing the board...</span>
                </div>
              ) : advice ? (
                <p className="text-sm text-slate-300 leading-relaxed font-medium">
                  "{advice}"
                </p>
              ) : (
                <p className="text-sm text-slate-500 italic">
                  Tap "Get Hint" for strategic analysis from Gemini.
                </p>
              )}
            </div>
          </div>
        </div>

        {showHistory && (
          <div className="pointer-events-auto absolute bottom-full left-6 mb-4 w-64 max-h-64 bg-slate-900/95 backdrop-blur-xl border border-slate-700/50 rounded-2xl shadow-2xl flex flex-col">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">History</span>
              <button onClick={() => setShowHistory(false)} className="text-slate-500 hover:text-white text-lg">&times;</button>
            </div>
            <div className="flex-1 overflow-y-auto p-2 scrollbar-hide grid grid-cols-2 gap-2">
              {game.history().length > 0 ? (
                game.history().map((move, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs p-2 bg-slate-800/50 rounded-lg">
                    <span className="text-slate-500 w-4">{i + 1}.</span>
                    <span className="font-mono text-blue-400">{move}</span>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center p-8 text-slate-600 italic text-xs">No moves yet</div>
              )}
            </div>
          </div>
        )}
      </aside>

      <div className="absolute bottom-6 right-6 pointer-events-none hidden md:flex flex-col gap-2 items-end">
         <div className="flex items-center gap-2 bg-slate-900/50 backdrop-blur px-3 py-1 rounded-full border border-slate-700/30">
            <Clock size={12} className="text-slate-500" />
            <span className="text-[10px] text-slate-400 uppercase tracking-tighter">Orbit: Drag</span>
         </div>
         <div className="flex items-center gap-2 bg-slate-900/50 backdrop-blur px-3 py-1 rounded-full border border-slate-700/30">
            <Clock size={12} className="text-slate-500" />
            <span className="text-[10px] text-slate-400 uppercase tracking-tighter">Zoom: Scroll</span>
         </div>
      </div>
    </div>
  );
};

export default App;
