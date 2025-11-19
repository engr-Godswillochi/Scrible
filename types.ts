export type GameState = 'WALLET_CONNECT' | 'LOBBY' | 'STAKING' | 'PRE_GAME' | 'GAME' | 'GAME_OVER';

export interface UserState {
  address: string;
  balance: string;
  isConnected: boolean;
}

export interface Player {
  id: string;
  address: string;
  score: number;
  isDrawer: boolean;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  isSystem?: boolean;
  isCorrect?: boolean;
}

export interface DrawPoint {
  x: number;
  y: number;
  color?: string;
  width?: number;
  isEnd?: boolean;
}

export interface RoomConfig {
  id: string;
  stake: string;
  host: string;
}