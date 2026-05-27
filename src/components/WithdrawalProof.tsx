import { motion } from "motion/react";
import { CheckCircle2, ArrowRight, Wallet, History } from "lucide-react";
import { useState, useEffect } from "react";

const withdrawalData = [
  { name: "Daily Payout (Yesterday)", id: "PAY-2026-05-10", amount: "$542,450.00", method: "Instant Batch", time: "May 10, 2026" },
  { name: "Previous Day Total", id: "PAY-2026-05-09", amount: "$481,120.40", method: "Instant Batch", time: "May 09, 2026" },
  { name: "Last Week Total Payout", id: "WEEK-18-2026", amount: "$3,450,000.00", method: "Network Settlement", time: "May 04 - May 10" },
  { name: "Previous Day Total", id: "PAY-2026-05-08", amount: "$510,840.15", method: "Instant Batch", time: "May 08, 2026" },
  { name: "Previous Day Total", id: "PAY-2026-05-07", amount: "$493,200.00", method: "Instant Batch", time: "May 07, 2026" },
  { name: "Weekly Payout Summary", id: "WEEK-17-2026", amount: "$3,112,450.00", method: "Network Settlement", time: "Apr 27 - May 03" },
  { name: "Previous Day Total", id: "PAY-2026-05-06", amount: "$475,920.00", method: "Instant Batch", time: "May 06, 2026" },
  { name: "Previous Day Total", id: "PAY-2026-05-05", amount: "$504,100.25", method: "Instant Batch", time: "May 05, 2026" },
  { name: "Previous Day Total", id: "PAY-2026-05-04", amount: "$465,550.00", method: "Instant Batch", time: "May 04, 2026" },
  { name: "Previous Day Total", id: "PAY-2026-05-03", amount: "$491,240.20", method: "Instant Batch", time: "May 03, 2026" },
  { name: "Last Week Total Payout", id: "WEEK-16-2026", amount: "$2,890,100.00", method: "Network Settlement", time: "Apr 20 - Apr 26" },
  { name: "Previous Day Total", id: "PAY-2026-05-02", amount: "$502,320.00", method: "Instant Batch", time: "May 02, 2026" }
];

export default function WithdrawalProof() {
  const [visibleItems, setVisibleItems] = useState(5);

  return (
    <section className="py-24 relative overflow-hidden bg-black/40">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-blue/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-brand-blue font-bold tracking-widest uppercase text-xs mb-4">
              <History size={16} />
              Platform Transparency
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">Historical Payout Records</h2>
            <p className="text-gray-400 text-lg leading-relaxed">
              We maintain full transparency through aggregated payout summaries. Below are the total withdrawals processed daily and weekly across our entire trading infrastructure.
            </p>
          </div>
          
          <div className="hidden md:flex items-center gap-4 glass p-4 rounded-2xl border border-white/5">
                <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                    <Wallet className="text-emerald-400" size={24} />
                </div>
                <div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">Global Payouts</div>
                    <div className="text-xl font-bold">$12.8M+</div>
                </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {withdrawalData.slice(0, visibleItems).map((withdrawal, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-[2rem] p-8 border border-white/5 hover:border-brand-blue/30 transition-all group overflow-hidden relative"
            >
              {/* Status Badge */}
              <div className="absolute top-6 right-6 flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">
                <CheckCircle2 size={12} />
                Verified
              </div>

              <div className="flex flex-col h-full">
                <div className="mb-6">
                  <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Transaction Type</div>
                  <div className="text-lg font-bold text-white group-hover:text-brand-blue transition-colors">
                    {withdrawal.name}
                  </div>
                  <div className="text-[11px] text-gray-500 font-mono mt-1 opacity-60">
                    Ref ID: {withdrawal.id}
                  </div>
                </div>

                <div className="flex items-center justify-between mt-auto pt-6 border-t border-white/5">
                  <div>
                    <div className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Total Payout</div>
                    <div className="text-2xl font-bold text-white">{withdrawal.amount}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Method</div>
                    <div className="text-sm font-bold text-gray-300">{withdrawal.method}</div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[11px] text-gray-500 font-medium italic">
                    <span>{withdrawal.time}</span>
                    <span className="flex items-center gap-1 text-brand-blue opacity-0 group-hover:opacity-100 transition-opacity">
                        Audit Trail <ArrowRight size={10} />
                    </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {visibleItems < withdrawalData.length && (
            <div className="mt-16 text-center">
                <button 
                  onClick={() => setVisibleItems(prev => prev + 5)}
                  className="px-10 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold transition-all"
                >
                    Load More Transactions
                </button>
            </div>
        )}
      </div>
    </section>
  );
}
