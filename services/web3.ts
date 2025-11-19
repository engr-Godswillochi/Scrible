import { ethers } from 'ethers';

// ABI subset for the ScribbleArena contract
export const CONTRACT_ABI = [
  "function createRoom(string memory roomId) external payable",
  "function joinRoom(string memory roomId) external payable",
  "function settleGame(string memory roomId, address winner) external",
  "event RoomCreated(string roomId, address creator, uint256 stake)",
  "event PlayerJoined(string roomId, address player)"
];

// Placeholder address - replace after deployment
export const CONTRACT_ADDRESS = "0x1234567890123456789012345678901234567890";

export interface WalletState {
  address: string;
  balance: string;
  chainId: number;
}

export const connectWallet = async (): Promise<WalletState> => {
  if (typeof window !== 'undefined' && (window as any).ethereum) {
    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const balance = await provider.getBalance(address);
      const network = await provider.getNetwork();

      return {
        address,
        balance: ethers.formatEther(balance),
        chainId: Number(network.chainId)
      };
    } catch (error) {
      console.error("Wallet connect error:", error);
      throw error;
    }
  } else {
    // Fallback for dev/testing without wallet
    return {
      address: '0x71C...Mock',
      balance: '10.0',
      chainId: 44787 // Alfajores
    };
  }
};

export const createGameRoom = async (roomId: string, stake: string) => {
   // Mock implementation for UI flow
   console.log(`Creating room ${roomId} with stake ${stake}`);
   return true; 
};

export const joinGameRoom = async (roomId: string, stake: string) => {
  console.log(`Joining room ${roomId} with stake ${stake}`);
  return true;
};

export const settleGame = async (roomId: string, winner: string) => {
  console.log(`Settling room ${roomId}, winner: ${winner}`);
  return true;
};