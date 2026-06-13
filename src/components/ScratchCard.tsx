import React, { useState, useEffect, useRef } from 'react';
import { ScratchCard as ScratchCardType, Transaction } from '../types';
import { sound } from '../utils/audio';
import { Sparkles, ShoppingBag, HelpCircle, CheckCircle2, Award, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ScratchCardProps {
  balance: number;
  onBuyScratchCard: (card: ScratchCardType, cost: number) => void;
  onClaimScratchWin: (cardId: string, prize: number, tx: Transaction) => void;
  lang: 'en' | 'bn';
}

const CARDS_TEMPLATES = [
  {
    id: 'silver_luck',
    cost: 50,
    titleEnglish: '🥈 Silver Fortune Scratch',
    titleBengali: '🥈 সিলভার ফরচুন স্ক্র্যাচ',
    maxPrize: 1000,
  },
  {
    id: 'golden_jack',
    cost: 150,
    titleEnglish: '🥇 Golden VIP Super Scratch',
    titleBengali: '🥇 গোল্ডেন ভিআইপি সুপার স্ক্র্যাচ',
    maxPrize: 5000,
  }
];

export default function ScratchCard({ balance, onBuyScratchCard, onClaimScratchWin, lang }: ScratchCardProps) {
  const [activeCard, setActiveCard] = useState<ScratchCardType | null>(null);
  const [isScratching, setIsScratching] = useState(false);
  const [scratchPercent, setScratchPercent] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  const t = {
    title: lang === 'en' ? 'Lucky Scratch Cards' : 'লাকি স্ক্র্যাচ কার্ড',
    subtitle: lang === 'en' 
      ? 'Purchase a scratch card, rub the outer coat to reveal numbers, and win big prizes!'
      : 'স্ক্র্যাচ কার্ড কিনুন, আঙুল দিয়ে ঘষে সিলভার কোটটি তুলুন এবং আকর্ষণীয় ক্যাশ জিতুন!',
    balance: lang === 'en' ? 'Current Balance' : 'ব্যালেন্স',
    buyBtn: (cost: number) => lang === 'en' ? `Buy for ৳${cost}` : `৳${cost} দিয়ে কিনুন`,
    scratchInst: lang === 'en' ? 'Scratch here with mouse or finger to reveal!' : 'আঙুল বা মাউস দিয়ে এখানে ঘষুন!',
    autoScratch: lang === 'en' ? 'Auto Reveal 🪄' : 'অটো স্ক্র্যাচ করুন 🪄',
    wonMsg: (prize: number) => lang === 'en' ? `🎉 Congratulations! You won ৳${prize}!` : `🎉 অভিনন্দন! আপনি ৳${prize} জিতেছেন!`,
    lostMsg: lang === 'en' ? 'Better luck next time!' : 'পরের বার আবার চেষ্টা করুন!',
    claimReward: lang === 'en' ? 'Claim Cash Reward 🪙' : 'ক্যাশ রিওয়ার্ড সংগ্রহ করুন 🪙',
    noMoney: lang === 'en' ? 'Insufficient coins to purchase!' : 'কেনার জন্য পর্যাপ্ত ব্যালেন্স নেই!',
    revealedTitle: lang === 'en' ? 'Revealed Numbers' : 'প্রকাশিত নম্বরসমূহ',
    yourNumbers: lang === 'en' ? 'Your Numbers' : 'আপনার নম্বরসমূহ',
    winningNumbers: lang === 'en' ? 'Winning Target' : 'বিজয়ী নম্বর',
  };

  // Setup Canvas and Silver Overlay when a card is bought
  useEffect(() => {
    if (activeCard && !activeCard.scratched) {
      setTimeout(() => {
        initCanvas();
      }, 100);
    }
  }, [activeCard]);

  const initCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 300;
    canvas.height = 180;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background silver-grey gradient coating
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#94a3b8');
    grad.addColorStop(0.5, '#cbd5e1');
    grad.addColorStop(1, '#64748b');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Write text instruction inside the scratching area
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.fillText(lang === 'en' ? '✨ SCRATCH HERE ✨' : '✨ এখানে ঘষুন ✨', canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = '11px sans-serif';
    ctx.fillText(lang === 'en' ? 'Scratch 60% to reveal' : '৬০% ঘষলেই উন্মোচিত হবে', canvas.width / 2, canvas.height / 2 + 15);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 32;

    // Use destination-out to erase canvas area on dragging
    ctx.globalCompositeOperation = 'source-over';

    contextRef.current = ctx;
    setScratchPercent(0);
  };

  const handleBuyCard = (template: typeof CARDS_TEMPLATES[0]) => {
    if (balance < template.cost) {
      alert(t.noMoney);
      return;
    }
    sound.playPurchase();

    // Generate random 5 yourNumbers and 3 winningNumbers
    const revealedNumbers: number[] = [];
    while (revealedNumbers.length < 5) {
      const rand = Math.floor(Math.random() * 20) + 1;
      if (!revealedNumbers.includes(rand)) revealedNumbers.push(rand);
    }

    const winningNumbers: number[] = [];
    while (winningNumbers.length < 2) {
      const rand = Math.floor(Math.random() * 20) + 1;
      if (!winningNumbers.includes(rand)) winningNumbers.push(rand);
    }

    // Check matches to decide prize amount
    const common = revealedNumbers.filter(num => winningNumbers.includes(num));
    let prize = 0;
    if (common.length === 1) {
      prize = template.id === 'silver_luck' ? 80 : 250;
    } else if (common.length >= 2) {
      prize = template.id === 'silver_luck' ? 300 : 1500;
    }

    // Small chance for a special grand prize match
    if (Math.random() < 0.08) {
      prize += template.id === 'silver_luck' ? 500 : 3000;
    }

    const newCard: ScratchCardType = {
      id: 'SC_' + Date.now(),
      cost: template.cost,
      titleBengali: template.titleBengali,
      titleEnglish: template.titleEnglish,
      scratched: false,
      revealedNumbers,
      winningNumbers,
      prize,
      scratchPercentage: 0,
      claimed: false,
    };

    onBuyScratchCard(newCard, template.cost);
    setActiveCard(newCard);
  };

  // Scratch Drawing movements
  const getMousePos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    // Handle touch vs mouse coordinates
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const startScratch = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const pos = getMousePos(e);
    if (!pos || !contextRef.current) return;

    contextRef.current.globalCompositeOperation = 'destination-out';
    contextRef.current.beginPath();
    contextRef.current.moveTo(pos.x, pos.y);
    setIsScratching(true);
    sound.playScratch();
  };

  const drawScratch = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isScratching || !contextRef.current) return;
    e.preventDefault();
    const pos = getMousePos(e);
    if (!pos) return;

    contextRef.current.lineTo(pos.x, pos.y);
    contextRef.current.stroke();
    sound.playScratch();

    // Debounce checking scratched volume
    if (Math.random() < 0.15) {
      checkScratchPercentage();
    }
  };

  const stopScratch = () => {
    if (isScratching) {
      setIsScratching(false);
      checkScratchPercentage();
    }
  };

  const checkScratchPercentage = () => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imgData.data;
    let transparent = 0;

    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) {
        transparent++;
      }
    }

    const percent = Math.round((transparent / (pixels.length / 4)) * 100);
    setScratchPercent(percent);

    if (percent >= 55 && activeCard && !activeCard.scratched) {
      revealCardFully();
    }
  };

  const revealCardFully = () => {
    if (!activeCard) return;
    setScratchPercent(100);
    setActiveCard(prev => prev ? { ...prev, scratched: true } : null);
    if (activeCard.prize > 0) {
      sound.playBigWin();
    } else {
      sound.playClick();
    }
  };

  const handleClaimWin = () => {
    if (!activeCard) return;
    sound.playPurchase();
    const tx: Transaction = {
      id: 'SCLAIM_' + Date.now(),
      type: 'scratch_buy',
      amount: activeCard.prize,
      descriptionEnglish: `Won ৳${activeCard.prize} on Scratchcard: ${activeCard.titleEnglish}`,
      descriptionBengali: `স্ক্র্যাচকার্ড ${activeCard.titleBengali} থেকে ৳${activeCard.prize} ক্যাশব্যাক`,
      date: new Date().toLocaleTimeString(),
    };
    onClaimScratchWin(activeCard.id, activeCard.prize, tx);
    setActiveCard(null);
  };

  return (
    <div className="space-y-6" id="scratch-cards-view">
      {/* Header banner */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Zap className="text-yellow-400 w-6 h-6 animate-bounce" />
            {t.title}
          </h2>
          <p className="text-slate-400 text-sm mt-1">{t.subtitle}</p>
        </div>
        <div className="bg-slate-950 px-4 py-2 rounded-xl border border-yellow-500/30 flex items-center gap-2">
          <span className="text-slate-400 text-xs">{t.balance}:</span>
          <span className="font-mono text-yellow-400 font-bold">৳ {balance}</span>
        </div>
      </div>

      {!activeCard ? (
        /* Purchase Cards Menu */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CARDS_TEMPLATES.map(card => {
            const isSilver = card.id === 'silver_luck';
            return (
              <div
                key={card.id}
                className={`bg-slate-900/60 border rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-lg relative overflow-hidden transition hover:scale-[1.02] ${
                  isSilver ? 'border-slate-700/60' : 'border-amber-500/20'
                }`}
              >
                {/* Background flare gradient */}
                <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 ${
                  isSilver ? 'bg-slate-300' : 'bg-amber-400 animate-pulse'
                }`} />

                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-white">
                    {lang === 'en' ? card.titleEnglish : card.titleBengali}
                  </h3>
                  <div className="flex gap-2">
                    <span className="text-xs bg-slate-950 px-2 py-1 rounded text-slate-400 font-mono border border-slate-800">
                      Odds: Super Fair
                    </span>
                    <span className="text-xs bg-slate-950 px-2 py-1 rounded text-emerald-400 font-bold font-mono border border-slate-850">
                      Prizes Up To ৳{card.maxPrize}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
                  <div className="text-xs text-slate-400">
                    Price: <span className="text-amber-500 font-mono font-bold">৳ {card.cost}</span>
                  </div>
                  <button
                    onClick={() => handleBuyCard(card)}
                    disabled={balance < card.cost}
                    className={`py-2 px-5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow ${
                      isSilver 
                        ? 'bg-slate-100 hover:bg-slate-50 text-slate-950'
                        : 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:opacity-90 text-slate-950'
                    } disabled:opacity-30 disabled:cursor-not-allowed`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    {t.buyBtn(card.cost)}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Scratching Gameplay Area */
        <div className="bg-slate-900/70 border border-slate-800 p-6 rounded-3xl max-w-xl mx-auto shadow-2xl flex flex-col items-center space-y-6">
          <div className="text-center">
            <span className="bg-amber-500/10 text-amber-500 text-xs px-3 py-1 rounded-full font-bold border border-amber-500/20 uppercase tracking-widest">
              Active Play
            </span>
            <h3 className="text-lg font-bold text-white mt-1">
              {lang === 'en' ? activeCard.titleEnglish : activeCard.titleBengali}
            </h3>
          </div>

          <div className="relative w-[300px] h-[180px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center">
            {/* Background Content - The Secret Prizes Reveal */}
            <div className="absolute inset-0 p-4 flex flex-col justify-between items-center bg-slate-950">
              <div className="w-full space-y-4">
                {/* Winning Numbers Row */}
                <div className="text-center">
                  <span className="text-[10px] text-slate-400 font-bold block mb-1 uppercase tracking-wider">{t.winningNumbers}</span>
                  <div className="flex justify-center gap-2">
                    {activeCard.winningNumbers.map(n => (
                      <span key={n} className="w-7 h-7 rounded bg-amber-500 text-slate-950 font-mono font-black flex items-center justify-center text-xs shadow-inner">
                        {n}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Player Numbers Row */}
                <div className="text-center pt-2">
                  <span className="text-[10px] text-slate-400 font-bold block mb-1 uppercase tracking-wider">{t.yourNumbers}</span>
                  <div className="flex justify-center gap-2">
                    {activeCard.revealedNumbers.map(n => {
                      const isMatch = activeCard.winningNumbers.includes(n);
                      return (
                        <div key={n} className="relative">
                          <span className={`w-8 h-8 rounded-lg font-mono text-xs flex items-center justify-center font-bold border ${
                            isMatch
                              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 scale-105'
                              : 'bg-slate-900 text-slate-500 border-slate-800'
                          }`}>
                            {n}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Revealed win tag */}
              {scratchPercent >= 55 && (
                <div className="text-center">
                  {activeCard.prize > 0 ? (
                    <div className="text-xs text-emerald-400 font-black animate-bounce">
                      {t.wonMsg(activeCard.prize)}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500 font-semibold">{t.lostMsg}</div>
                  )}
                </div>
              )}
            </div>

            {/* Canvas overlay covering the prizes */}
            {scratchPercent < 100 && (
              <canvas
                ref={canvasRef}
                onMouseDown={startScratch}
                onMouseMove={drawScratch}
                onMouseUp={stopScratch}
                onMouseLeave={stopScratch}
                onTouchStart={startScratch}
                onTouchMove={drawScratch}
                onTouchEnd={stopScratch}
                className="absolute inset-0 cursor-crosshair touch-none z-10"
              />
            )}
          </div>

          <div className="text-center space-y-4 w-full">
            <span className="text-xs text-slate-500 font-mono">
              {scratchPercent < 100 ? `${scratchPercent}% Scratched` : 'Revealed!'}
            </span>

            {scratchPercent < 100 && (
              <button
                onClick={revealCardFully}
                className="w-full sm:w-auto px-5 py-2 bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 rounded-xl text-xs font-semibold text-indigo-200 transition"
              >
                {t.autoScratch}
              </button>
            )}

            {scratchPercent >= 100 && (
              <button
                onClick={handleClaimWin}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center gap-2 scale-105"
              >
                <Award className="w-4 h-4" />
                {t.claimReward}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
