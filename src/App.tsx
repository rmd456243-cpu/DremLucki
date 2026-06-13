/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Ticket, Draw, ScratchCard, Transaction, UserStats, WalletRequest } from './types';
import TicketStore from './components/TicketStore';
import LiveDraw from './components/LiveDraw';
import ScratchCardWidget from './components/ScratchCard';
import StatsDashboard from './components/StatsDashboard';
import { sound } from './utils/audio';
import { 
  Coins, 
  Sparkles, 
  Trophy, 
  Smartphone, 
  MapPin, 
  Globe, 
  ShoppingBag, 
  Undo,
  BarChart2,
  Gift,
  ShieldCheck
} from 'lucide-react';
import AdminPanel from './components/AdminPanel';
import { motion, AnimatePresence } from 'motion/react';

const LOCAL_STORAGE_KEY = 'lottery_sim_state_2026';

export default function App() {
  // Lang preference default to Bengali (বাংলা) to honor user request!
  const [lang, setLang] = useState<'bn' | 'en'>('bn');
  const [activeTab, setActiveTab] = useState<'store' | 'draw' | 'scratch' | 'stats'>('store');

  // Core synchronized states - Initial balance set to 0. (ডিপোজিট করলে অ্যাডমিন প্যানেল থেকে টাকা যোগ হবে)
  const [balance, setBalance] = useState<number>(0);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [walletRequests, setWalletRequests] = useState<WalletRequest[]>([]);
  const [stats, setStats] = useState<UserStats>({
    balance: 0,
    ticketsBought: 0,
    totalWon: 0,
    jackpotsCount: 0,
    scratchCardsCount: 0,
  });

  // Admin and rigged draw states
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);
  const [forcedNumbers, setForcedNumbers] = useState<number[] | null>(null);
  
  // Simulated traffic stats controlled by admin
  const [adminOnlineCount, setAdminOnlineCount] = useState<number>(142);
  const [fluctuatedOnlineCount, setFluctuatedOnlineCount] = useState<number>(142);

  // Sync fluctuatedOnlineCount when base value is modified by supervisor
  useEffect(() => {
    setFluctuatedOnlineCount(adminOnlineCount);
  }, [adminOnlineCount]);

  // Fluctuates slightly over time to simulate dynamic user sessions joining/leaving
  useEffect(() => {
    const timer = setInterval(() => {
      setFluctuatedOnlineCount(prev => {
        const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
        const next = prev + delta;
        
        // Keep within reasonable boundaries of the base count
        if (next < Math.max(5, adminOnlineCount - 15)) return prev;
        if (next > adminOnlineCount + 15) return prev;
        return next;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [adminOnlineCount]);

  // Hydrate states from Local Storage on load
  useEffect(() => {
    try {
      const data = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed.balance !== undefined) setBalance(parsed.balance);
        else setBalance(0);
        if (parsed.tickets !== undefined) setTickets(parsed.tickets);
        if (parsed.transactions !== undefined) setTransactions(parsed.transactions);
        if (parsed.stats !== undefined) setStats(parsed.stats);
        if (parsed.lang !== undefined) setLang(parsed.lang);
        if (parsed.forcedNumbers !== undefined) setForcedNumbers(parsed.forcedNumbers);
        if (parsed.walletRequests !== undefined) setWalletRequests(parsed.walletRequests);
        if (parsed.adminOnlineCount !== undefined) {
          setAdminOnlineCount(parsed.adminOnlineCount);
          setFluctuatedOnlineCount(parsed.adminOnlineCount);
        }
      } else {
        setBalance(0);
        setStats(prev => ({ ...prev, balance: 0 }));
      }
    } catch (e) {
      console.warn('LocalStorage failed to restore. Using defaults.', e);
    }
  }, []);

  // Save changes to localStorage
  const saveState = (
    newBal: number,
    newTks: Ticket[],
    newTxs: Transaction[],
    newStats: UserStats,
    newLang: 'bn' | 'en',
    newForcedNums: number[] | null = null,
    newRequests: WalletRequest[] = walletRequests,
    newOnlineCount: number = adminOnlineCount
  ) => {
    setBalance(newBal);
    setTickets(newTks);
    setTransactions(newTxs);
    setStats(newStats);
    setLang(newLang);
    setWalletRequests(newRequests);
    setAdminOnlineCount(newOnlineCount);
    // If not explicitly provided, maintain existing
    setForcedNumbers(newForcedNums !== undefined && newForcedNums !== null ? newForcedNums : forcedNumbers);

    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          balance: newBal,
          tickets: newTks,
          transactions: newTxs,
          stats: newStats,
          lang: newLang,
          forcedNumbers: newForcedNums !== undefined && newForcedNums !== null ? newForcedNums : forcedNumbers,
          walletRequests: newRequests,
          adminOnlineCount: newOnlineCount
        })
      );
    } catch (e) {
      console.error('LocalStorage failed to save', e);
    }
  };

  // Lang Toggle action
  const toggleLanguage = () => {
    sound.playClick();
    const nextLang = lang === 'en' ? 'bn' : 'en';
    saveState(balance, tickets, transactions, stats, nextLang, forcedNumbers, walletRequests);
  };

  // Purchased tickets from the store callback
  const handleBuyTickets = (numbersList: number[][], cost: number) => {
    const updatedBalance = balance - cost;
    
    const newTickets: Ticket[] = numbersList.map((numbers, idx) => ({
      id: 'TK_' + Date.now() + '_' + idx,
      numbers,
      purchaseDate: new Date().toLocaleTimeString(),
      cost: 20,
      drawId: 'CURRENT',
      isWinner: false,
      matchedCount: 0,
      prizeWon: 0,
      checked: false,
    }));

    const updatedTickets = [...tickets, ...newTickets];

    const newTx: Transaction = {
      id: 'TX_' + Date.now(),
      type: 'ticket_buy',
      amount: cost,
      descriptionEnglish: `Bought ${numbersList.length} Lottery tickets`,
      descriptionBengali: `${numbersList.length}টি লটারি টিকিট ক্রয় করেছেন`,
      date: new Date().toLocaleTimeString(),
    };
    const updatedTransactions = [newTx, ...transactions];

    const updatedStats: UserStats = {
      ...stats,
      balance: updatedBalance,
      ticketsBought: stats.ticketsBought + numbersList.length,
    };

    saveState(updatedBalance, updatedTickets, updatedTransactions, updatedStats, lang);
  };

  // Completed drawing callback
  const handleDrawComplete = (
    winningNumbers: number[],
    totalPrize: number,
    matchedTickets: Ticket[],
    newTxList: Transaction[]
  ) => {
    const updatedBalance = balance + totalPrize;

    // Remove checked tickets from un DRAWn queue
    const updatedTickets = tickets.filter(t => !matchedTickets.some(m => m.id === t.id));

    const updatedTransactions = [...newTxList, ...transactions];

    const updatedStats: UserStats = {
      ...stats,
      balance: updatedBalance,
      totalWon: stats.totalWon + totalPrize,
      jackpotsCount: stats.jackpotsCount + (matchedTickets.some(tk => tk.matchedCount === 5) ? 1 : 0),
    };

    saveState(updatedBalance, updatedTickets, updatedTransactions, updatedStats, lang);
  };

  // Purchased single Scratch Card callback
  const handleBuyScratchCard = (newCard: ScratchCard, cost: number) => {
    const updatedBalance = balance - cost;
    const newTx: Transaction = {
      id: 'TXS_' + Date.now(),
      type: 'scratch_buy',
      amount: cost,
      descriptionEnglish: `Purchased scratchcard: ${newCard.titleEnglish}`,
      descriptionBengali: `স্ক্র্যাচকার্ড ক্রয় করেছেন: ${newCard.titleBengali}`,
      date: new Date().toLocaleTimeString(),
    };

    const updatedTransactions = [newTx, ...transactions];
    const updatedStats: UserStats = {
      ...stats,
      balance: updatedBalance,
      scratchCardsCount: stats.scratchCardsCount + 1,
    };

    saveState(updatedBalance, tickets, updatedTransactions, updatedStats, lang);
  };

  // Cleaned card reveal claim callback
  const handleClaimScratchWin = (cardId: string, prize: number, tx: Transaction) => {
    const updatedBalance = balance + prize;
    const updatedTransactions = [tx, ...transactions];
    const updatedStats: UserStats = {
      ...stats,
      balance: updatedBalance,
      totalWon: stats.totalWon + prize,
    };

    saveState(updatedBalance, tickets, updatedTransactions, updatedStats, lang, forcedNumbers, walletRequests);
  };

  // Daily coin claiming Faucet
  const handleClaimDailyGift = (reward: number) => {
    const updatedBalance = balance + reward;
    const newTx: Transaction = {
      id: 'GIFT_' + Date.now(),
      type: 'reward_claim',
      amount: reward,
      descriptionEnglish: 'Claimed Daily Free Coin Gift',
      descriptionBengali: 'দৈনিক উপহার কয়েন দাবি ক্লেইম করেছেন',
      date: new Date().toLocaleTimeString(),
    };
    const updatedTransactions = [newTx, ...transactions];
    const updatedStats: UserStats = {
      ...stats,
      balance: updatedBalance,
    };

    saveState(updatedBalance, tickets, updatedTransactions, updatedStats, lang, forcedNumbers, walletRequests);
  };

  // Wipe statistics callback - Reset to 0 as requested by the user
  const handleResetEmulator = () => {
    const initialStats = {
      balance: 0,
      ticketsBought: 0,
      totalWon: 0,
      jackpotsCount: 0,
      scratchCardsCount: 0,
    };
    saveState(0, [], [], initialStats, lang, null, []);
  };

  // Submit a bKash / Nagad / Rocket Deposit or Withdraw Request
  const handleSubmitWalletRequest = (request: WalletRequest) => {
    const updatedRequests = [request, ...walletRequests];
    let updatedBalance = balance;
    let updatedTransactions = [...transactions];

    if (request.type === 'withdraw') {
      updatedBalance = balance - request.amount;
      const newTx: Transaction = {
        id: 'TX_WD_' + Date.now(),
        type: 'ticket_buy',
        amount: request.amount,
        descriptionEnglish: `Requested ৳${request.amount} withdrawal via ${request.method.toUpperCase()} (Pending)`,
        descriptionBengali: `${request.method.toUpperCase()} এর মাধ্যমে ৳${request.amount} উত্তোলন সাবমিট (অপেক্ষমাণ)`,
        date: new Date().toLocaleTimeString(),
      };
      updatedTransactions = [newTx, ...updatedTransactions];
    } else {
      // For deposit Request, balance is NOT added yet as requested! Admin will approve it.
      const newTx: Transaction = {
        id: 'TX_DP_' + Date.now(),
        type: 'deposit',
        amount: request.amount,
        descriptionEnglish: `Requested ৳${request.amount} deposit via ${request.method.toUpperCase()} (Pending)`,
        descriptionBengali: `${request.method.toUpperCase()} এর মাধ্যমে ৳${request.amount} ডিপোজিট সাবমিট (অপেক্ষমাণ)`,
        date: new Date().toLocaleTimeString(),
      };
      updatedTransactions = [newTx, ...updatedTransactions];
    }

    const updatedStats = {
      ...stats,
      balance: updatedBalance,
    };

    saveState(updatedBalance, tickets, updatedTransactions, updatedStats, lang, forcedNumbers, updatedRequests);
  };

  // Approve a pending deposit or withdraw request
  const handleApproveWalletRequest = (id: string) => {
    const req = walletRequests.find(r => r.id === id);
    if (!req || req.status !== 'pending') return;

    sound.playBigWin();
    const updatedRequests = walletRequests.map(r => {
      if (r.id === id) {
        return { ...r, status: 'approved' as const };
      }
      return r;
    });

    let updatedBalance = balance;
    let updatedTransactions = [...transactions];

    if (req.type === 'deposit') {
      // Balance is added when the deposit is approved!
      updatedBalance = balance + req.amount;
      const newTx: Transaction = {
        id: 'TXD_APP_' + Date.now(),
        type: 'deposit',
        amount: req.amount,
        descriptionEnglish: `Deposit of ৳${req.amount} via ${req.method.toUpperCase()} approved`,
        descriptionBengali: `${req.method.toUpperCase()} এর ৳${req.amount} ডিপোজিট চার্জ করা হয়েছে (অনুমোদিত)`,
        date: new Date().toLocaleTimeString(),
      };
      updatedTransactions = [newTx, ...updatedTransactions];
    } else {
      // Withdraw is approved, we just log a completion
      const newTx: Transaction = {
        id: 'TXW_APP_' + Date.now(),
        type: 'deposit',
        amount: req.amount,
        descriptionEnglish: `Withdrawal of ৳${req.amount} via ${req.method.toUpperCase()} approved`,
        descriptionBengali: `${req.method.toUpperCase()} এর ৳${req.amount} উত্তোলন অনুমোদিত হয়েছে`,
        date: new Date().toLocaleTimeString(),
      };
      updatedTransactions = [newTx, ...updatedTransactions];
    }

    const updatedStats = {
      ...stats,
      balance: updatedBalance,
    };

    saveState(updatedBalance, tickets, updatedTransactions, updatedStats, lang, forcedNumbers, updatedRequests);
  };

  // Reject a pending deposit or withdraw request
  const handleRejectWalletRequest = (id: string) => {
    const req = walletRequests.find(r => r.id === id);
    if (!req || req.status !== 'pending') return;

    sound.playClick();
    const updatedRequests = walletRequests.map(r => {
      if (r.id === id) {
        return { ...r, status: 'rejected' as const };
      }
      return r;
    });

    let updatedBalance = balance;
    let updatedTransactions = [...transactions];

    if (req.type === 'withdraw') {
      // Refund balance since withdrawal was rejected
      updatedBalance = balance + req.amount;
      const newTx: Transaction = {
        id: 'TXW_REJ_' + Date.now(),
        type: 'reward_claim',
        amount: req.amount,
        descriptionEnglish: `Withdrawal of ৳${req.amount} rejected (Refunded to Wallet)`,
        descriptionBengali: `৳${req.amount} উত্তোলন বাতিল করা হয়েছে ( ওয়ালেটে ফেরত দেওয়া হয়েছে)`,
        date: new Date().toLocaleTimeString(),
      };
      updatedTransactions = [newTx, ...updatedTransactions];
    } else {
      const newTx: Transaction = {
        id: 'TXD_REJ_' + Date.now(),
        type: 'ticket_buy',
        amount: req.amount,
        descriptionEnglish: `Deposit of ৳${req.amount} via ${req.method.toUpperCase()} rejected`,
        descriptionBengali: `${req.method.toUpperCase()} এর মাধ্যমে ৳${req.amount} ডিপোজিট প্রস্তাব বাতিল`,
        date: new Date().toLocaleTimeString(),
      };
      updatedTransactions = [newTx, ...updatedTransactions];
    }

    const updatedStats = {
      ...stats,
      balance: updatedBalance,
    };

    saveState(updatedBalance, tickets, updatedTransactions, updatedStats, lang, forcedNumbers, updatedRequests);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none pb-20 justify-between">
      {/* Top App Header bar */}
      <header className="bg-slate-900/85 backdrop-blur border-b border-slate-800/80 sticky top-0 z-40 px-4 py-3 sm:px-6 shadow-md shadow-slate-950/20">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/10">
              <span className="text-xl">🎰</span>
            </div>
            <div>
              <h1 className="text-sm sm:text-md font-bold text-white tracking-wide">
                {lang === 'bn' ? 'লাকি লটারি সিমুলেটর' : 'Lucky Lotter Simulator'}
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[9px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.2 rounded font-mono font-bold">
                  OFFLINE PRO
                </span>
                <span className="text-[9px] bg-slate-800 text-slate-500 px-1.5 py-0.2 rounded font-semibold flex items-center gap-0.5">
                  <Smartphone className="w-2.5 h-2.5" /> Mobile Fit
                </span>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded font-bold flex items-center gap-1 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {lang === 'bn' ? `${fluctuatedOnlineCount} জন অনলাইনে` : `${fluctuatedOnlineCount} Online`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Admin Portal Toggle Button */}
            <button
              onClick={() => { sound.playClick(); setIsAdminOpen(true); }}
              title={lang === 'bn' ? 'এডমিন ফ্রেমওয়ার্ক' : 'Admin Framework'}
              className="p-1.5 bg-slate-950 hover:bg-slate-850 text-amber-500 hover:text-amber-400 rounded-lg border border-slate-850 flex items-center justify-center transition cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            {/* Lang button */}
            <button
              onClick={toggleLanguage}
              className="p-1 px-3 bg-slate-950 hover:bg-slate-850 rounded-lg text-xs font-bold text-slate-300 border border-slate-800 flex items-center gap-1 transition"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>{lang === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>

            {/* Wallet panel */}
            <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-amber-500/30 flex items-center gap-2">
              <Coins className="text-amber-500 w-4 h-4 animate-pulse" />
              <span className="font-mono text-xs text-amber-500 font-extrabold">
                ৳ {balance}
              </span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Viewport Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="w-full"
          >
            {activeTab === 'store' && (
              <TicketStore
                balance={balance}
                onBuyTickets={handleBuyTickets}
                lang={lang}
              />
            )}

            {activeTab === 'draw' && (
              <LiveDraw
                undrawnTickets={tickets}
                onDrawComplete={handleDrawComplete}
                lang={lang}
                forcedNumbers={forcedNumbers}
                onClearForcedNumbers={() => saveState(balance, tickets, transactions, stats, lang, null)}
              />
            )}

            {activeTab === 'scratch' && (
              <ScratchCardWidget
                balance={balance}
                onBuyScratchCard={handleBuyScratchCard}
                onClaimScratchWin={handleClaimScratchWin}
                lang={lang}
              />
            )}

            {activeTab === 'stats' && (
              <StatsDashboard
                stats={stats}
                balance={balance}
                transactions={transactions}
                walletRequests={walletRequests}
                onSubmitWalletRequest={handleSubmitWalletRequest}
                onClaimDailyGift={handleClaimDailyGift}
                onResetEmulator={handleResetEmulator}
                lang={lang}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation layout dedicated for beautiful Mobile UX */}
      <nav className="fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-800 p-2 z-40 sm:py-3 shadow-2xl">
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
          
          <button
            onClick={() => { sound.playClick(); setActiveTab('store'); }}
            className={`flex flex-col items-center py-1 rounded-xl transition ${
              activeTab === 'store' 
                ? 'bg-slate-950 text-amber-500 font-bold border border-slate-850' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="text-[10px] mt-1">
              {lang === 'bn' ? 'টিকিট কিনুন' : 'Buy Tickets'}
            </span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('draw'); }}
            className={`flex flex-col items-center py-1 rounded-xl transition relative ${
              activeTab === 'draw' 
                ? 'bg-slate-950 text-amber-500 font-bold border border-slate-850' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] mt-1">
              {lang === 'bn' ? 'লাইভ ড্র' : 'Live Draw'}
            </span>
            {tickets.length > 0 && (
              <span className="absolute top-1 right-3 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[9px] font-black animate-bounce">
                {tickets.length}
              </span>
            )}
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('scratch'); }}
            className={`flex flex-col items-center py-1 rounded-xl transition ${
              activeTab === 'scratch' 
                ? 'bg-slate-950 text-amber-500 font-bold border border-slate-850' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-5 h-5" />
            <span className="text-[10px] mt-1">
              {lang === 'bn' ? 'স্ক্র্যাচ কোট' : 'Scratch Win'}
            </span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('stats'); }}
            className={`flex flex-col items-center py-1 rounded-xl transition ${
              activeTab === 'stats' 
                ? 'bg-slate-950 text-amber-500 font-bold border border-slate-850' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart2 className="w-5 h-5" />
            <span className="text-[10px] mt-1">
              {lang === 'bn' ? 'লেনদেন হিসাব' : 'Ledger Stats'}
            </span>
          </button>

        </div>
      </nav>

      {/* Admin Panel Modal Overlay */}
      <AnimatePresence>
        {isAdminOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <AdminPanel
              balance={balance}
              ticketsLength={tickets.length}
              forcedNumbers={forcedNumbers}
              walletRequests={walletRequests}
              adminOnlineCount={adminOnlineCount}
              onUpdateOnlineCount={(count) => {
                saveState(balance, tickets, transactions, stats, lang, forcedNumbers, walletRequests, count);
              }}
              onApproveWalletRequest={handleApproveWalletRequest}
              onRejectWalletRequest={handleRejectWalletRequest}
              onUpdateBalance={(newBal) => {
                const diff = newBal - balance;
                const newTxs: Transaction[] = [
                  {
                    id: 'TXA_' + Date.now(),
                    type: 'reward_claim',
                    amount: Math.abs(diff),
                    descriptionEnglish: diff >= 0 ? `Injected ৳${diff} via Admin Panel` : `Deducted ৳${Math.abs(diff)} via Admin Panel`,
                    descriptionBengali: diff >= 0 ? `এডমিন প্যানেলের মাধ্যমে ৳${diff} যুক্ত করা হয়েছে` : `এডমিন প্যানেলের মাধ্যমে ৳${Math.abs(diff)} কেটে নেওয়া হয়েছে`,
                    date: new Date().toLocaleTimeString(),
                  },
                  ...transactions
                ];
                const updatedStats = {
                  ...stats,
                  balance: newBal
                };
                saveState(newBal, tickets, newTxs, updatedStats, lang, forcedNumbers, walletRequests);
              }}
              onSetForcedNumbers={(nums) => {
                saveState(balance, tickets, transactions, stats, lang, nums, walletRequests);
              }}
              lang={lang}
              onClose={() => setIsAdminOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
