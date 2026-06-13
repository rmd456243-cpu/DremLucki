import React, { useState } from 'react';
import { Ticket } from '../types';
import { sound } from '../utils/audio';
import { Coins, Sparkles, Check, Trash2, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface TicketStoreProps {
  balance: number;
  onBuyTickets: (numbersList: number[][], cost: number) => void;
  lang: 'en' | 'bn';
}

const TICKET_PRICE = 20;
const MAX_SELECT = 5;
const NUM_RANGE = 36;

export default function TicketStore({ balance, onBuyTickets, lang }: TicketStoreProps) {
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [basket, setBasket] = useState<number[][]>([]);

  const t = {
    title: lang === 'en' ? 'Get Lottery Tickets' : 'লটারি টিকিট কিনুন',
    subtitle: lang === 'en' 
      ? 'Choose 5 numbers (1-36) or use Quick Pick. Price: 20 Coins/Ticket.' 
      : '৫টি নম্বর বাছাই করুন (১-৩৬) অথবা কুইক পিক ব্যবহার করুন। মূল্য: ২০ কয়েন/টিকিট।',
    selected: lang === 'en' ? 'Selected' : 'নির্বাচিত',
    quickPick: lang === 'en' ? 'Quick Pick' : 'কুইক পিক (অটো)',
    addToBasket: lang === 'en' ? 'Add Ticket to Cart' : 'কার্টে টিকিট যোগ করুন',
    clearSelected: lang === 'en' ? 'Clear Selected' : 'সব মুছুন',
    basketTitle: lang === 'en' ? 'Tickets in Cart' : 'কার্টে থাকা টিকিটসমূহ',
    buyNow: lang === 'en' ? 'Buy Now' : 'এখনই কিনুন',
    noTickets: lang === 'en' ? 'No tickets in cart. Please select numbers first.' : 'কার্টে কোনো টিকিট নেই। অনুগ্রহ করে প্রথমে নম্বর নির্বাচন করুন।',
    insufficient: lang === 'en' ? 'Insufficient coins!' : 'পর্যাপ্ত কয়েন নেই!',
    limitMsg: lang === 'en' ? 'Pick exactly 5 numbers' : 'ঠিক ৫টি নম্বর বাছাই করুন',
    totalCost: lang === 'en' ? 'Total Cost' : 'মোট মূল্য',
    currentBalance: lang === 'en' ? 'Your Balance' : 'আপনার ব্যালেন্স',
    generatedTitle: lang === 'en' ? 'Auto Generator' : 'অটো জেনারেটর',
    quickAdd5: lang === 'en' ? 'Add 5 Quick Tickets' : '৫টি অটো টিকিট সরাসরি যোগ করুন',
    quickAdd10: lang === 'en' ? 'Add 10 Quick Tickets' : '১০টি অটো টিকিট সরাসরি যোগ করুন',
  };

  const handleNumberClick = (num: number) => {
    sound.playClick();
    if (selectedNumbers.includes(num)) {
      setSelectedNumbers(prev => prev.filter(n => n !== num));
    } else {
      if (selectedNumbers.length < MAX_SELECT) {
        setSelectedNumbers(prev => [...prev, num].sort((a, b) => a - b));
      }
    }
  };

  const handleQuickPick = () => {
    sound.playClick();
    const numbers: number[] = [];
    while (numbers.length < MAX_SELECT) {
      const rand = Math.floor(Math.random() * NUM_RANGE) + 1;
      if (!numbers.includes(rand)) {
        numbers.push(rand);
      }
    }
    setSelectedNumbers(numbers.sort((a, b) => a - b));
  };

  const addToBasket = () => {
    if (selectedNumbers.length !== MAX_SELECT) return;
    sound.playPurchase();
    setBasket(prev => [...prev, selectedNumbers]);
    setSelectedNumbers([]);
  };

  const addQuickTicketsDirectly = (count: number) => {
    const cost = count * TICKET_PRICE;
    if (balance < cost) {
      alert(t.insufficient);
      return;
    }
    sound.playPurchase();
    const newTickets: number[][] = [];
    for (let i = 0; i < count; i++) {
      const numbers: number[] = [];
      while (numbers.length < MAX_SELECT) {
        const rand = Math.floor(Math.random() * NUM_RANGE) + 1;
        if (!numbers.includes(rand)) {
          numbers.push(rand);
        }
      }
      newTickets.push(numbers.sort((a, b) => a - b));
    }
    setBasket(prev => [...prev, ...newTickets]);
  };

  const removeFromBasket = (index: number) => {
    sound.playClick();
    setBasket(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleCheckout = () => {
    const cost = basket.length * TICKET_PRICE;
    if (basket.length === 0) return;
    if (balance < cost) {
      alert(t.insufficient);
      return;
    }
    onBuyTickets(basket, cost);
    setBasket([]);
  };

  return (
    <div className="space-y-6" id="ticket-store-container">
      {/* Header Info */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Coins className="text-amber-500 w-6 h-6 animate-pulse" />
            {t.title}
          </h2>
          <p className="text-slate-400 text-sm mt-1">{t.subtitle}</p>
        </div>
        <div className="bg-slate-900/80 px-4 py-2 rounded-xl border border-amber-500/30 flex items-center gap-2 self-stretch md:self-auto justify-between">
          <span className="text-slate-400 text-xs">{t.currentBalance}:</span>
          <span className="font-mono text-amber-500 font-bold text-lg flex items-center gap-1">
            ৳ {balance}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Selection Area */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 p-5 rounded-2xl space-y-4 shadow-lg">
          <div className="flex justify-between items-center bg-slate-950 p-3 rounded-xl border border-slate-800">
            <span className="text-sm font-medium text-slate-300">
              {t.selected}: <span className="text-amber-500 font-bold">{selectedNumbers.length} / {MAX_SELECT}</span>
            </span>
            <div className="flex gap-2">
              <button
                onClick={handleQuickPick}
                className="text-xs bg-indigo-950 hover:bg-indigo-900 text-indigo-300 px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1 border border-indigo-800"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t.quickPick}
              </button>
              {selectedNumbers.length > 0 && (
                <button
                  onClick={() => { sound.playClick(); setSelectedNumbers([]); }}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg transition"
                >
                  {t.clearSelected}
                </button>
              )}
            </div>
          </div>

          {/* Numbers Grid */}
          <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
            {Array.from({ length: NUM_RANGE }).map((_, i) => {
              const num = i + 1;
              const isSelected = selectedNumbers.includes(num);
              return (
                <button
                  key={num}
                  id={`num-selector-${num}`}
                  onClick={() => handleNumberClick(num)}
                  disabled={!isSelected && selectedNumbers.length >= MAX_SELECT}
                  className={`h-11 sm:h-12 text-sm font-mono font-bold rounded-xl transition duration-150 flex items-center justify-center border ${
                    isSelected
                      ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20 scale-105'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-indigo-500 hover:bg-slate-900 disabled:opacity-30 disabled:hover:border-slate-800'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>

          <button
            onClick={addToBasket}
            disabled={selectedNumbers.length !== MAX_SELECT}
            className={`w-full py-3 rounded-xl font-bold text-center transition flex items-center justify-center gap-2 ${
              selectedNumbers.length === MAX_SELECT
                ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:scale-[0.99] cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Check className="w-5 h-5" />
            {t.addToBasket}
          </button>

          {/* Quick Add Buttons */}
          <div className="pt-4 border-t border-slate-800">
            <h3 className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">{t.generatedTitle}</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => addQuickTicketsDirectly(5)}
                className="py-2.5 px-3 bg-slate-950 hover:bg-slate-900 text-slate-300 border border-slate-800 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                {t.quickAdd5}
              </button>
              <button
                onClick={() => addQuickTicketsDirectly(10)}
                className="py-2.5 px-3 bg-slate-950 hover:bg-slate-900 text-slate-300 border border-slate-800 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                {t.quickAdd10}
              </button>
            </div>
          </div>
        </div>

        {/* Shopping Basket Area */}
        <div className="lg:col-span-5 bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex flex-col shadow-lg">
          <h3 className="text-md font-bold text-slate-300 mb-3 flex items-center justify-between border-b border-slate-800 pb-2">
            <span>{t.basketTitle}</span>
            <span className="text-xs font-mono bg-slate-950 text-amber-500 px-2 py-0.5 rounded-md border border-slate-800">
              {basket.length} {lang === 'en' ? 'Tickets' : 'টিকিট'}
            </span>
          </h3>

          <div className="flex-1 overflow-y-auto max-h-[280px] space-y-2 pr-1 custom-scrollbar">
            {basket.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-2">
                <HelpCircle className="w-10 h-10 text-slate-600 stroke-[1.5]" />
                <p className="text-sm">{t.noTickets}</p>
              </div>
            ) : (
              basket.map((nums, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 p-3 rounded-xl flex items-center justify-between gap-2 shadow-inner"
                >
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    <span className="text-xs font-mono text-slate-500 mr-1 font-bold">#{idx+1}</span>
                    {nums.map((n, i) => (
                      <span
                        key={i}
                        className="inline-flex w-7 h-7 rounded-lg text-xs font-mono font-bold bg-indigo-950/50 text-indigo-300 border border-indigo-900 items-center justify-center"
                      >
                        {n}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => removeFromBasket(idx)}
                    className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-900 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="pt-4 border-t border-slate-800 mt-4 space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">{t.totalCost}:</span>
              <span className="font-mono text-lg text-amber-500 font-bold bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                ৳ {basket.length * TICKET_PRICE}
              </span>
            </div>

            <button
              onClick={handleCheckout}
              disabled={basket.length === 0 || balance < basket.length * TICKET_PRICE}
              className={`w-full py-3 rounded-xl font-bold text-center transition flex items-center justify-center gap-2 shadow-md ${
                basket.length > 0 && balance >= basket.length * TICKET_PRICE
                  ? 'bg-amber-500 hover:gradient-to-r text-slate-950 hover:bg-amber-400 cursor-pointer active:scale-[0.99]'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              {t.buyNow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
