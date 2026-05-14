import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  ArrowLeft, 
  Search, 
  Plus, 
  ChevronDown, 
  Info,
  Maximize2,
  TrendingDown,
  TrendingUp,
  User
} from "lucide-react";
import { 
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  ComposedChart,
  Line
} from "recharts";

interface TradingViewProps {
  pair: string;
  price: string;
  icon: string;
  onBack: () => void;
}

interface CandleData {
  time: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
}

export default function TradingView({ pair, price: initialPrice, icon, onBack }: TradingViewProps) {
  const [data, setData] = useState<CandleData[]>([]);
  const [activeTab, setActiveTab] = useState("Chart");
  const baseCurrency = (pair.includes('_') ? pair.split('_')[0] : pair.split('/')[0]) || "BTC";

  useEffect(() => {
    // Generate mock candlestick data
    const points: CandleData[] = [];
    let currentPrice = parseFloat(initialPrice.replace(/,/g, ""));
    const now = new Date();
    
    for (let i = 40; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 3600000);
      const open = currentPrice;
      const close = open * (1 + (Math.random() - 0.5) * 0.02);
      const high = Math.max(open, close) * (1 + Math.random() * 0.005);
      const low = Math.min(open, close) * (1 - Math.random() * 0.005);
      const volume = Math.random() * 1000;
      
      points.push({
        time: time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        open,
        close,
        high,
        low,
        volume
      });
      currentPrice = close;
    }
    setData(points);
  }, [initialPrice]);

  const lastCandle = data[data.length - 1] || { close: 0, open: 0 };
  const isNowPositive = lastCandle.close >= lastCandle.open;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-[#0c0d10] text-[#ebebeb] flex flex-col font-sans overflow-hidden"
    >
      {/* Top Header Card Container */}
      <div className="flex-1 overflow-y-auto pb-24 px-4 pt-4 space-y-4">
        {/* Market Stats Card (Header in screenshot) */}
        <div className="bg-[#16171a] rounded-2xl p-6 border border-white/5">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <button onClick={onBack} className="p-1 hover:bg-white/5 rounded-full transition-colors mr-1">
                <ArrowLeft size={24} />
              </button>
              <h2 className="text-2xl font-bold tracking-tight">{pair.replace('_', '/')}</h2>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-6 gap-x-4">
            <div>
              <div className="text-xs text-gray-500 mb-1 font-medium">Price</div>
              <div className="text-xl font-bold text-red-500">
                {parseFloat(initialPrice.replace(/,/g, "")).toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })}
              </div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1 font-medium">Last Price</div>
              <div className="text-lg font-bold text-white">80,211.9398</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1 font-medium">1H Change</div>
              <div className="text-lg font-bold text-red-500">0.51%</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1 font-medium">24H Change</div>
              <div className="text-lg font-bold text-red-500">0.17%</div>
            </div>
            <div className="col-span-2 md:col-span-1">
              <div className="text-xs text-gray-500 mb-1 font-medium">Marketcap</div>
              <div className="text-lg font-bold">1.6T</div>
            </div>
          </div>
        </div>

        {/* Chart Section Card */}
        <div className="bg-[#16171a] rounded-2xl border border-white/5 flex flex-col overflow-hidden min-h-[600px]">
          {/* Tabs */}
          <div className="flex items-center gap-8 px-6 bg-[#16171a] h-14 border-b border-white/5 overflow-x-auto no-scrollbar">
            {["Chart", "Order Book", "Market", "History"].map(tab => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`text-[15px] font-bold h-full flex items-center relative whitespace-nowrap transition-colors ${
                  activeTab === tab ? "text-brand-blue" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-[3px] bg-brand-blue rounded-t-full" />
                )}
              </button>
            ))}
          </div>

          {/* Sub Toolbar Controls */}
          <div className="flex items-center px-4 h-14 border-b border-[#25262b] bg-[#16171a]">
            <div className="flex items-center gap-5 w-full">
              <div className="flex items-center gap-2 pr-4 border-r border-[#25262b]">
                <Search size={18} className="text-gray-300" />
                <span className="text-sm font-bold text-gray-200">BTCUSDT</span>
                <Plus size={16} className="text-gray-400" />
              </div>
              <div className="flex items-center gap-4">
                {["1m", "30m", "1h", "D"].map(time => (
                  <button key={time} className={`text-xs font-bold px-2.5 py-1.5 rounded transition-all ${time === 'D' ? 'bg-[#2b2d33] text-white' : 'text-gray-400 hover:bg-white/5'}`}>
                    {time}
                  </button>
                ))}
                <ChevronDown size={14} className="text-gray-400" />
              </div>
            </div>
          </div>

          {/* Main Chart Area */}
          <div className="flex-1 p-6 relative">
            {/* Legend / Stats overlay */}
            <div className="absolute top-6 left-6 z-10 pointer-events-none">
              <div className="flex items-center gap-2 mb-2">
                <img src="https://cryptologos.cc/logos/bitcoin-btc-logo.png" className="w-5 h-5" alt="BTC" />
                <span className="text-[15px] font-bold text-gray-200">Bitcoin / TetherUS</span>
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-red-500">79,984.56</span>
                <span className="text-xs font-bold text-red-500">-16.84 (-0.02%)</span>
              </div>
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">Vol · BTC</div>
            </div>

            <div className="w-full h-[450px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={data}>
                  <defs>
                    <linearGradient id="colorHighLow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4ade80" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="0" stroke="#25262b" vertical={true} horizontal={true} />
                  <XAxis 
                    dataKey="time" 
                    stroke="#4a4b4e" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false}
                    minTickGap={40}
                  />
                  <YAxis 
                    domain={['auto', 'auto']} 
                    orientation="right"
                    stroke="#4a4b4e" 
                    fontSize={11} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(val) => val.toLocaleString()}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#16171a', border: '1px solid #333', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                    itemStyle={{ color: '#fff', fontSize: '12px', fontWeight: 'bold' }}
                    labelStyle={{ color: '#999', fontSize: '10px', marginBottom: '4px' }}
                    cursor={{ stroke: '#444', strokeWidth: 1 }}
                  />
                  {/* Candlestick Body */}
                  <Bar dataKey="close" barSize={12}>
                    {data.map((entry, index) => (
                      <Cell 
                        key={`candle-${index}`} 
                        fill={entry.close > entry.open ? '#2ebd85' : '#f6465d'} 
                      />
                    ))}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            
            {/* View markers (A/L buttons from screenshot) */}
            <div className="absolute bottom-6 right-6 flex items-center gap-2">
                <button className="w-8 h-8 rounded-lg bg-[#2b2d33] flex items-center justify-center text-[11px] font-bold">A</button>
                <button className="w-8 h-8 rounded-lg bg-[#2b2d33] flex items-center justify-center text-[11px] font-bold text-gray-500">L</button>
            </div>
          </div>
        </div>

        {/* Please Login Section Card */}
        <div className="bg-[#16171a] rounded-2xl p-16 border border-white/5 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/5">
                <User className="text-gray-600" size={40} strokeWidth={1.5} />
            </div>
            <p className="text-gray-300 text-lg font-bold mb-2">Please login to explore your order</p>
            <p className="text-gray-500 text-sm max-w-[240px]">Access your personal dashboard and manage your trades</p>
        </div>
      </div>

      {/* Floating Sticky Bottom Actions (Fixed as in the screenshot) */}
      <div className="h-[80px] bg-[#0c0d10] border-t border-white/5 flex items-center px-4 gap-4 pb-safe">
        <button className="flex-1 h-[52px] bg-brand-blue rounded-xl font-bold text-white hover:bg-brand-blue/90 transition-all shadow-xl shadow-brand-blue/20 uppercase tracking-widest text-[15px]">
          Buy {baseCurrency}
        </button>
        <button className="flex-1 h-[52px] bg-[#f6465d] rounded-xl font-bold text-white hover:bg-[#f6465d]/90 transition-all shadow-xl shadow-[#f6465d]/20 uppercase tracking-widest text-[15px]">
          Sell {baseCurrency}
        </button>
      </div>
    </motion.div>
  );
}
