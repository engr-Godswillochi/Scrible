import { DrawPoint } from '../types';

// Simulates socket events using BroadcastChannel for multi-tab testing
const channel = new BroadcastChannel('scribble-arena');

type EventType = 'JOIN' | 'START' | 'DRAW' | 'GUESS' | 'WIN' | 'WORD_SELECT';

export interface GameEvent {
  type: EventType;
  payload: any;
}

export const subscribeToGameEvents = (callback: (event: GameEvent) => void) => {
  channel.onmessage = (msg) => {
    callback(msg.data as GameEvent);
  };
  return () => {
    channel.onmessage = null;
  };
};

export const emitJoin = (roomId: string, player: string) => {
  channel.postMessage({ type: 'JOIN', payload: { roomId, player } });
};

export const emitStart = (roomId: string, word: string) => {
  channel.postMessage({ type: 'START', payload: { roomId, word } });
};

export const emitDraw = (roomId: string, point: DrawPoint | null) => {
  channel.postMessage({ type: 'DRAW', payload: { roomId, point } });
};

export const emitGuess = (roomId: string, player: string, guess: string) => {
  channel.postMessage({ type: 'GUESS', payload: { roomId, player, guess } });
};

export const emitWin = (roomId: string, winner: string) => {
  channel.postMessage({ type: 'WIN', payload: { roomId, winner } });
};