import React, { useState } from 'react';
import { Wallet } from 'lucide-react';

interface Props {
  onConnect: () => void;
}

export const WalletConnect: React.FC<Props> = ({ onConnect }) => {
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = async () => {
    setIsConnecting(true);
    await onConnect();
    setIsConnecting(false);
  };

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 bg-gradient-to-br from-green-50 to-white">
      <div className="w-24 h-24 bg-green-500 rounded-[2rem] flex items-center justify-center mb-8 shadow-xl shadow-green-200 rotate-3">
        <Wallet className="w-12 h-12 text-white" />
      </div>
      
      <h1 className="text-4xl font-black text-gray-900 text-center mb-3 tracking-tight">
        Scribble Arena
      </h1>
      <p className="text-gray-500 text-center mb-12 max-w-xs text-lg leading-relaxed">
        Compete, Draw, and Win Real Rewards on Celo.
      </p>

      <div className="w-full space-y-4 max-w-sm">
        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="w-full py-4 px-6 bg-black text-white text-lg font-bold rounded-2xl shadow-2xl shadow-gray-200 active:scale-95 transition-all flex items-center justify-center space-x-3"
        >
          {isConnecting ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Connecting...
            </span>
          ) : (
            <span>Connect MiniPay</span>
          )}
        </button>
        
        <div className="flex items-center justify-center gap-2 text-xs text-gray-400 mt-6">
           <span>Powered by</span>
           <span className="font-bold text-gray-500">Celo</span>
           <span>&</span>
           <span className="font-bold text-gray-500">Gemini AI</span>
        </div>
      </div>
    </div>
  );
};