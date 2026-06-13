import React, { useState, useEffect } from 'react';
import { WalletRequest } from '../types';
import { sound } from '../utils/audio';
import { 
  ShieldCheck, 
  Key, 
  Coins, 
  Plus, 
  Trash2, 
  Target, 
  RefreshCw, 
  Unlock, 
  X, 
  Sliders, 
  Check, 
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Inbox,
  Users,
  Wifi,
  Laptop
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminPanelProps {
  balance: number;
  ticketsLength: number;
  forcedNumbers: number[] | null;
  walletRequests?: WalletRequest[];
  adminOnlineCount?: number;
  onUpdateOnlineCount?: (count: number) => void;
  onApproveWalletRequest?: (id: string) => void;
  onRejectWalletRequest?: (id: string) => void;
  onUpdateBalance: (newBalance: number) => void;
  onSetForcedNumbers: (numbers: number[] | null) => void;
  lang: 'en' | 'bn';
  onClose: () => void;
}

export default function AdminPanel({
  balance,
  ticketsLength,
  forcedNumbers,
  walletRequests = [],
  adminOnlineCount = 142,
  onUpdateOnlineCount,
  onApproveWalletRequest,
  onRejectWalletRequest,
  onUpdateBalance,
  onSetForcedNumbers,
  lang,
  onClose
}: AdminPanelProps) {
  const [passcode, setPasscode] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // States inside admin
  const [customCoins, setCustomCoins] = useState('5000');
  const [selectedNums, setSelectedNums] = useState<number[]>(forcedNumbers || []);
  const [sessionOnlineCountInput, setSessionOnlineCountInput] = useState(adminOnlineCount.toString());

  interface SimulatedUser {
    id: string;
    phone: string;
    location: string;
    action: string;
    device: string;
    status: 'online' | 'idle';
  }

  const CITIES = [
    { bn: 'ঢাকা', en: 'Dhaka' },
    { bn: 'চট্টগ্রাম', en: 'Chattogram' },
    { bn: 'সিলেট', en: 'Sylhet' },
    { bn: 'খুলনা', en: 'Khulna' },
    { bn: 'রাজশাহী', en: 'Rajshahi' },
    { bn: 'বরিশাল', en: 'Barishal' },
    { bn: 'রংপুর', en: 'Rangpur' },
    { bn: 'কুমিল্লা', en: 'Cumilla' },
    { bn: 'গাজীপুর', en: 'Gazipur' },
  ];

  const ACTIONS = [
    { bn: 'লটারি টিকিট সিলেক্ট করছে 🎫', en: 'Choosing lottery numbers 🎫' },
    { bn: 'স্ক্র্যাচকার্ড ঘষছে 🪙', en: 'Scratching card prize 🪙' },
    { bn: 'বিকাশ ডিপোজিটের রশিদ সাবমিট করছে', en: 'Submitting bKash deposit slip' },
    { bn: 'উত্তোলন ক্যাশআউট ফর্ম পূরণ করছে 💸', en: 'Filling withdrawal form 💸' },
    { bn: 'লাইভ ড্র এর ড্রয়িং দেখছে 🎰', en: 'Watching live drawing 🎰' },
    { bn: 'কয়েন উপহার ক্লেইম করছে', en: 'Claiming daily coins grant' },
    { bn: 'টিকেট স্টোর ব্রাউজ করছে', en: 'Browsing Ticket Store' },
  ];

  const DEVICES = ['Android SDK-33', 'iOS App v1.4', 'Redmi Note 12', 'Samsung Galaxy A54', 'Vivo Y36', 'Chrome Mobile', 'Safari iOS'];
  const OPERATORS = ['017', '019', '018', '015', '016', '013'];

  const [onlineUsers, setOnlineUsers] = useState<SimulatedUser[]>([]);

  // Generate simulated active users on mount
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const generateUser = (): SimulatedUser => {
      const op = OPERATORS[Math.floor(Math.random() * OPERATORS.length)];
      const suffix = Math.floor(1000 + Math.random() * 9000).toString();
      const city = CITIES[Math.floor(Math.random() * CITIES.length)];
      const action = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
      const dev = DEVICES[Math.floor(Math.random() * DEVICES.length)];
      return {
        id: 'SIM_USER_' + Math.random().toString(36).substring(2, 9),
        phone: `${op}***${suffix}`,
        location: lang === 'bn' ? city.bn : city.en,
        action: lang === 'bn' ? action.bn : action.en,
        device: dev,
        status: Math.random() > 0.25 ? 'online' : 'idle',
      };
    };

    // Initial 6 users
    const initialUsers = Array.from({ length: 6 }).map(() => generateUser());
    setOnlineUsers(initialUsers);

    // Swap actions or users dynamically to feel real-time
    const interval = setInterval(() => {
      setOnlineUsers(prev => {
        const next = [...prev];
        if (next.length === 0) return next;
        const indexToUpdate = Math.floor(Math.random() * next.length);
        
        if (Math.random() > 0.4) {
          // Update action of an existing user
          const randomAction = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
          next[indexToUpdate] = {
            ...next[indexToUpdate],
            action: lang === 'bn' ? randomAction.bn : randomAction.en,
            status: Math.random() > 0.15 ? 'online' : 'idle',
          };
        } else {
          // Replace user entirely with a new login
          next[indexToUpdate] = generateUser();
        }
        return next;
      });
    }, 3800);

    return () => clearInterval(interval);
  }, [isAuthenticated, lang]);

  const t = {
    header: lang === 'en' ? 'Admin Portal Direct Access' : 'এডমিন পোর্টাল অ্যাক্সেস',
    authTitle: lang === 'en' ? 'Administrative Entry required' : 'এডমিন পাসওয়ার্ড লক',
    authHint: lang === 'en' ? 'Password hint: 1234 or admin' : 'পাসওয়ার্ড সংকেত: 1234 অথবা admin',
    passLabel: lang === 'en' ? 'Enter Passcode:' : 'এডমিন পাসওয়ার্ড দিন:',
    unlockBtn: lang === 'en' ? 'Authorize Engine ⚡' : 'প্যানেল আনলক করুন ⚡',
    invalidPass: lang === 'en' ? 'Incorrect Passcode. Try 1234.' : 'ভুল পাসওয়ার্ড। ১২৩৪ দিয়ে ট্রাই করুন।',
    
    // Authenticated texts
    adminControl: lang === 'en' ? 'Draw Manipulator & Coin Spawner' : 'ড্র নিয়ন্ত্রণ ও কয়েন অ্যাড করা',
    coinActions: lang === 'en' ? '1. Bank Spawner (Add Coins)' : '১. ব্যালেন্স স্পনার (কয়েন যোগ)',
    coinAddSuccess: lang === 'en' ? 'Coins successfully injected!' : 'সফলভাবে কয়েন যুক্ত করা হয়েছে!',
    customAmount: lang === 'en' ? 'Custom Amount' : 'কাস্টম পরিমাণ',
    spawnBtn: lang === 'en' ? 'Spawn Coins' : 'কয়েন তৈরি করুন',
    quickSpawn1k: lang === 'en' ? '+1,000 Coins ৳' : '+১,০০০ কয়েন ৳',
    quickSpawn5k: lang === 'en' ? '+5,000 Coins ৳' : '+৫,০০০ কয়েন ৳',
    quickSpawn50k: lang === 'en' ? '+50,000 Coins ৳' : '+৫০,০০০ কয়েন ৳',
    
    rigDraw: lang === 'en' ? '2. Rigged Draw Mode (Force Winning Numbers)' : '২. বিজয়ী নম্বর কন্ট্রোল প্যানেল (রিগড মোড)',
    rigSubtitle: lang === 'en'
      ? 'Choose exactly 5 winning numbers. Next draw machinery will draw these exact balls.'
      : 'ঠিক ৫টি বিজয়ী নম্বর সিলেক্ট করুন। পরবর্তী লাইভ ড্রতে এই নম্বরগুলোই উঠবে।',
    numbersSelected: lang === 'en' ? 'Selected Target Numbers' : 'টার্গেট করা নম্বর',
    clearRig: lang === 'en' ? 'Deactivate Rig Mode (Random Draw)' : 'রিগড মোড বন্ধ করুন (স্বাভাবিক ড্র)',
    saveRig: lang === 'en' ? 'Apply Winning Numbers' : 'বিজয়ী নম্বর কার্যকর করুন',
    systemAlert: lang === 'en' ? 'System Telemetry Status' : 'এমুলেটর লাইভ ডাটা ওভারভিউ',
    activeTickets: lang === 'en' ? 'Active Non-drawn Tickets' : 'সক্রিয় কেনা টিকিট সংখ্যা',
    currentCash: lang === 'en' ? 'Outstanding User Balance' : 'ইউজারের বর্তমান ব্যালেন্স',
    close: lang === 'en' ? 'Exit Portal' : 'পোর্টাল থেকে বিদায়',
    exactlyFive: lang === 'en' ? 'Pick exactly 5 numbers for the rig mode' : 'রিগড মোড চালু করতে ৫টি নম্বর সিলেক্ট করুন',
    successRigMsg: lang === 'en' ? 'Draw rig numbers updated successfully!' : 'বিজয়ী নম্বর সফলভাবে সেট করা হয়েছে!',
    dangerRigActive: lang === 'en' ? '⚠️ RIG MODE ACTIVE - Live Draw will output:' : '⚠️ রিগ মোড চালু আছে - ড্রতে উঠবে:',
    randomActive: lang === 'en' ? '🟢 Random Mode Active - Fair draws' : '🟢 ড্র স্বাভাবিক আছে - র্যান্ডম ড্র হবে'
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    if (passcode === '1234' || passcode.toLowerCase() === 'admin') {
      setIsAuthenticated(true);
      setErrorMsg('');
      sound.playBigWin();
    } else {
      setErrorMsg(t.invalidPass);
      sound.playTick(120);
    }
  };

  const handleSpawn = (amountToAdd: number) => {
    sound.playPurchase();
    onUpdateBalance(balance + amountToAdd);
    alert(t.coinAddSuccess);
  };

  const handleCustomSpawn = () => {
    const amt = parseInt(customCoins);
    if (!isNaN(amt) && amt > 0) {
      handleSpawn(amt);
    }
  };

  const selectNum = (num: number) => {
    sound.playClick();
    if (selectedNums.includes(num)) {
      setSelectedNums(prev => prev.filter(n => n !== num));
    } else {
      if (selectedNums.length < 5) {
        setSelectedNums(prev => [...prev, num].sort((a, b) => a - b));
      }
    }
  };

  const saveRiggedNumbers = () => {
    if (selectedNums.length !== 5) {
      alert(t.exactlyFive);
      return;
    }
    sound.playPurchase();
    onSetForcedNumbers(selectedNums);
    alert(t.successRigMsg);
  };

  const clearRiggedNumbers = () => {
    sound.playClick();
    setSelectedNums([]);
    onSetForcedNumbers(null);
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur border border-slate-700/80 p-6 rounded-3xl max-w-2xl mx-auto shadow-2xl relative overflow-hidden" id="admin-panel-portal">
      {/* Absolute Header close button */}
      <button 
        onClick={() => { sound.playClick(); onClose(); }} 
        className="absolute top-4 right-4 p-2 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full border border-slate-800 transition"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-2 border-b border-slate-800 pb-4 mb-6">
        <ShieldCheck className="text-amber-500 w-8 h-8 animate-pulse" />
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-wide">
            {t.header}
          </h2>
          <span className="text-[10px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded font-mono font-bold tracking-widest uppercase">
            Supervisor Mode
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          /* Authentication Gate Screen */
          <motion.div
            key="login"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-6 max-w-sm mx-auto py-8 text-center"
          >
            <div className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center mx-auto text-amber-500 shadow-md">
              <Key className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-1">
              <h3 className="text-md font-bold text-slate-200">{t.authTitle}</h3>
              <p className="text-xs text-indigo-400 font-medium bg-indigo-505 bg-indigo-500/5 px-2 py-1 rounded inline-block">
                {t.authHint}
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1 text-left">
                <label className="text-xs text-slate-400 font-bold block">{t.passLabel}</label>
                <input
                  type="password"
                  placeholder="••••"
                  value={passcode}
                  onChange={e => setPasscode(e.target.value)}
                  className="w-full text-center py-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xl tracking-widest text-amber-500 focus:outline-none focus:border-amber-500 transition"
                  required
                  autoFocus
                />
              </div>

              {errorMsg && (
                <div className="text-xs text-red-400 bg-red-950/20 border border-red-900/40 p-2.5 rounded-lg flex items-center gap-1.5 justify-center">
                  <AlertCircle className="w-4 h-4" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-bold rounded-xl text-sm shadow hover:opacity-90 active:scale-95 transition"
              >
                {t.unlockBtn}
              </button>
            </form>
          </motion.div>
        ) : (
          /* Main Admin Control Panel */
          <motion.div
            key="dashboard"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
          >
            {/* Telemetry Status Bar */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-bold">{t.currentCash}</span>
                <span className="text-md font-mono text-amber-500 font-bold">৳ {balance}</span>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-bold">{t.activeTickets}</span>
                <span className="text-md font-mono text-indigo-400 font-bold">{ticketsLength} Tickets</span>
              </div>
              <div className="col-span-2 md:col-span-1 space-y-0.5 border-t border-slate-800 md:border-t-0 md:border-l md:pl-4 pt-2 md:pt-0">
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">Rig Status</span>
                {forcedNumbers ? (
                  <span className="text-xs text-red-400 font-bold flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 animate-pulse" /> Rig Active
                  </span>
                ) : (
                  <span className="text-xs text-emerald-400 font-bold flex items-center gap-0.5">
                    ● Random Active
                  </span>
                )}
              </div>
            </div>

            {/* Spawn Coins Section */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1">
                <Coins className="text-amber-500 w-4 h-4" />
                {t.coinActions}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <button
                  onClick={() => handleSpawn(1000)}
                  className="py-2.5 px-3 bg-slate-950 border border-slate-800 hover:border-amber-500/30 text-slate-300 font-mono text-xs font-semibold rounded-xl text-center transition"
                >
                  {t.quickSpawn1k}
                </button>
                <button
                  onClick={() => handleSpawn(5000)}
                  className="py-2.5 px-3 bg-slate-950 border border-slate-800 hover:border-amber-500/30 text-slate-300 font-mono text-xs font-semibold rounded-xl text-center transition"
                >
                  {t.quickSpawn5k}
                </button>
                <button
                  onClick={() => handleSpawn(50000)}
                  className="py-2.5 px-3 bg-slate-950 border border-slate-800 hover:border-amber-500/30 text-slate-300 font-mono text-xs font-semibold rounded-xl text-center transition"
                >
                  {t.quickSpawn50k}
                </button>
                {/* Custom spawn slot */}
                <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 justify-between">
                  <input
                    type="number"
                    value={customCoins}
                    onChange={e => setCustomCoins(e.target.value)}
                    className="w-16 bg-transparent text-center font-mono text-xs text-slate-300 focus:outline-none"
                    placeholder="Amt"
                  />
                  <button
                    onClick={handleCustomSpawn}
                    className="bg-amber-500 text-slate-950 p-2 rounded-lg text-xs font-bold transition hover:bg-amber-400"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Rigged Draws Setup */}
            <div className="space-y-4 pt-4 border-t border-slate-800/80">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <Target className="text-red-500 w-4 h-4" />
                {t.rigDraw}
              </h4>
              <p className="text-xs text-slate-400">{t.rigSubtitle}</p>

              {/* Status Indicator */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                {forcedNumbers ? (
                  <div className="space-y-2">
                    <div className="text-xs text-red-400 font-bold flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5" />
                      {t.dangerRigActive}
                    </div>
                    <div className="flex gap-1.5">
                      {forcedNumbers.map((n, i) => (
                        <span key={i} className="px-2.5 py-1 bg-red-950/40 text-red-400 border border-red-900/40 font-mono text-xs rounded-lg font-black font-mono">
                          {n}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                    <span>{t.randomActive}</span>
                  </div>
                )}
              </div>

              {/* Visual Number Selection Grid */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400 font-bold">{t.numbersSelected} ({selectedNums.length}/5):</span>
                  <div className="flex gap-2 font-mono">
                    {selectedNums.map(n => (
                      <span key={n} className="w-6 h-6 rounded bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center">
                        {n}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-9 gap-1.5 p-3 bg-slate-950/80 border border-slate-850 rounded-2xl max-h-[140px] overflow-y-auto custom-scrollbar">
                  {Array.from({ length: 36 }).map((_, idx) => {
                    const num = idx + 1;
                    const isSel = selectedNums.includes(num);
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => selectNum(num)}
                        disabled={!isSel && selectedNums.length >= 5}
                        className={`h-8 text-xs font-mono font-bold rounded-lg transition duration-75 flex items-center justify-center border ${
                          isSel
                            ? 'bg-red-500 text-slate-950 border-red-400 font-black'
                            : 'bg-slate-900 text-slate-400 border-slate-800/80 hover:border-red-500/50 disabled:opacity-20'
                        }`}
                      >
                        {num}
                      </button>
                    );
                  })}
                </div>

                {/* Submissions Action Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={clearRiggedNumbers}
                    className="py-2.5 px-3 bg-slate-950 hover:bg-slate-900 text-slate-400 border border-slate-800 rounded-xl text-xs font-semibold transition"
                  >
                    {t.clearRig}
                  </button>
                  <button
                    onClick={saveRiggedNumbers}
                    disabled={selectedNums.length !== 5}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      selectedNums.length === 5
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <Check className="w-4 h-4" />
                    {t.saveRig}
                  </button>
                </div>
              </div>
            </div>

            {/* Wallet Request Approvals Section */}
            <div className="space-y-4 pt-4 border-t border-slate-800/80">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <Sliders className="text-violet-400 w-4 h-4" />
                {lang === 'bn' ? '৩. মোবাইল ব্যাংকিং ট্রানজেকশন (বিকাশ, নগদ, রকেট)' : '3. Mobile Banking Transaction Approvals'}
              </h4>
              <p className="text-xs text-slate-400">
                {lang === 'bn' 
                  ? 'ইউজারদের পাঠানো ডিপোজিট ও উত্তোলন অনুরোধসমূহ এখানে লাইভ আসবে। অনুমোদন করলেই ইউজারের বায়ালেস চার্জ হবে।' 
                  : 'Deposit and withdrawal requests sent by users are managed here. Approving adds/deducts user balance.'}
              </p>

              <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar">
                {walletRequests.length === 0 ? (
                  <div className="py-8 bg-slate-950/40 border border-slate-850 rounded-2xl flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
                    <Inbox className="w-8 h-8 text-slate-600 animate-pulse" />
                    <span>{lang === 'bn' ? 'কোন ট্রানজেকশন অনুরোধ পেন্ডিং নাই' : 'No transactional requests found'}</span>
                  </div>
                ) : (
                  walletRequests.map((req) => {
                    const isPending = req.status === 'pending';
                    const isDeposit = req.type === 'deposit';
                    return (
                      <div key={req.id} className="bg-slate-950 border border-slate-850 p-3 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              req.method === 'bkash' ? 'bg-pink-500/20 text-pink-400' :
                              req.method === 'nagad' ? 'bg-orange-500/20 text-orange-400' :
                              'bg-indigo-500/20 text-indigo-400'
                            } uppercase font-mono`}>
                              {req.method}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isDeposit ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                            } uppercase`}>
                              {lang === 'bn' ? (isDeposit ? 'ডিপোজিট' : 'উত্তোলন') : req.type}
                            </span>
                          </div>
                          
                          <div className="font-mono text-slate-300">
                            <strong>{lang === 'bn' ? 'পরিমাণ:' : 'Amount:'}</strong> ৳{req.amount} | &nbsp;
                            <strong>{lang === 'bn' ? 'নম্বর:' : 'A/C Number:'}</strong> <span className="text-amber-500 font-bold">{req.accountNumber}</span>
                          </div>

                          {req.transactionId && (
                            <div className="font-mono text-[11px] text-slate-400">
                              <strong>TrxID:</strong> <span className="text-cyan-400 font-bold">{req.transactionId}</span>
                            </div>
                          )}

                          <div className="text-[10px] text-slate-500">
                            {req.date}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {isPending ? (
                            <div className="flex gap-2">
                              <button
                                onClick={() => onRejectWalletRequest && onRejectWalletRequest(req.id)}
                                className="px-2 py-1 bg-red-950/50 hover:bg-red-900 border border-red-800/40 text-red-400 text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition"
                              >
                                <XCircle className="w-3 h-3" />
                                {lang === 'bn' ? 'বাতিল' : 'Reject'}
                              </button>
                              <button
                                onClick={() => onApproveWalletRequest && onApproveWalletRequest(req.id)}
                                className="px-2 py-1 bg-emerald-950/50 hover:bg-emerald-900 border border-emerald-800/40 text-emerald-400 text-[10px] font-bold rounded-lg flex items-center gap-1 cursor-pointer transition"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                {lang === 'bn' ? 'নিশ্চিত করুন' : 'Approve'}
                              </button>
                            </div>
                          ) : (
                            <span className={`px-2 py-1 rounded-lg font-mono font-bold uppercase text-[10px] ${
                              req.status === 'approved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'
                            } border`}>
                              {req.status === 'approved' ? (lang === 'bn' ? 'অনুমোদিত' : 'Approved') : (lang === 'bn' ? 'বাতিলকৃত' : 'Rejected')}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Live Online Users Traffic Control Section */}
            <div className="space-y-4 pt-4 border-t border-slate-800/80">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <Users className="text-cyan-400 w-4 h-4 animate-pulse" />
                {lang === 'bn' ? '৪. অ্যাপ ট্রাফিক ও সক্রিয় ব্যবহারকারী বিবরণ' : '4. Live App Traffic & Connected Sessions'}
              </h4>
              <p className="text-xs text-slate-400">
                {lang === 'bn' 
                  ? 'বর্তমানে কতজন ইউজার অ্যাক্টিভ আছে তা দেখতে পারবেন ও কাস্টমাইজ করতে পারবেন। এটি মূল ইউজার স্ক্রিনে রিয়েল-টাইম রিফ্লেক্ট হবে।' 
                  : 'Monitor and adjust the active users. Changes immediately reflect on the user interface in real-time.'}
              </p>

              {/* Online Adjuster Controls */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2.5 w-2.5 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-bold font-mono text-slate-300 select-all">
                      {lang === 'bn' ? `চলতি অনলাইন ইউজার: ${adminOnlineCount} জন` : `Current Active Users: ${adminOnlineCount}`}
                    </span>
                  </div>

                  {/* Multi-preset levels */}
                  <div className="flex gap-1">
                    {[
                      { level: 'low', label: lang === 'bn' ? 'কম' : 'Low', count: 18 },
                      { level: 'medium', label: lang === 'bn' ? 'মাঝারি' : 'Medium', count: 85 },
                      { level: 'high', label: lang === 'bn' ? 'উচ্চ' : 'High', count: 320 }
                    ].map((cfg) => (
                      <button
                        key={cfg.level}
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setSessionOnlineCountInput(cfg.count.toString());
                          if (onUpdateOnlineCount) onUpdateOnlineCount(cfg.count);
                        }}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition cursor-pointer ${
                          adminOnlineCount === cfg.count
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                            : 'bg-slate-900 text-slate-400 border border-slate-800 hover:border-slate-750'
                        }`}
                      >
                        {cfg.label} ({cfg.count})
                      </button>
                    ))}
                  </div>
                </div>

                {/* Direct Custom input */}
                <div className="flex gap-2 items-center pt-1">
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {lang === 'bn' ? 'ইউজার সংখ্যা সেট করুন:' : 'Set exact user count:'}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    placeholder="150"
                    value={sessionOnlineCountInput}
                    onChange={(e) => setSessionOnlineCountInput(e.target.value)}
                    className="bg-slate-900 border border-slate-800 px-2 py-1.5 rounded-lg text-xs text-white text-center font-mono focus:outline-none w-20"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const countVal = parseInt(sessionOnlineCountInput);
                      if (!isNaN(countVal) && countVal >= 1) {
                        sound.playPurchase();
                        if (onUpdateOnlineCount) onUpdateOnlineCount(countVal);
                      }
                    }}
                    className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-indigo-500 hover:opacity-90 transition rounded-lg text-xs font-black text-slate-950 cursor-pointer"
                  >
                    {lang === 'bn' ? 'কমিট করুন' : 'Apply Traffic'}
                  </button>
                </div>
              </div>

              {/* Online Live sessions list */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-extrabold flex items-center gap-1">
                  <Wifi className="w-3 h-3 text-cyan-400 shrink-0" />
                  {lang === 'bn' ? 'অনলাইন ডিভাইস ট্র্যাকিং ফিড (লাইভ)' : 'Active Devices Network Feed (Live)'}
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto custom-scrollbar">
                  {onlineUsers.map((user) => (
                    <div key={user.id} className="bg-slate-950/80 border border-slate-850 p-2.5 rounded-xl flex items-center justify-between text-[11px] font-mono leading-tight">
                      <div className="space-y-1 text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                          <span className="text-slate-350 font-bold select-all">{user.phone}</span>
                          <span className="text-[9px] bg-slate-900 text-slate-400 px-1 rounded font-normal">
                            {user.location}
                          </span>
                        </div>
                        <div className="text-[10px] text-cyan-400">
                          {user.action}
                        </div>
                      </div>

                      <div className="text-right text-[10px] text-slate-500 flex flex-col items-end gap-0.5 shrink-0">
                        <span className="flex items-center gap-0.5 whitespace-nowrap">
                          <Laptop className="w-2.5 h-2.5 text-slate-600" />
                          {user.device}
                        </span>
                        <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1 rounded uppercase font-bold">
                          {lang === 'bn' ? 'সক্রিয়' : 'Online'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Close session button */}
            <div className="pt-6 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => { sound.playClick(); onClose(); }}
                className="py-2 px-5 bg-slate-950 border border-slate-800 hover:bg-slate-900 text-slate-300 font-bold rounded-xl text-xs transition"
              >
                {t.close}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
