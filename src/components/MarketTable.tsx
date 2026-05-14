import { motion } from "motion/react";
import { useState } from "react";
import { TrendingUp, TrendingDown, Flame, Bitcoin, Coins } from "lucide-react";
import TradingView from "./TradingView";
import { AnimatePresence } from "motion/react";

const markets = [
  {
    category: "All",
    count: "11 Markets",
    icon: <Flame className="text-orange-500" size={18} />,
    pairs: [
      { pair: "BTC_USDT", market: "USDT Market", price: "79,828.3500", change1h: "0.09%", change24h: "1.92%", marketcap: "1.6T", icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png" },
      { pair: "ETH_USDT", market: "USDT Market", price: "2,287.9366", change1h: "0.10%", change24h: "2.67%", marketcap: "276.1B", icon: "https://cryptologos.cc/logos/ethereum-eth-logo.png" },
      { pair: "SOL_USDT", market: "USDT Market", price: "87.8722", change1h: "0.06%", change24h: "1.65%", marketcap: "50.7B", icon: "https://cryptologos.cc/logos/solana-sol-logo.png" },
      { pair: "BTC_DAI", market: "DAI Market", price: "79,821.0653", change1h: "0.09%", change24h: "1.92%", marketcap: "1.6T", icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png" },
    ]
  },
  {
    category: "Crypto",
    count: "8 Markets",
    icon: <TrendingDown className="text-blue-500" size={18} />,
    pairs: [
      { pair: "BTC_USDT", market: "USDT Market", price: "79,828.3500", change1h: "0.09%", change24h: "1.92%", marketcap: "1.6T", icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png" },
      { pair: "ETH_USDT", market: "USDT Market", price: "2,287.9366", change1h: "0.10%", change24h: "2.67%", marketcap: "276.1B", icon: "https://cryptologos.cc/logos/ethereum-eth-logo.png" },
    ]
  },
  {
    category: "Fiat",
    count: "3 Markets",
    icon: <Coins className="text-gray-400" size={18} />,
    pairs: [
      { pair: "BTC_EUR", market: "EUR Market", price: "68,052.5237", change1h: "0.09%", change24h: "1.92%", marketcap: "1.4T", icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png" },
      { pair: "BTC_USD", market: "USD Market", price: "79,813.5256", change1h: "0.09%", change24h: "1.92%", marketcap: "1.6T", icon: "https://cryptologos.cc/logos/bitcoin-btc-logo.png" },
    ]
  }
];

export default function MarketTable() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedTrade, setSelectedTrade] = useState<any>(null);

  const activeMarket = markets.find(m => m.category === activeCategory) || markets[0];

  return (
    <section className="py-20 relative">
      <AnimatePresence>
        {selectedTrade && (
          <TradingView 
            pair={selectedTrade.pair} 
            price={selectedTrade.price} 
            icon={selectedTrade.icon} 
            onBack={() => setSelectedTrade(null)} 
          />
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight">
            Crypto <br />
            Currencies <br />
            <span className="text-gradient">Pairs and Trade</span>
          </h2>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 mb-12 border-b border-white/5 overflow-x-auto">
          {markets.map((m) => (
            <button
              key={m.category}
              onClick={() => setActiveCategory(m.category)}
              className={`flex flex-col items-start gap-4 px-8 py-6 transition-all relative min-w-[180px] group ${
                activeCategory === m.category 
                ? "text-white" 
                : "text-gray-500 hover:text-gray-300"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-bold text-2xl tracking-tight">{m.category}</span>
                <div className={`transition-colors ${activeCategory === m.category ? 'text-brand-blue' : 'text-gray-600'}`}>
                  {m.icon}
                </div>
              </div>
              <div className="text-lg font-medium opacity-60">{m.count}</div>
              
              {/* Active Indicator Line */}
              {activeCategory === m.category && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-blue glow-blue"
                />
              )}
            </button>
          ))}
        </div>

        {/* Table Content - Vertically Stacked Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {activeMarket.pairs.map((row, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              key={`${row.pair}-${i}`} 
              className="glass rounded-[2rem] overflow-hidden flex flex-col h-full"
            >
              {/* Row: Trading Pair */}
              <div className="flex justify-between items-center p-5 border-b border-white/5 bg-white/[0.01]">
                <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Trading Pair</span>
                <div className="flex items-center gap-3">
                  <img src={row.icon} alt={row.pair} className="w-8 h-8 ring-1 ring-white/10 rounded-full p-0.5" />
                  <div className="text-right">
                    <div className="font-bold text-sm leading-none tracking-tight">{row.pair}</div>
                    <div className="text-gray-500 text-[8px] font-bold mt-1 uppercase opacity-60">{row.market}</div>
                  </div>
                </div>
              </div>

              {/* Row: Price */}
              <div className="flex justify-between items-center p-5 border-b border-white/5">
                <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Price</span>
                <span className="font-bold text-lg tracking-tight">{row.price}</span>
              </div>

              {/* Row: 1H Change */}
              <div className="flex justify-between items-center p-5 border-b border-white/5">
                <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">1H Change</span>
                <span className={`font-bold text-sm ${row.change1h.startsWith('-') ? 'text-red-400' : 'text-red-400'}`}>{row.change1h}</span>
              </div>

              {/* Row: 24H Change */}
              <div className="flex justify-between items-center p-5 border-b border-white/5">
                <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">24H Change</span>
                <span className={`font-bold text-sm ${row.change24h.startsWith('-') ? 'text-red-400' : 'text-red-400'}`}>{row.change24h}</span>
              </div>

              {/* Row: Marketcap */}
              <div className="flex justify-between items-center p-5 border-b border-white/5">
                <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Marketcap</span>
                <span className="font-bold text-sm text-gray-300">{row.marketcap}</span>
              </div>

              {/* Row: Action */}
              <div className="flex justify-between items-center p-5 mt-auto">
                <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Action</span>
                <button 
                  onClick={() => setSelectedTrade(row)}
                  className="px-5 py-2 rounded-lg glass border border-white/10 text-[11px] font-bold hover:bg-brand-blue hover:border-brand-blue transition-all hover:glow-blue uppercase tracking-wider"
                >
                  Trade
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
