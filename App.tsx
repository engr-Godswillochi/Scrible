import React, { useState, useEffect } from 'react';
import { WalletConnect } from './components/WalletConnect';
import { Lobby } from './components/Lobby';
import { GameBoard } from './components/GameBoard';
import { Toaster, toast } from './components/Toaster';
import { GameState, UserState, RoomConfig } from './types';
import { connectWallet } from './services/web3';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('WALLET_CONNECT');
  const [user, setUser] = useState<UserState>({
    address: '',
    balance: '0.00',
    isConnected: false,
  });
  const [roomConfig, setRoomConfig] = useState<RoomConfig | null>(null);
  const [winner, setWinner] = useState<{ address: string; prize: string } | null>(null);

  // Handle Wallet Connection
  const handleConnect = async () => {
    try {
      // Simulate delay for effect
      await new Promise(r => setTimeout(r, 800));
      
      const wallet = await connectWallet();
      setUser({
        address: wallet.address,
        balance: wallet.balance,
        isConnected: true,
      });
      setGameState('LOBBY');
      toast.success('Wallet connected successfully!');
    } catch (e) {
      console.error("Failed to connect", e);
      toast.error('Failed to connect wallet. Please try again.');
    }
  };

  // Handle Room Creation/Joining
  const handleEnterRoom = (roomId: string, stake: string, isCreator: boolean) => {
    setRoomConfig({ id: roomId, stake, host: isCreator ? user.address : '' });
    
    toast.info(isCreator ? `Room ${roomId} created! Waiting for players...` : `Joined room ${roomId}!`);
    
    // In a real app, we would await transaction confirmation here
    setGameState('GAME');
  };

  // Handle Game Over
  const handleGameEnd = (winnerAddr: string) => {
    const prize = roomConfig ? (parseFloat(roomConfig.stake) * 2).toFixed(2) : '0.00';
    setWinner({ address: winnerAddr, prize });
    setGameState('GAME_OVER');
    
    if (winnerAddr === user.address) {
      toast.success(`You won! ${prize} cUSD is being transferred to your wallet.`);
    } else {
      toast.info('Game over! Better luck next time.');
    }
  };

  const resetGame = () => {
    setGameState('LOBBY');
    setWinner(null);
    setRoomConfig(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-50 text-gray-900 font-sans">
      <Toaster />
      <div className="w-full max-w-md bg-white min-h-screen sm:min-h-[800px] sm:h-auto sm:shadow-2xl sm:rounded-3xl overflow-hidden relative flex flex-col">
        
        {/* Header */}
        {user.isConnected && (
          <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-5 z-20 shadow-sm sticky top-0">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-green-400 to-teal-500 flex items-center justify-center shadow-md ring-2 ring-white">
                <span className="text-white font-bold text-xs tracking-tighter">
                  {user.address.slice(0, 2)}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-400 font-medium uppercase tracking-wider leading-none mb-0.5">Connected</span>
                <span className="text-sm font-bold text-gray-800 truncate w-24 leading-none">
                  {user.address}
                </span>
              </div>
            </div>
            <div className="flex items-center bg-green-50 px-4 py-1.5 rounded-full border border-green-100 shadow-sm">
              <span className="text-green-700 font-bold text-sm">{user.balance} cUSD</span>
            </div>
          </header>
        )}

        {/* Content */}
        <main className="flex-1 relative w-full flex flex-col">
          {gameState === 'WALLET_CONNECT' && <WalletConnect onConnect={handleConnect} />}
          
          {gameState === 'LOBBY' && (
            <Lobby 
              userBalance={user.balance} 
              onJoin={(id, stake) => handleEnterRoom(id, stake, false)}
              onCreate={(stake) => handleEnterRoom(Math.random().toString(36).substr(2, 6).toUpperCase(), stake, true)}
            />
          )}
          
          {gameState === 'GAME' && roomConfig && (
            <GameBoard 
              room={roomConfig} 
              currentUser={user.address} 
              onEnd={handleGameEnd} 
            />
          )}

          {gameState === 'GAME_OVER' && winner && (
            <div className="absolute inset-0 z-50 bg-green-600 flex flex-col items-center justify-center p-8 text-white text-center animate-in fade-in duration-500">
              <h2 className="text-4xl font-black mb-2 drop-shadow-md">GAME OVER</h2>
              <div className="text-6xl mb-6 animate-bounce">🏆</div>
              <p className="text-xl font-medium opacity-90 mb-1">Winner</p>
              <p className="text-2xl font-bold mb-8 bg-white/20 px-6 py-2 rounded-xl break-all w-full">
                {winner.address === user.address ? 'YOU!' : winner.address.slice(0, 8) + '...'}
              </p>
              
              <div className="bg-white/10 p-6 rounded-2xl mb-8 w-full border border-white/20 backdrop-blur-sm">
                <p className="text-sm uppercase tracking-widest font-semibold mb-2 opacity-80">Total Payout</p>
                <p className="text-4xl font-black text-yellow-300 drop-shadow-sm">{winner.prize} cUSD</p>
              </div>

              <button 
                onClick={resetGame}
                className="w-full bg-white text-green-700 py-4 rounded-xl font-bold text-lg shadow-xl active:scale-95 transition-transform"
              >
                Back to Lobby
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
