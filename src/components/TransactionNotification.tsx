import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, Wallet } from "lucide-react";

const withdrawalData = [
  { name: "Daily Batch Payout", amount: "$542,450.00", method: "Settled" },
  { name: "Global Network Payout", amount: "$1,120.40", method: "Instant" },
  { name: "Weekly Settlement", amount: "$3,450,000.00", method: "Batch" },
  { name: "European Region Payout", amount: "$840.15", method: "Settled" },
  { name: "Asian Region Payout", amount: "$3,200.00", method: "Instant" },
  { name: "Batch #928 processed", amount: "$12,450.00", method: "Network" },
  { name: "Daily Summary Payout", amount: "$920.00", method: "Settled" },
  { name: "Platform Reserve Release", amount: "$4,100.25", method: "Internal" },
];

export default function TransactionNotification() {
  const [currentTopIndex, setCurrentTopIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const showNotification = () => {
      // Pick a random index
      const randomIndex = Math.floor(Math.random() * withdrawalData.length);
      setCurrentTopIndex(randomIndex);
      setIsVisible(true);

      // Hide after 5 seconds
      setTimeout(() => {
        setIsVisible(false);
      }, 5000);
    };

    // Initial delay before first popup
    const initialDelay = setTimeout(() => {
        showNotification();
    }, 3000);

    // Set interval for subsequent popups (every 10-15 seconds)
    const interval = setInterval(() => {
        if (!isVisible) {
            showNotification();
        }
    }, 12000);

    return () => {
      clearTimeout(initialDelay);
      clearInterval(interval);
    };
  }, [isVisible]);

  const data = withdrawalData[currentTopIndex];

  return (
    <div className="fixed bottom-6 left-6 z-[200] pointer-events-none">
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, x: -50, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -50, scale: 0.8 }}
            className="pointer-events-auto bg-[#16171a]/95 backdrop-blur-xl border border-white/5 rounded-2xl p-4 shadow-2xl flex items-center gap-4 min-w-[280px]"
          >
            <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="text-emerald-400" size={24} />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Platform Payout</span>
                <span className="text-[10px] text-emerald-500 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase">Verified</span>
              </div>
              <div className="text-sm font-bold text-white mb-0.5">{data.name}</div>
              <div className="flex items-center justify-between">
                <span className="text-brand-blue font-bold text-base">{data.amount}</span>
                <span className="text-xs text-gray-500 font-medium">{data.method}</span>
              </div>
            </div>

            {/* Progress Bar Background */}
            <div className="absolute bottom-0 left-0 h-1 bg-brand-blue/20 w-full overflow-hidden rounded-b-2xl">
                <motion.div 
                   initial={{ width: "100%" }}
                   animate={{ width: "0%" }}
                   transition={{ duration: 5, ease: "linear" }}
                   className="h-full bg-brand-blue"
                />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
