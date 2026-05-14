import { motion } from "motion/react";
import { CheckCircle2, TrendingUp, Wallet, ShieldCheck } from "lucide-react";

export default function DashboardShowcase() {
  return (
    <section id="dashboard" className="py-24 relative overflow-hidden bg-white/[0.01]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-blue/5 rounded-full blur-[150px] -z-10" />
      
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="flex-1"
          >
            <h2 className="text-brand-blue text-sm font-bold uppercase tracking-[0.2em] mb-4">The Interface</h2>
            <h3 className="text-4xl lg:text-5xl font-bold mb-8 leading-tight">
              Trade Smarter with our <span className="text-gradient">AI Dashboard</span>
            </h3>
            
            <div className="space-y-8">
              {[
                {
                  icon: <TrendingUp className="text-brand-blue" />,
                  title: "Smart Market Analysis",
                  text: "Real-time market scanning and trend identification powered by neural networks."
                },
                {
                  icon: <Wallet className="text-brand-blue" />,
                  title: "Automated Portfolio Rebalancing",
                  text: "Maintain your desired asset allocation automatically based on market conditions."
                },
                {
                  icon: <ShieldCheck className="text-brand-blue" />,
                  title: "Advanced Risk Management",
                  text: "Configurable stop-losses and risk parameters to protect your capital at all costs."
                }
              ].map((item, i) => (
                <div key={i} className="flex gap-4">
                  <div className="mt-1 w-10 h-10 shrink-0 bg-brand-blue/10 rounded-xl flex items-center justify-center">
                    {item.icon}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-1">{item.title}</h4>
                    <p className="text-gray-400 text-sm">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <button className="mt-10 bg-brand-blue/10 text-brand-blue border border-brand-blue/20 px-8 py-4 rounded-full font-bold hover:bg-brand-blue hover:text-white transition-all transition-colors glow-blue">
              Explore Dashboard
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="flex-1 relative"
          >
            <div className="glass rounded-[2rem] p-4 relative overflow-hidden group">
               {/* Dashboard Mockup Representation */}
               <div className="bg-[#050505] rounded-2xl p-6 border border-white/5 flex flex-col gap-6 aspect-[16/10]">
                  <div className="flex items-center gap-4 border-b border-white/5 pb-4">
                    <div className="w-8 h-8 rounded-lg bg-brand-blue/20" />
                    <div className="flex-1 h-3 bg-white/5 rounded-full" />
                    <div className="w-20 h-3 bg-white/5 rounded-full" />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="glass p-4 rounded-xl flex flex-col gap-2">
                       <div className="text-[10px] text-gray-500 uppercase">Available</div>
                       <div className="text-sm font-bold">$12,492.20</div>
                    </div>
                    <div className="glass p-4 rounded-xl flex flex-col gap-2">
                       <div className="text-[10px] text-gray-500 uppercase">Invested</div>
                       <div className="text-sm font-bold">$48,220.50</div>
                    </div>
                    <div className="glass p-4 rounded-xl flex flex-col gap-2">
                       <div className="text-[10px] text-gray-500 uppercase">Total Profit</div>
                       <div className="text-sm font-bold text-green-400">+$2,840.10</div>
                    </div>
                  </div>

                  <div className="flex-1 glass rounded-xl p-4 relative">
                    <div className="flex justify-between items-center mb-4">
                       <div className="text-xs font-bold uppercase tracking-widest text-brand-blue">Active Trades</div>
                       <div className="flex gap-2">
                          <div className="w-2 h-2 rounded-full bg-brand-blue" />
                          <div className="w-2 h-2 rounded-full bg-white/10" />
                       </div>
                    </div>
                    <div className="space-y-3">
                       {[1, 2, 3].map(i => (
                         <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                           <div className="flex items-center gap-3">
                             <div className="w-6 h-6 rounded bg-brand-blue/20" />
                             <div className="w-16 h-2 bg-white/10 rounded" />
                           </div>
                           <div className="w-12 h-2 bg-white/5 rounded" />
                           <div className="text-[10px] font-bold text-green-400">+2.4%</div>
                         </div>
                       ))}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-60" />
                  </div>
               </div>

               {/* Absolute Floating UI Badges */}
               <motion.div
                 animate={{ y: [0, -8, 0] }}
                 transition={{ duration: 3, repeat: Infinity }}
                 className="absolute top-1/4 -left-6 glass p-3 rounded-xl flex items-center gap-3 border-l-4 border-l-brand-blue"
               >
                 <div className="w-8 h-8 rounded-full bg-brand-blue/20 flex items-center justify-center text-brand-blue">
                   <TrendingUp size={16} />
                 </div>
                 <div className="text-[10px] font-bold">+24% Win Rate</div>
               </motion.div>

               <motion.div
                 animate={{ y: [0, 8, 0] }}
                 transition={{ duration: 4, repeat: Infinity, delay: 0.5 }}
                 className="absolute bottom-1/4 -right-4 glass p-3 rounded-xl flex items-center gap-3 border-l-4 border-l-green-400"
               >
                 <div className="w-8 h-8 rounded-full bg-green-400/20 flex items-center justify-center text-green-400">
                   <CheckCircle2 size={16} />
                 </div>
                 <div className="text-[10px] font-bold">Secure Node</div>
               </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
