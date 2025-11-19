import React, { useState } from 'react';
import { Coins, Play, Users, PlusCircle } from 'lucide-react';

interface Props {
  onJoin: (roomId: string, stake: string) => void;
  onCreate: (stake: string) => void;
  userBalance: string;
}

export const Lobby: React.FC<Props> = ({ onJoin, onCreate, userBalance }) => {
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [stake, setStake] = useState('1.0');
  const [roomId, setRoomId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = () => {
    setIsLoading(true);
    setTimeout(() => {
      if (tab === 'create') onCreate(stake);
      else onJoin(roomId, '1.0'); // Assuming fixed stake for join for simplicity
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col h-full p-6">
      <h1 className="text-2xl font-bold mb-8 text-gray-800">Game Lobby</h1>

      {/* Tabs */}
      <div className="flex bg-gray-100 p-1 rounded-xl mb-8">
        <button
          onClick={() => setTab('create')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
            tab === 'create' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Create Room
        </button>
        <button
          onClick={() => setTab('join')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
            tab === 'join' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Join Room
        </button>
      </div>

      <div className="flex-1">
        {tab === 'create' ? (
          <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
            <div className="bg-white border-2 border-gray-100 p-6 rounded-2xl">
              <label className="block text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wide">
                Entry Stake (cUSD)
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['0.5', '1.0', '5.0'].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setStake(amt)}
                    className={`py-3 rounded-xl font-bold border-2 transition-all ${
                      stake === amt
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-transparent bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {amt}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-xl flex items-start space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                <Users size={18} />
              </div>
              <div>
                <h3 className="font-bold text-blue-900 text-sm">Multiplayer Mode</h3>
                <p className="text-blue-700 text-xs mt-1">
                  You'll be matched with a friend. Winner takes the total pot of {(parseFloat(stake) * 2).toFixed(1)} cUSD.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
            <div>
              <label className="block text-sm font-semibold text-gray-500 mb-2 uppercase tracking-wide">
                Room ID
              </label>
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                placeholder="E.g. X9A2"
                className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl text-xl font-mono font-bold text-center focus:border-green-500 focus:outline-none transition-colors"
              />
            </div>
          </div>
        )}
      </div>

      <button
        onClick={handleAction}
        disabled={isLoading || (tab === 'join' && roomId.length < 3)}
        className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold text-lg shadow-lg disabled:opacity-50 disabled:cursor-not-allowed active:scale-95 transition-all flex items-center justify-center"
      >
        {isLoading ? 'Processing...' : tab === 'create' ? 'Create & Stake' : 'Pay Stake & Join'}
      </button>
    </div>
  );
};