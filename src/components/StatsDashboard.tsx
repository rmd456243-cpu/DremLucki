import React, { useState } from 'react';
import { UserStats, Transaction, WalletRequest } from '../types';
import { sound } from '../utils/audio';
import { 
  Sparkles, 
  History, 
  PiggyBank, 
  RefreshCw, 
  BarChart2, 
  TrendingUp, 
  Landmark,
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  Smartphone,
  Info,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle
} from 'lucide-react';

interface StatsDashboardProps {
  stats: UserStats;
  balance: number;
  transactions: Transaction[];
  walletRequests: WalletRequest[];
  onSubmitWalletRequest: (req: WalletRequest) => void;
  onClaimDailyGift: (reward: number) => void;
  onResetEmulator: () => void;
  lang: 'en' | 'bn';
}

export default function StatsDashboard({ 
  stats, 
  balance,
  transactions, 
  walletRequests = [],
  onSubmitWalletRequest,
  onClaimDailyGift, 
  onResetEmulator, 
  lang 
}: StatsDashboardProps) {
  const t = {
    title: lang === 'en' ? 'My Lottery Ledger' : 'আমার লটারি হিসাব',
    subtitle: lang === 'en'
      ? 'A detailed breakdown of your ticket purchases, matches, and transactions.'
      : 'টিকিট ক্রয়, ফলাফল এবং আপনার ট্রানজেকশনের বিস্তারিত বিবরণী।',
    statsHeader: lang === 'en' ? 'Performance Summary' : 'পারফরম্যান্স পরিসংখ্যান',
    ticketsBought: lang === 'en' ? 'Tickets Bought' : 'কেনা টিকিট',
    wonTotal: lang === 'en' ? 'Total Won' : 'মোট বিজয়ী প্রাইজ',
    scratchesBought: lang === 'en' ? 'Scratchcards' : 'স্ক্র্যাচকার্ড খেলেছেন',
    successRate: lang === 'en' ? 'Claim Rate' : 'ম্যাচের হার',
    historyHeader: lang === 'en' ? 'Account Passbook' : 'হিসাব বই (ইতিহাস)',
    noHistory: lang === 'en' ? 'No transactions logged yet.' : 'এখনো কোনো লেনদেন বা ট্রানজেকশন হয়নি।',
    dailyGiftTitle: lang === 'en' ? 'Free Gift Coins 🎁' : 'ফ্রি উপহার কয়েন 🎁',
    dailyGiftDesc: lang === 'en' ? 'Run out of coins? Claim 250 Coins instantly to buy more tickets!' : 'কয়েন শেষ? আরও টিকিট কিনতে ইনস্ট্যান্ট ২৫০ ফ্রিতে সংগ্রহ করুন!',
    claimDailyBtn: lang === 'en' ? 'Claim Free ৳250' : 'ফ্রি ৳২৫০ ক্লেইম করুন',
    resetBtn: lang === 'en' ? 'Reset Emulator Data' : 'এমুলেটর ডেটা রিসেট',
    txBuy: lang === 'en' ? 'Buy Ticket' : 'টিকিট ক্রয়',
    txWin: lang === 'en' ? 'Prize Win' : 'প্রাইজ জয়',
    txScratch: lang === 'en' ? 'Scratch Win' : 'স্ক্র্যাচ জয়',
    txGift: lang === 'en' ? 'Daily Gift' : 'উপহার ক্লেইম',
  };

  const [activeSubTab, setActiveSubTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [selectedMethod, setSelectedMethod] = useState<'bkash' | 'nagad' | 'rocket'>('bkash');
  const [mobileNumber, setMobileNumber] = useState('');
  const [transAmount, setTransAmount] = useState('');
  const [trxId, setTrxId] = useState('');
  const [formMsg, setFormMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const handleClaimReward = () => {
    sound.playBigWin();
    onClaimDailyGift(250);
  };

  const handleReset = () => {
    if (confirm(lang === 'en' ? 'Are you sure you want to reset all game progress?' : 'আপনি কি সত্যিই গেমের সমস্ত ডেটা রিসেট করতে চান?')) {
      sound.playClick();
      onResetEmulator();
    }
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    setFormMsg(null);

    const amt = parseFloat(transAmount);
    if (!mobileNumber || isNaN(amt) || amt <= 0) {
      setFormMsg({
        type: 'error',
        text: lang === 'bn' ? 'দয়া করে সবগুলো ঘর সঠিকভাবে পূরণ করুন।' : 'Please fill out all fields with valid information.'
      });
      return;
    }

    if (activeSubTab === 'withdraw' && amt > balance) {
      setFormMsg({
        type: 'error',
        text: lang === 'bn' ? 'ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই!' : 'Insufficient wallet balance!'
      });
      return;
    }

    if (activeSubTab === 'deposit' && !trxId) {
      setFormMsg({
        type: 'error',
        text: lang === 'bn' ? 'ডিপোজিটের জন্য ট্রানজেকশন আইডি (TrxID) দিতে হবে।' : 'Transaction ID (TrxID) is required for deposit approval.'
      });
      return;
    }

    // Call submit props handler
    const newRequest: WalletRequest = {
      id: 'REQ_' + Date.now(),
      type: activeSubTab,
      method: selectedMethod,
      amount: amt,
      accountNumber: mobileNumber,
      transactionId: activeSubTab === 'deposit' ? trxId : undefined,
      status: 'pending',
      date: new Date().toLocaleTimeString() + ' ' + new Date().toLocaleDateString()
    };

    onSubmitWalletRequest(newRequest);
    sound.playPurchase();

    setFormMsg({
      type: 'success',
      text: lang === 'bn' 
        ? (activeSubTab === 'deposit' 
            ? 'ডিপোজিট প্রস্তাব পাঠানো হয়েছে! এডমিন প্যানেল (উপরের 🛡️ আইকন) থেকে এপ্রুভ করার পর ব্যালেন্স যোগ হবে।' 
            : 'উত্তোলন প্রস্তাব পাঠানো হয়েছে! এডমিন প্যানেল (উপরের 🛡️ আইকন) থেকে এপ্রুভ হওয়ার পর পেমেন্ট পাবেন।')
        : (activeSubTab === 'deposit'
            ? 'Deposit request submitted! Go to Admin Panel (🛡️ icon at top) to approve and credit balance.'
            : 'Withdrawal request submitted! Process and approve it inside Admin Panel (🛡️ icon at top) to send funds.')
    });

    // Reset fields
    setTransAmount('');
    setMobileNumber('');
    setTrxId('');
  };

  const handleQuickAmount = (val: number) => {
    sound.playClick();
    setTransAmount(val.toString());
  };

  const generateDummyTrxId = () => {
    sound.playClick();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = 'TRX';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setTrxId(result);
  };

  // Safe percentage calculation
  const getSuccessRate = () => {
    const totalActivity = stats.ticketsBought + stats.scratchCardsCount;
    if (totalActivity === 0) return '0%';
    const rate = Math.round((stats.totalWon / (totalActivity * 20)) * 100);
    return rate > 100 ? `${rate}% (Profit!)` : `${rate}%`;
  };

  return (
    <div className="space-y-6" id="stats-dashboard-view">
      
      {/* Top Overview Banners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Daily coin claim banner */}
        <div className="md:col-span-2 bg-gradient-to-r from-slate-900 to-indigo-950/60 border border-indigo-500/20 p-5 rounded-2xl flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-2xl font-mono" />
          <div className="space-y-2 z-10">
            <h3 className="text-md font-bold text-white flex items-center gap-2">
              <Sparkles className="text-yellow-400 w-5 h-5 animate-pulse" />
              {t.dailyGiftTitle}
            </h3>
            <p className="text-slate-400 text-sm max-w-sm">{t.dailyGiftDesc}</p>
          </div>
          <div className="pt-4 z-10">
            <button
              onClick={handleClaimReward}
              className="py-2.5 px-6 bg-yellow-500 hover:bg-yellow-400 active:scale-95 text-slate-950 rounded-xl font-bold text-xs transition duration-150 flex items-center gap-1.5 shadow cursor-pointer"
            >
              🎁 {t.claimDailyBtn}
            </button>
          </div>
        </div>

        {/* Action reset controls */}
        <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between shadow-lg">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-300 flex items-center gap-1.5">
              <Landmark className="text-slate-400 w-4 h-4" />
              {lang === 'en' ? 'System Management' : 'হিসাব নিয়ন্ত্রণ'}
            </h3>
            <p className="text-slate-500 text-xs">{lang === 'en' ? 'Wipe offline stats and start brand-new.' : 'সমস্ত অফলাইন তথ্য মুছে আবার শুরু করুন।'}</p>
          </div>
          <button
            onClick={handleReset}
            className="w-full mt-4 py-2.5 px-3 bg-red-950/40 hover:bg-red-950 text-red-300 border border-red-900/40 rounded-xl text-xs font-semibold transition cursor-pointer"
          >
            {t.resetBtn}
          </button>
        </div>
      </div>

      {/* Main Grid: Statistics & Transaction ledger history */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Core stats parameters */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-lg">
          <h3 className="text-md font-bold text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2 mb-3">
            <BarChart2 className="text-indigo-400 w-5 h-5" />
            {t.statsHeader}
          </h3>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wider">{t.ticketsBought}</span>
              <span className="text-xl font-bold text-white">{stats.ticketsBought}</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wider">{t.scratchesBought}</span>
              <span className="text-xl font-bold text-white">{stats.scratchCardsCount}</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl col-span-2">
              <span className="text-[10px] text-slate-500 font-bold block mb-1 uppercase tracking-wider">{t.wonTotal}</span>
              <span className="text-xl font-bold text-emerald-400">৳ {stats.totalWon}</span>
            </div>
            <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl col-span-2 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-bold block mb-0.5 uppercase tracking-wider">{t.successRate}</span>
                <span className="text-sm font-bold text-indigo-300">{getSuccessRate()}</span>
              </div>
              <TrendingUp className="text-indigo-500 w-6 h-6 stroke-[1.5]" />
            </div>
          </div>
        </div>

        {/* Transaction Ledger list */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex flex-col justify-between shadow-lg">
          <div>
            <h3 className="text-md font-bold text-slate-300 flex items-center gap-2 border-b border-slate-800 pb-2 mb-3">
              <History className="text-indigo-400 w-5 h-5" />
              {t.historyHeader}
            </h3>

            <div className="overflow-y-auto max-h-[190px] space-y-2 pr-1 custom-scrollbar">
              {transactions.length === 0 ? (
                <div className="h-[120px] flex flex-col items-center justify-center text-slate-500 text-xs gap-1.5 p-4">
                  <PiggyBank className="w-8 h-8 text-slate-600 stroke-[1.5]" />
                  <p>{t.noHistory}</p>
                </div>
              ) : (
                transactions.map((tx, idx) => {
                  const isPositive = tx.type === 'win_prize' || tx.type === 'reward_claim';
                  return (
                    <div
                      key={tx.id}
                      className="bg-slate-950 border border-slate-850 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-300">
                          {lang === 'en' ? tx.descriptionEnglish : tx.descriptionBengali}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {tx.date}
                        </span>
                      </div>
                      <span className={`font-bold ${isPositive ? 'text-emerald-400' : 'text-slate-400'}`}>
                        {isPositive ? '+' : '-'} ৳{tx.amount}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE WALLET TRANSACTION MODULE (bKash, Nagad, Rocket) */}
      <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl shadow-lg space-y-6">
        
        {/* Module Header and Tabs */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Smartphone className="text-amber-500 w-6 h-6 animate-bounce" />
            <div>
              <h3 className="text-md font-bold text-white tracking-wide">
                {lang === 'bn' ? 'মোবাইল ব্যাংকিং ওয়ালেট গেটওয়ে' : 'Mobile Banking Wallet Gateway'}
              </h3>
              <p className="text-xs text-slate-400">
                {lang === 'bn' ? 'বিকাশ, নগদ ও রকেটের মাধ্যমে টাকা জমা ও উত্তোলন' : 'Transact values directly using bKash, Nagad, and Rocket'}
              </p>
            </div>
          </div>

          {/* Deposit/Withdraw Switcher tab */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 border border-slate-850 rounded-xl w-full md:w-auto">
            <button
              onClick={() => { sound.playClick(); setActiveSubTab('deposit'); setFormMsg(null); }}
              className={`flex-1 md:flex-none py-1.5 px-4 rounded-lg font-bold text-xs transition duration-100 flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === 'deposit' 
                  ? 'bg-amber-500 text-slate-950 font-black shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'ডিপোজিট করুন' : 'Deposit'}
            </button>
            <button
              onClick={() => { sound.playClick(); setActiveSubTab('withdraw'); setFormMsg(null); }}
              className={`flex-1 md:flex-none py-1.5 px-4 rounded-lg font-bold text-xs transition duration-100 flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === 'withdraw' 
                  ? 'bg-amber-500 text-slate-950 font-black shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              {lang === 'bn' ? 'ক্যাশআউট করুন' : 'Withdraw'}
            </button>
          </div>
        </div>

        {/* Dynamic form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <form onSubmit={handleSubmitRequest} className="space-y-4 text-left">
            
            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 font-bold block">
                {lang === 'bn' ? 'পেমেন্ট মেথড সিলেক্ট করুন:' : 'Select Gateway Method:'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => { sound.playClick(); setSelectedMethod('bkash'); }}
                  className={`py-2 px-1 text-center font-bold font-mono transition text-xs rounded-xl border flex items-center justify-center gap-1 uppercase cursor-pointer ${
                    selectedMethod === 'bkash'
                      ? 'bg-pink-500/20 text-pink-400 border-pink-500/55 font-black'
                      : 'bg-slate-950 text-slate-400 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-pink-500" /> bKash
                </button>
                <button
                  type="button"
                  onClick={() => { sound.playClick(); setSelectedMethod('nagad'); }}
                  className={`py-2 px-1 text-center font-bold font-mono transition text-xs rounded-xl border flex items-center justify-center gap-1 uppercase cursor-pointer ${
                    selectedMethod === 'nagad'
                      ? 'bg-orange-500/20 text-orange-400 border-orange-500/55 font-black'
                      : 'bg-slate-950 text-slate-400 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-orange-500" /> Nagad
                </button>
                <button
                  type="button"
                  onClick={() => { sound.playClick(); setSelectedMethod('rocket'); }}
                  className={`py-2 px-1 text-center font-bold font-mono transition text-xs rounded-xl border flex items-center justify-center gap-1 uppercase cursor-pointer ${
                    selectedMethod === 'rocket'
                      ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/55 font-black'
                      : 'bg-slate-950 text-slate-400 border-slate-850 hover:border-slate-800'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-indigo-500" /> Rocket
                </button>
              </div>
            </div>

            {/* Mobile Banking Number input */}
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-bold block">
                {lang === 'bn' 
                  ? (activeSubTab === 'deposit' ? 'যে নম্বর থেকে টাকা পাঠিয়েছেন:' : 'যে নম্বরে টাকা নিতে চান:') 
                  : (activeSubTab === 'deposit' ? 'Sender Account Number:' : 'Receiving Account Number:')}
              </label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  placeholder="017XXXXXXXX"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:outline-none focus:border-amber-500/50 p-2.5 rounded-xl font-mono text-sm text-white"
                />
              </div>
            </div>

            {/* Trans Amount Input */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs text-slate-400 font-bold">
                  {lang === 'bn' ? 'টাকার পরিমাণ (৳):' : 'Amount to Transact (৳):'}
                </label>
                {activeSubTab === 'withdraw' && (
                  <span className="text-[10px] text-slate-400">
                    {lang === 'bn' ? `ব্যালেন্স: ৳${balance}` : `Available Wallet: ৳${balance}`}
                  </span>
                )}
              </div>
              <input
                type="number"
                min="20"
                step="1"
                required
                placeholder="100"
                value={transAmount}
                onChange={(e) => setTransAmount(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:outline-none focus:border-amber-500/50 p-2.5 rounded-xl font-mono text-sm text-white"
              />
              {/* Quick selectors */}
              <div className="flex gap-1.5 pt-1">
                {[100, 500, 1000, 5000].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleQuickAmount(v)}
                    className="py-1 px-1.8 bg-slate-950/60 hover:bg-slate-950 border border-slate-850 hover:border-slate-700 text-[10px] font-mono rounded text-slate-400 transition cursor-pointer"
                  >
                    ৳{v}
                  </button>
                ))}
              </div>
            </div>

            {/* Transaction ID input (Deposit ONLY) */}
            {activeSubTab === 'deposit' && (
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs text-slate-400 font-bold">
                    {lang === 'bn' ? 'ট্রানজেকশন আইডি (TrxID):' : 'Transaction ID (TrxID):'}
                  </label>
                  <button
                    type="button"
                    onClick={generateDummyTrxId}
                    className="text-[10px] hover:underline text-amber-500 bg-amber-500/10 font-bold px-2 py-0.5 rounded cursor-pointer"
                  >
                    + {lang === 'bn' ? 'ডামি TrxID জেনারেট' : 'Generate Dummy TrxID'}
                  </button>
                </div>
                <input
                  type="text"
                  placeholder="TRX9K3L902"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700 focus:outline-none focus:border-amber-500/50 p-2.5 rounded-xl font-mono text-sm uppercase text-white"
                />
              </div>
            )}

            {/* Form messaging overlay */}
            {formMsg && (
              <div className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                formMsg.type === 'error' 
                  ? 'bg-red-950/20 border-red-900/40 text-red-300' 
                  : 'bg-emerald-950/20 border-emerald-900/40 text-emerald-300'
              }`}>
                {formMsg.type === 'error' ? <XCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{formMsg.text}</span>
              </div>
            )}

            {/* Submit button layout */}
            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black rounded-xl text-xs hover:opacity-95 shadow cursor-pointer transition active:scale-98"
            >
              {activeSubTab === 'deposit' 
                ? (lang === 'bn' ? 'ডিপোজিট সাবমিট করুন ⚡' : 'Submit Deposit Request ⚡')
                : (lang === 'bn' ? 'উত্তোলন সাবমিট করুন 💸' : 'Submit Withdrawal Payout 💸')
              }
            </button>

          </form>

          {/* Payment Instructions Board */}
          <div className="bg-slate-950/60 border border-slate-850 p-4.5 rounded-2xl flex flex-col justify-between space-y-4">
            
            <div className="space-y-3 text-left">
              <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest flex items-center gap-1 bg-amber-505 bg-amber-500/10 px-2 py-0.8 rounded max-w-max">
                <Info className="w-3.5 h-3.5" /> 
                {lang === 'bn' ? 'নির্দেশাবলী পড়ুন' : 'Payment Guidelines'}
              </h4>

              {activeSubTab === 'deposit' ? (
                <div className="space-y-3.5 text-xs text-slate-300">
                  <p className="text-slate-400">
                    {lang === 'bn' 
                      ? 'টাকা জমা দেওয়ার জন্য নিচের যেকোনো মোবাইল ওয়ালেট নাম্বারে "সেন্ড মানি" করুন। তারপর ট্রানজেকশন আইডি নিয়ে ফর্মটি সাবমিট করুন।'
                      : 'To deposit funds, make a "Send Money" transaction to any merchant layout listed below, then fill out and submit the left form.'}
                  </p>

                  <div className="space-y-2 font-mono">
                    <div className="bg-pink-500/10 p-2.5 rounded-xl border border-pink-500/20 flex justify-between items-center">
                      <span className="font-bold text-pink-400">bKash (Send Money)</span>
                      <span className="text-white font-bold tracking-wide">01799-887766</span>
                    </div>
                    <div className="bg-orange-500/10 p-2.5 rounded-xl border border-orange-500/20 flex justify-between items-center">
                      <span className="font-bold text-orange-400">Nagad (Send Money)</span>
                      <span className="text-white font-bold tracking-wide">01911-223344</span>
                    </div>
                    <div className="bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20 flex justify-between items-center">
                      <span className="font-bold text-indigo-400">Rocket (Send Money)</span>
                      <span className="text-white font-bold tracking-wide">01555-667788</span>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/25 text-[11px] text-amber-500 leading-relaxed flex gap-2">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <p>
                      {lang === 'bn' 
                        ? 'সতর্কতা: আমরা ম্যানুয়ালি পেমেন্ট চেক করে থাকি। অনুগ্রহ করে সঠিক TrxID লিখুন। ডিপোজিট সাবমিট করার পর আমাদের এডমিন প্যানেল চেক করবে এবং টাকা আপনার ব্যালেন্সে যোগ হবে।'
                        : 'Alert: We verify transactions manually. Fill out with the actual payment phone & TrxID. The administrator will credit your wallet balance from Admin Panel.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5 text-xs text-slate-300">
                  <p className="text-slate-400">
                    {lang === 'bn' 
                      ? 'আপনার আর্ন করা টাকা ক্যাশআউট করার জন্য আপনার পেমেন্ট নম্বর এবং টাকার পরিমাণ লিখে উত্তোলন সাবমিট করুন।'
                      : 'Payout your won prizes securely. Select the gateway, specify your phone account and target amount to withdraw.'}
                  </p>

                  <div className="space-y-2.5 font-mono">
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex justify-between text-xs">
                      <span className="text-slate-400">{lang === 'bn' ? 'ন্যূনতম উত্তোলন:' : 'Min Payout Limit:'}</span>
                      <span className="text-emerald-400 font-bold">৳২০</span>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex justify-between text-xs">
                      <span className="text-slate-400">{lang === 'bn' ? 'চার্জ ফি সাকল্যে:' : 'Processing Fee:'}</span>
                      <span className="text-indigo-400 font-bold">0% (ফ্রি)</span>
                    </div>
                  </div>

                  <div className="p-3 bg-amber-500/5 rounded-xl border border-amber-500/25 text-[11px] text-amber-500 leading-relaxed">
                    <p>
                      {lang === 'bn' 
                        ? 'ওয়ালেটে উত্তোলন সাবমিট দেওয়ার সাথে সাথে আপনার টাকার অংক গেমের ব্যালেন্স থেকে কর্তন করা হবে। ক্যাশআউট অনুমোদন পেতে ৫ থেকে ১৫ মিনিট সময় লাগতে পারে।'
                        : 'Your requested amount will be deducted from your gaming token immediately upon withdrawal. Admin panel will process the dispatch in 5-15 mins.'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Admin hint */}
            <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-[10px] text-slate-400 flex items-center justify-between">
              <span>{lang === 'bn' ? 'যাচাই করার পাসওয়ার্ড:' : 'Admin passcode hint:'} <strong className="text-white">1234</strong></span>
              <span className="text-[9px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded font-mono font-bold uppercase">{lang === 'bn' ? 'এডমিন পোর্টাল' : 'Admin Panel Enabled'}</span>
            </div>

          </div>

        </div>

        {/* Wallet Requests List */}
        <div className="space-y-3 pt-3 border-t border-slate-800/80 text-left">
          <h4 className="text-xs font-bold text-slate-450 text-slate-350 uppercase tracking-widest flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-500" />
            {lang === 'bn' ? 'আপনার জমা ও ক্যাশআউট অনুরোধের তালিকা ও বর্তমান স্ট্যাটাস' : 'Your Deposit & Cashout Request history'}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[160px] overflow-y-auto custom-scrollbar">
            {walletRequests.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2 text-center col-span-2">
                {lang === 'bn' ? 'কোন ওয়ালেট লেনদেন বা ডিপোজিট হিসাব পেন্ডিং/রেকর্ড নেই।' : 'No billing and manual cash requests are logged currently.'}
              </p>
            ) : (
              walletRequests.map((req) => (
                <div key={req.id} className="bg-slate-950/60 border border-slate-850 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono">
                  <div className="flex flex-col gap-1 text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-300 uppercase">{req.method}</span>
                      <span className={`text-[9px] px-1 rounded font-bold ${req.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-400 font-bold' : 'bg-red-500/10 text-red-400 font-bold'}`}>
                        {lang === 'bn' ? (req.type === 'deposit' ? 'ডিপোজিট' : 'উত্তোলন') : req.type}
                      </span>
                    </div>
                    <span className="text-slate-400 font-bold">৳{req.amount} | A/C: {req.accountNumber}</span>
                    {req.transactionId && <span className="text-[10px] text-violet-400">TrxID: {req.transactionId}</span>}
                  </div>
                  <div className="text-right flex flex-col gap-1 items-end">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      req.status === 'pending' ? 'bg-amber-500/10 text-amber-500 animate-pulse' :
                      req.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' :
                      'bg-red-500/10 text-red-500 text-red-400 bg-red-950/20'
                    }`}>
                      {lang === 'bn' 
                        ? (req.status === 'pending' ? 'অপেক্ষমাণ' : req.status === 'approved' ? 'অনুমোদিত' : 'বাতিলকৃত')
                        : req.status.toUpperCase()}
                    </span>
                    <span className="text-[9px] text-slate-500">{req.date}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
