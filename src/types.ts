export interface Ticket {
  id: string;
  numbers: number[]; // 5 numbers from 1 to 36
  purchaseDate: string;
  cost: number;
  drawId: string;
  isWinner: boolean;
  matchedCount: number;
  prizeWon: number;
  checked: boolean;
}

export interface Draw {
  id: string;
  drawDate: string;
  winningNumbers: number[];
  jackpotAmount: number;
  status: 'upcoming' | 'drawing' | 'completed';
}

export interface ScratchCard {
  id: string;
  cost: number;
  titleBengali: string;
  titleEnglish: string;
  scratched: boolean;
  revealedNumbers: number[];
  winningNumbers: number[];
  prize: number;
  scratchPercentage: number;
  claimed: boolean;
}

export interface Transaction {
  id: string;
  type: 'deposit' | 'ticket_buy' | 'win_prize' | 'scratch_buy' | 'reward_claim';
  amount: number;
  descriptionBengali: string;
  descriptionEnglish: string;
  date: string;
}

export interface UserStats {
  balance: number;
  ticketsBought: number;
  totalWon: number;
  jackpotsCount: number;
  scratchCardsCount: number;
}

export interface WalletRequest {
  id: string;
  type: 'deposit' | 'withdraw';
  method: 'bkash' | 'nagad' | 'rocket';
  amount: number;
  accountNumber: string;
  transactionId?: string; // only for deposit
  status: 'pending' | 'approved' | 'rejected';
  date: string;
}

