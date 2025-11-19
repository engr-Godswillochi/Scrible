import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Canvas } from './Canvas';
import { RoomConfig, ChatMessage, UserState } from '../types';
import { generateGameWords, getAIHint } from '../services/gemini';
import * as Realtime from '../services/realtime';
import * as Web3 from '../services/web3';
import { Clock, Wand2, Send } from 'lucide-react';

interface Props {
  room: RoomConfig;
  currentUser: string;
  onEnd: (winner: string) => void;
}

export const GameBoard: React.FC<Props> = ({ room, currentUser, onEnd }) => {
  // Game State
  const [phase, setPhase] = useState<'WAITING' | 'CHOOSING' | 'PLAYING'>('WAITING');
  const [word, setWord] = useState('');
  const [wordsToChoose, setWordsToChoose] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isDrawer, setIsDrawer] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [guessInput, setGuessInput] = useState('');
  const [aiHint, setAiHint] = useState('');
  
  const canvasRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleWin = useCallback((winner: string) => {
    Web3.settleGame(room.id, winner);
    onEnd(winner);
  }, [room.id, onEnd]);

  // Initialize Game
  useEffect(() => {
    // If creator, you are drawer first (simplified for hackathon)
    const iAmHost = room.host === currentUser;
    setIsDrawer(iAmHost);
    
    if (iAmHost) {
       // Host starts waiting
    } else {
       // Joiner notifies host
       Realtime.emitJoin(room.id, currentUser);
    }

    const unsubscribe = Realtime.subscribeToGameEvents((event) => {
      if (event.payload.roomId !== room.id) return;

      switch (event.type) {
        case 'JOIN':
          if (iAmHost && phase === 'WAITING') {
             fetchWords();
          }
          addSystemMessage(`${event.payload.player.slice(0,4)} joined!`);
          break;
        case 'START':
          setWord(event.payload.word);
          setPhase('PLAYING');
          setTimeLeft(60);
          break;
        case 'DRAW':
          if (!isDrawer && canvasRef.current) {
             canvasRef.current.drawPoint(event.payload.point);
          }
          break;
        case 'GUESS':
          addMessage(event.payload.player, event.payload.guess);
          if (event.payload.guess.toLowerCase() === word.toLowerCase()) {
             handleWin(event.payload.player);
          }
          break;
        case 'WIN':
          handleWin(event.payload.winner);
          break;
      }
    });

    return () => unsubscribe();
  }, [phase, room.id, currentUser, word, isDrawer, handleWin]);

  // Word Selection (Host only)
  const fetchWords = async () => {
    const words = await generateGameWords();
    setWordsToChoose(words);
    setPhase('CHOOSING');
  };

  const handleWordSelect = (selected: string) => {
    setWord(selected);
    Realtime.emitStart(room.id, selected);
    setPhase('PLAYING');
    setTimeLeft(60);
  };

  // Timer
  useEffect(() => {
    if (phase === 'PLAYING' && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && phase === 'PLAYING') {
       // Time out logic
    }
  }, [phase, timeLeft]);

  // Drawing Handlers
  const handleDraw = (point: any) => {
    if (isDrawer) {
      Realtime.emitDraw(room.id, point);
    }
  };

  // Guessing
  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim()) return;
    
    if (isDrawer) return; // Drawer can't guess

    Realtime.emitGuess(room.id, currentUser, guessInput);
    addMessage(currentUser, guessInput);
    
    if (guessInput.toLowerCase() === word.toLowerCase()) {
       Realtime.emitWin(room.id, currentUser);
       handleWin(currentUser);
    }
    setGuessInput('');
  };

  // AI Hint
  const askAI = async () => {
     if (!canvasRef.current) return;
     const base64 = canvasRef.current.getImage();
     setAiHint("Asking Gemini...");
     const hint = await getAIHint(base64, word);
     setAiHint(hint);
  };

  const addMessage = (sender: string, text: string) => {
    setMessages(prev => [...prev, { 
       id: Date.now().toString(), 
       sender: sender === currentUser ? 'Me' : sender.slice(0,4), 
       text 
    }]);
    setTimeout(() => scrollRef.current?.scrollTo(0, 9999), 100);
  };

  const addSystemMessage = (text: string) => {
     setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'SYSTEM', text, isSystem: true }]);
  };

  // Renders
  if (phase === 'WAITING') {
     return (
        <div className="h-full flex flex-col items-center justify-center p-6 text-center animate-pulse">
           <div className="w-16 h-16 bg-gray-200 rounded-full mb-4 flex items-center justify-center text-2xl">⏳</div>
           <h2 className="text-xl font-bold text-gray-700">Waiting for opponent...</h2>
           <p className="text-gray-500 mt-2">Share Room ID: <span className="font-mono font-bold text-black">{room.id}</span></p>
        </div>
     );
  }

  if (phase === 'CHOOSING') {
    return (
       <div className="h-full flex flex-col p-6 space-y-4">
          <h2 className="text-2xl font-bold text-center mb-4">Choose a Word</h2>
          {wordsToChoose.map(w => (
             <button 
               key={w}
               onClick={() => handleWordSelect(w)}
               className="p-6 bg-white border-2 border-gray-100 rounded-2xl shadow-sm text-xl font-bold hover:border-green-500 transition-all"
             >
               {w}
             </button>
          ))}
       </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
       {/* Top Bar */}
       <div className="h-14 bg-white border-b flex items-center justify-between px-4 shadow-sm z-10">
          <div className={`flex items-center space-x-2 font-mono font-bold ${timeLeft < 10 ? 'text-red-500' : 'text-gray-700'}`}>
             <Clock size={20} />
             <span>{timeLeft}s</span>
          </div>
          <div className="font-bold text-lg text-gray-800 tracking-widest">
             {isDrawer ? word : word.replace(/./g, '_ ')}
          </div>
          {/* Hint Button */}
          {!isDrawer && (
             <button onClick={askAI} className="p-2 bg-purple-100 text-purple-600 rounded-full hover:bg-purple-200">
                <Wand2 size={18} />
             </button>
          )}
       </div>

       {/* Canvas */}
       <div className="flex-1 bg-white relative overflow-hidden touch-none">
          <Canvas ref={canvasRef} isReadOnly={!isDrawer} onDraw={handleDraw} />
          {aiHint && (
             <div className="absolute top-4 left-4 right-4 bg-black/80 text-white p-3 rounded-xl text-sm backdrop-blur-sm animate-in fade-in slide-in-from-top-2">
                <span className="font-bold text-purple-300">AI Hint:</span> {aiHint}
             </div>
          )}
       </div>

       {/* Chat */}
       <div className="h-48 bg-gray-100 flex flex-col border-t border-gray-200">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
             {messages.map(m => (
                <div key={m.id} className={`flex flex-col ${m.sender === 'Me' ? 'items-end' : 'items-start'}`}>
                   <span className="text-[10px] text-gray-400 px-1 mb-0.5">{m.sender}</span>
                   <div className={`px-3 py-2 rounded-2xl max-w-[85%] text-sm font-medium ${
                      m.isSystem ? 'bg-gray-200 text-gray-600 w-full text-center' :
                      m.sender === 'Me' ? 'bg-green-600 text-white rounded-br-none' : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                   }`}>
                      {m.text}
                   </div>
                </div>
             ))}
          </div>
          
          {!isDrawer && (
             <form onSubmit={handleGuessSubmit} className="p-3 bg-white border-t flex gap-2">
                <input 
                  value={guessInput}
                  onChange={e => setGuessInput(e.target.value)}
                  placeholder="Type your guess..."
                  className="flex-1 bg-gray-100 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button type="submit" className="p-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 active:scale-95">
                   <Send size={20} />
                </button>
             </form>
          )}
          {isDrawer && (
             <div className="p-4 bg-gray-800 text-white text-center font-bold">
                You are drawing!
             </div>
          )}
       </div>
    </div>
  );
};