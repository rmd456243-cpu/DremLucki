import React, { useState, useEffect, useRef } from 'react';
import { Ticket, Draw, Transaction } from '../types';
import { sound } from '../utils/audio';
import { Play, RotateCcw, AlertTriangle, Trophy, Gift, ArrowRight, Hourglass, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveDrawProps {
  undrawnTickets: Ticket[];
  onDrawComplete: (winningNumbers: number[], totalPrize: number, matchedTickets: Ticket[], newTransactions: Transaction[]) => void;
  lang: 'en' | 'bn';
  forcedNumbers: number[] | null;
  onClearForcedNumbers: () => void;
}

const JACKPOT_BASE = 150000;
const PRIZE_POOL = {
  5: 150000, // Match 5 (Jackpot)
  4: 12000,  // Match 4
  3: 1500,   // Match 3
  2: 150,    // Match 2
  1: 15,     // Match 1
};

export default function LiveDraw({ undrawnTickets, onDrawComplete, lang, forcedNumbers, onClearForcedNumbers }: LiveDrawProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [drawProgress, setDrawProgress] = useState<'idle' | 'spinning' | 'revealing' | 'done'>('idle');
  const [currentDrawBalls, setCurrentDrawBalls] = useState<number[]>([]);
  const [currentBouncingPool, setCurrentBouncingPool] = useState<number[]>([]);
  const [matchedResults, setMatchedResults] = useState<Ticket[]>([]);
  const [summaryPrize, setSummaryPrize] = useState(0);

  const t = {
    title: lang === 'en' ? 'Live Draw Machine' : 'লাইভ ড্র মেশিন',
    subtitle: lang === 'en' 
      ? 'Start the live machine to draw 5 winning numbers.'
      : '৫টি বিজয়ী নম্বর তুলতে লাইভ মেশিনটি চালু করুন।',
    readyToDraw: lang === 'en' ? 'Tickets ready for draw!' : 'টিকিট ড্রয়ের জন্য প্রস্তুত!',
    noTickets: lang === 'en' ? 'You have no tickets bought for this draw. Go to Ticket Store!' : 'এই ড্রয়ের জন্য কেনা কোনো টিকিট নেই। অনুগ্রহ করে টিকিট কিনুন!',
    startBtn: lang === 'en' ? 'Start Lucky Draw! 🎰' : 'লাকি ড্র শুরু করুন! 🎰',
    drawingText: lang === 'en' ? 'Drawing Balls...' : 'নম্বর তোলা হচ্ছে...',
    congrats: lang === 'en' ? 'Result Summary' : 'ফলাফলের বিবরণী',
    youWon: lang === 'en' ? 'Total Won' : 'মোট বিজয়ী প্রাইজ',
    matched: lang === 'en' ? 'Matched' : 'ম্যাচ করেছে',
    noMatches: lang === 'en' ? 'No matches this time. Better luck next draw!' : 'এইবার কোনো টিকিট ম্যাচ করেনি। পরের বার আবার চেষ্টা করুন!',
    allResultsDone: lang === 'en' ? 'Press complete to claim rewards and update history.' : 'পুরস্কার সংগ্রহ করতে এবং ব্যালেন্স যোগ করতে সম্পন্ন বোতামে চাপুন।',
    btnComplete: lang === 'en' ? 'Claim & Finalize' : 'ক্লেইম এবং সম্পন্ন করুন',
    scratchHint: lang === 'en' ? 'Try Scratch Cards too while waiting!' : 'অপেক্ষা করার সময় স্ক্র্যাচ কার্ডও খেলতে পারেন!',
    matchCountText: (count: number) => lang === 'en' ? `Match ${count}` : `${count}টি মিল`,
  };

  // Generate a mock pool of numbers that shuffle rapidly for a visual bouncing effect
  useEffect(() => {
    if (isPlaying && drawProgress === 'spinning') {
      const interval = setInterval(() => {
        const pool: number[] = [];
        while (pool.length < 15) {
          const rand = Math.floor(Math.random() * 36) + 1;
          if (!pool.includes(rand)) pool.push(rand);
        }
        setCurrentBouncingPool(pool);
        sound.playTick(240); // Soft mechanical tick sound
      }, 90);
      return () => clearInterval(interval);
    }
  }, [isPlaying, drawProgress]);

  const startDrawSequence = async () => {
    if (undrawnTickets.length === 0) {
      alert(t.noTickets);
      return;
    }
    sound.playClick();
    setIsPlaying(true);
    setDrawProgress('spinning');
    setCurrentDrawBalls([]);
    setMatchedResults([]);
    setSummaryPrize(0);

    // Sequence to draw 1 ball at a time every 1.8 seconds with ticking effects
    const drawPool: number[] = [];
    for (let index = 0; index < 5; index++) {
      await new Promise(resolve => setTimeout(resolve, 1600));
      let nextBall;
      if (forcedNumbers && forcedNumbers.length === 5 && forcedNumbers[index] !== undefined) {
        nextBall = forcedNumbers[index];
      } else {
        nextBall = Math.floor(Math.random() * 36) + 1;
        while (drawPool.includes(nextBall)) {
          nextBall = Math.floor(Math.random() * 36) + 1;
        }
      }
      drawPool.push(nextBall);
      setCurrentDrawBalls([...drawPool]);
      sound.playTick(500 + index * 100); // Gradual higher pitches
    }

    setDrawProgress('revealing');
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Calculate outcomes!
    let totalPrize = 0;
    const finalTickets = undrawnTickets.map(ticket => {
      let matches = ticket.numbers.filter(n => drawPool.includes(n)).length;
      let won = 0;
      if (matches === 1) won = PRIZE_POOL[1];
      else if (matches === 2) won = PRIZE_POOL[2];
      else if (matches === 3) won = PRIZE_POOL[3];
      else if (matches === 4) won = PRIZE_POOL[4];
      else if (matches === 5) won = PRIZE_POOL[5];

      totalPrize += won;
      return {
        ...ticket,
        checked: true,
        isWinner: won > 0,
        matchedCount: matches,
        prizeWon: won,
      };
    });

    setMatchedResults(finalTickets);
    setSummaryPrize(totalPrize);

    if (totalPrize > 500) {
      sound.playBigWin();
    } else if (totalPrize > 0) {
      sound.playMatch();
    }
    setDrawProgress('done');
  };

  const handleFinishAndClaim = () => {
    sound.playPurchase();
    // Build Transactions list
    const newTxList: Transaction[] = [];
    if (summaryPrize > 0) {
      newTxList.push({
        id: 'LWIN_' + Date.now(),
        type: 'win_prize',
        amount: summaryPrize,
        descriptionEnglish: `Won ৳${summaryPrize} in Lottery Draw`,
        descriptionBengali: `লটারি ড্র-তে ৩কয়েন বা ৳ ${summaryPrize} জিতেছেন`,
        date: new Date().toLocaleTimeString(),
      });
    }

    onDrawComplete(currentDrawBalls, summaryPrize, matchedResults, newTxList);
    onClearForcedNumbers();

    // Reset interface
    setIsPlaying(false);
    setDrawProgress('idle');
    setCurrentDrawBalls([]);
    setMatchedResults([]);
    setSummaryPrize(0);
  };

  return (
    <div className="space-y-6" id="live-draw-component">
      {/* Title */}
      <div className="text-center max-w-lg mx-auto">
        <h2 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
          <Trophy className="text-amber-500 w-7 h-7" />
          {t.title}
        </h2>
        <p className="text-slate-400 text-sm mt-1">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Play/Extraction Arena */}
        <div className="md:col-span-7 bg-slate-900/60 border border-slate-800 p-6 rounded-3xl flex flex-col items-center justify-center min-h-[380px] shadow-xl relative overflow-hidden">
          {/* Glass background decoration */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          {drawProgress === 'idle' && (
            <div className="text-center space-y-6 z-10 py-8">
              {undrawnTickets.length > 0 ? (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/15 text-emerald-400 text-xs font-semibold rounded-full border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {undrawnTickets.length} {t.readyToDraw}
                  </div>
                  <div className="flex justify-center gap-2">
                    {undrawnTickets.slice(0, 5).map((tk, idx) => (
                      <span key={idx} className="w-8 h-8 rounded-full border border-slate-700 bg-slate-950 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                        #{idx+1}
                      </span>
                    ))}
                    {undrawnTickets.length > 5 && (
                      <span className="w-8 h-8 rounded-full border border-slate-700 bg-slate-950 flex items-center justify-center text-[10px] text-slate-400 font-mono">
                        +{undrawnTickets.length - 5}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={startDrawSequence}
                    className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold rounded-2xl shadow-xl transition-all hover:scale-105 active:scale-95 text-md w-full sm:w-auto"
                  >
                    {t.startBtn}
                  </button>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 text-slate-400 text-sm max-w-sm">
                    <AlertTriangle className="text-amber-500 w-8 h-8 mx-auto mb-2" />
                    {t.noTickets}
                  </div>
                  <p className="text-xs text-slate-500 italic">{t.scratchHint}</p>
                </div>
              )}
            </div>
          )}

          {/* Machine Extractor State */}
          {(drawProgress === 'spinning' || drawProgress === 'revealing' || drawProgress === 'done') && (
            <div className="w-full text-center space-y-8 z-10">
              {/* Extraction Drum Drawing Loop */}
              <div className="relative w-48 h-48 mx-auto bg-slate-950 border-4 border-slate-800 rounded-full flex items-center justify-center shadow-2xl">
                {drawProgress === 'spinning' && currentDrawBalls.length < 5 ? (
                  <div className="grid grid-cols-4 gap-1 p-2 max-w-[120px] transition-all duration-75">
                    {currentBouncingPool.map((b, idx) => (
                      <span
                        key={idx}
                        className="w-5 h-5 bg-indigo-500/20 text-indigo-300 text-[9px] rounded-full flex items-center justify-center font-mono font-black"
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-slate-500 text-xs font-mono">
                    {drawProgress === 'done' ? (
                      <div className="text-emerald-500 font-bold scale-110 flex flex-col items-center gap-1">
                        <Trophy className="w-8 h-8 animate-bounce text-amber-400" />
                        <span>Draw Complete!</span>
                      </div>
                    ) : (
                      'Extracting...'
                    )}
                  </div>
                )}
                {/* Drum Orbit Ring */}
                <div className={`absolute inset-1 rounded-full border border-dashed border-sky-500/30 ${drawProgress === 'spinning' ? 'animate-spin' : ''}`} />
              </div>

              {/* Display Drawn Spheres */}
              <div className="space-y-2">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">
                  {t.drawingText}
                </span>
                <div className="flex justify-center items-center gap-3">
                  {Array.from({ length: 5 }).map((_, idx) => {
                    const number = currentDrawBalls[idx];
                    return (
                      <div key={idx} className="relative">
                        <AnimatePresence mode="wait">
                          {number !== undefined ? (
                            <motion.div
                              initial={{ scale: 0, y: 30, rotate: -180 }}
                              animate={{ scale: 1, y: 0, rotate: 0 }}
                              transition={{ type: 'spring', damping: 10 }}
                              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full font-mono font-extrabold text-lg flex items-center justify-center border-2 border-amber-300 bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 text-slate-950 shadow-md shadow-orange-500/20"
                            >
                              {number}
                            </motion.div>
                          ) : (
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full border-2 border-dashed border-slate-800 bg-slate-950 flex items-center justify-center text-slate-700">
                              <Hourglass className="w-4 h-4 animate-pulse" />
                            </div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Check Overview */}
        <div className="md:col-span-5 bg-slate-900/60 border border-slate-800 p-5 rounded-3xl flex flex-col justify-between shadow-xl">
          <div>
            <h3 className="text-md font-bold text-slate-200 border-b border-slate-800 pb-3 mb-4 flex items-center gap-1.5">
              <Gift className="text-orange-400 w-5 h-5" />
              {t.congrats}
            </h3>

            {drawProgress !== 'done' ? (
              <div className="h-[280px] flex flex-col items-center justify-center text-center p-6 text-slate-500">
                <Hourglass className="w-10 h-10 stroke-[1] mb-2 animate-spin text-slate-600" />
                <p className="text-xs font-semibold">{lang === 'en' ? 'Awaiting active machine drawing results...' : 'লাইভ মেশিনের ড্র ফলাফলের জন্য অপেক্ষা করা হচ্ছে...'}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Total Prize Tag */}
                <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl text-center space-y-1">
                  <span className="text-xs text-slate-400 font-bold block">{t.youWon}</span>
                  <span className="text-2xl font-black font-mono text-emerald-400">
                    ৳ {summaryPrize}
                  </span>
                </div>

                {/* Match tickets List */}
                <div className="overflow-y-auto max-h-[180px] space-y-2 pr-1 custom-scrollbar">
                  {matchedResults.length === 0 ? (
                    <div className="text-center text-slate-500 text-xs py-10">{t.noMatches}</div>
                  ) : (
                    matchedResults.map((tk, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border flex items-center justify-between text-xs font-mono ${
                          tk.prizeWon > 0
                            ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                            : 'bg-slate-950 border-slate-800 text-slate-500'
                        }`}
                      >
                        <div>
                          <div className="font-bold flex items-center gap-2 mb-1">
                            <span>Ticket #{idx + 1}</span>
                            {tk.prizeWon > 0 && (
                              <span className="bg-emerald-500 text-slate-950 px-1.5 py-0.2 rounded font-sans text-[10px] font-bold">
                                {t.matchCountText(tk.matchedCount)}
                              </span>
                            )}
                          </div>
                          {/* Checked Numbers */}
                          <div className="flex gap-1 mt-1">
                            {tk.numbers.map((num, i) => {
                              const isMatched = currentDrawBalls.includes(num);
                              return (
                                <span
                                  key={i}
                                  className={`w-5 h-5 rounded flex items-center justify-center text-[10px] font-black ${
                                    isMatched
                                      ? 'bg-amber-500 text-slate-950 font-black'
                                      : 'bg-slate-900 border border-slate-800'
                                  }`}
                                >
                                  {num}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 block font-sans">Prize</span>
                          <span className="font-bold">৳ {tk.prizeWon}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 mt-4">
            <button
              onClick={handleFinishAndClaim}
              disabled={drawProgress !== 'done'}
              className={`w-full py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                drawProgress === 'done'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md hover:scale-[1.01] active:scale-95 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>{t.btnComplete}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
