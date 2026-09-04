import { motion } from "motion/react";
import { ArrowRight, Play, CheckCircle } from "lucide-react";
import { useSystemConfig } from "./SystemConfigContext";

interface HeroProps {
  onAuthClick: () => void;
  user?: any;
}

export default function Hero({ onAuthClick, user }: HeroProps) {
  const { configs } = useSystemConfig();
  return (
    <section className="relative pt-32 pb-20 overflow-hidden min-h-screen">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-blue/20 rounded-full blur-[120px] -z-10 translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-blue/10 rounded-full blur-[100px] -z-10 -translate-x-1/2 translate-y-1/2" />

      <div className="max-w-7xl mx-auto px-6">
        {/* Single Merged Trading Hub Container */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-[2.5rem] p-4 mb-20 max-w-5xl mx-auto overflow-hidden"
        >
          <div className="grid lg:grid-cols-5 gap-4">
            {/* Left: Market Cards (Charts) */}
            <div className="lg:col-span-3 grid md:grid-cols-2 gap-4">
              {/* BTC Card */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 flex flex-col justify-between hover:bg-white/[0.04] transition-all cursor-pointer">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <img src="https://cryptologos.cc/logos/bitcoin-btc-logo.png?v=024" className="w-8 h-8" alt="BTC" />
                    <div>
                      <h4 className="text-xl font-bold leading-tight">BTC</h4>
                      <div className="text-green-400 text-[10px] font-bold">+1.52%</div>
                    </div>
                  </div>
                  <div className="w-12 h-8">
                    <svg viewBox="0 0 100 40" className="w-full h-full">
                      <path d="M0,35 Q20,30 40,32 T70,10 T100,5" fill="none" stroke="#22c55e" strokeWidth="2" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="text-2xl font-bold tracking-tight">186.158</div>
                  <div className="text-gray-500 text-[10px] mt-1 uppercase tracking-widest font-bold">View Assets</div>
                </div>
              </div>

              {/* ETH Card */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 flex flex-col justify-between hover:bg-white/[0.04] transition-all cursor-pointer">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <img src="https://cryptologos.cc/logos/ethereum-eth-logo.png?v=024" className="w-8 h-8" alt="ETH" />
                    <div>
                      <h4 className="text-xl font-bold leading-tight">ETH</h4>
                      <div className="text-red-400 text-[10px] font-bold">-1.52%</div>
                    </div>
                  </div>
                  <div className="w-12 h-8">
                    <svg viewBox="0 0 100 40" className="w-full h-full">
                      <path d="M0,10 Q20,20 40,15 T70,35 T100,38" fill="none" stroke="#f87171" strokeWidth="2" />
                    </svg>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="text-2xl font-bold tracking-tight">5,163.74</div>
                  <div className="text-gray-500 text-[10px] mt-1 uppercase tracking-widest font-bold">View Assets</div>
                </div>
              </div>
            </div>

            {/* Right: Popular List (Prices) */}
            <div className="lg:col-span-2 bg-white/[0.02] border border-white/5 rounded-[2rem] p-6">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-bold text-sm uppercase tracking-widest text-gray-400">Popular Assets</h4>
                <button className="text-[10px] text-brand-blue font-bold uppercase tracking-widest hover:underline">See All</button>
              </div>
              <div className="space-y-4">
                {[
                  { name: "Bitcoin", symbol: "BTC", price: "$70,380.51", change: "+0.37%", color: "text-green-400", icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png?v=024" },
                  { name: "Ethereum", symbol: "ETH", price: "$2,062.48", change: "+1.27%", color: "text-green-400", icon: "https://cryptologos.cc/logos/ethereum-eth-logo.png?v=024" },
                  { name: "XRP", symbol: "XRP", price: "$1.39", change: "+0.12%", color: "text-green-400", icon: "https://cryptologos.cc/logos/xrp-xrp-logo.png?v=024" },
                  { name: "Solana", symbol: "SOL", price: "$86.25", change: "-0.08%", color: "text-red-400", icon: "https://cryptologos.cc/logos/solana-sol-logo.png?v=024" },
                ].map((coin) => (
                  <div key={coin.symbol} className="flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <img src={coin.icon} className="w-6 h-6 transition-all group-hover:scale-110" alt={coin.name} />
                      <div className="flex flex-col">
                        <span className="font-bold text-xs">{coin.symbol}</span>
                        <span className="text-[10px] text-gray-500">{coin.name}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold">{coin.price}</div>
                      <div className={`text-[9px] font-bold ${coin.color}`}>{coin.change}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Intelligence Platform Heading */}
        <div className="text-center mb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-brand-blue text-lg font-bold uppercase tracking-[0.2em] mb-4">AI-Powered Trading is Here</h2>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold max-w-4xl mx-auto leading-tight">
              {configs.siteTitle.includes('AI Trading') ? configs.siteTitle : <>Everything you need for <span className="text-gradient">AI Trading</span> In One Place.</>}
            </h1>
            <p className="text-gray-400 mt-6 max-w-2xl mx-auto text-lg leading-relaxed mb-10">
              Maximize your crypto profits with {configs.siteName}'s advanced AI trading bots. Real-time analytics, automated strategies, and secure execution all in one premium platform.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {user && user.emailVerified ? (
                <button 
                  onClick={() => {
                    window.location.href = "/#/dashboard";
                  }}
                  className="w-full sm:w-auto bg-brand-blue text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-brand-blue/90 hover:glow-blue transition-all transform hover:scale-105 flex items-center justify-center gap-3 group cursor-pointer shadow-xl shadow-brand-blue/20"
                >
                  Go to Dashboard
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              ) : configs.userRegistration ? (
                <button 
                  onClick={onAuthClick}
                  className="w-full sm:w-auto bg-brand-blue text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-brand-blue/90 hover:glow-blue transition-all transform hover:scale-105 flex items-center justify-center gap-3 group cursor-pointer"
                >
                  Join Now Free
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
              ) : null}
              <button 
                onClick={() => {
                  const feat = document.getElementById("features");
                  if (feat) feat.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full sm:w-auto bg-white/5 border border-white/10 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all flex items-center justify-center gap-3 cursor-pointer"
              >
                <Play size={20} className="text-brand-blue fill-brand-blue" />
                Watch Demo
              </button>
            </div>
          </motion.div>
        </div>

        {/* Hero Image/Mockup Area */}
        <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="relative glass rounded-3xl p-4 overflow-hidden glow-blue group">
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-blue/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            
            {/* Mockup UI representation */}
            <div className="bg-black/40 rounded-2xl p-6 border border-white/5 aspect-[4/3] flex flex-col gap-6">
               <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/50" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                    <div className="w-3 h-3 rounded-full bg-green-500/50" />
                  </div>
                  <div className="px-3 py-1 bg-brand-blue/10 rounded-lg text-[10px] text-brand-blue font-mono font-bold tracking-widest uppercase">
                    Live Trading
                  </div>
               </div>
               
               <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="glass rounded-xl p-4 flex flex-col justify-end gap-2">
                    <div className="w-full h-1 bg-white/5 rounded" />
                    <div className="w-2/3 h-1 bg-white/5 rounded" />
                    <div className="text-xs text-brand-blue font-bold mt-2">$24,850.42</div>
                    <div className="text-[8px] text-gray-500 uppercase tracking-tighter">Current Portfolio</div>
                  </div>
                  <div className="glass rounded-xl p-4 flex flex-col justify-between">
                    <div className="flex justify-between items-center">
                      <div className="w-4 h-4 bg-brand-blue rounded" />
                      <div className="bg-green-500/20 text-green-400 text-[10px] px-1.5 rounded">+12.4%</div>
                    </div>
                    <div>
                      <div className="text-xs font-bold leading-none">$1,250.00</div>
                      <div className="text-[8px] text-gray-500 uppercase mt-1">24h Profit</div>
                    </div>
                  </div>
                  <div className="col-span-2 glass rounded-xl p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="text-[10px] text-white/50 uppercase">Market Overview</div>
                      <div className="flex gap-1">
                        <div className="w-1 h-3 bg-brand-blue/30 rounded-full" />
                        <div className="w-1 h-5 bg-brand-blue rounded-full" />
                        <div className="w-1 h-4 bg-brand-blue/60 rounded-full" />
                        <div className="w-1 h-6 bg-brand-blue rounded-full" />
                      </div>
                    </div>
                    <div className="h-20 w-full relative overflow-hidden">
                       <svg viewBox="0 0 400 100" className="w-full h-full">
                          <path d="M0,80 Q50,60 100,75 T200,40 T300,50 T400,20" fill="none" stroke="#1E4DFF" strokeWidth="3" />
                       </svg>
                    </div>
                  </div>
               </div>
            </div>

            {/* Floating Notification Cards */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-6 -right-6 glass p-4 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-400">
                  <ArrowRight size={20} className="-rotate-45" />
                </div>
                <div>
                  <div className="text-xs font-bold">New Trade Executed</div>
                  <div className="text-[10px] text-gray-400">BTC/USDT Buy +$450.25</div>
                </div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-6 -left-6 glass p-4 rounded-2xl border border-white/10 shadow-2xl backdrop-blur-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-blue/20 rounded-full flex items-center justify-center text-brand-blue">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <div className="text-xs font-bold">AI Strategy Optimized</div>
                  <div className="text-[10px] text-gray-400">Performance increased by 8.5%</div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);
}
