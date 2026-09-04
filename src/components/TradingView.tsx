import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  Search, 
  Plus, 
  ChevronDown, 
  Info,
  Maximize2,
  TrendingDown,
  TrendingUp,
  User,
  LogIn,
  UserPlus,
  ArrowRight,
  Wallet,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Sparkles,
  Zap
} from "lucide-react";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { 
  doc, 
  onSnapshot, 
  collection, 
  addDoc, 
  serverTimestamp, 
  updateDoc, 
  increment,
  query,
  orderBy,
  limit
} from "firebase/firestore";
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
  const navigate = useNavigate();
  const tradePlacementRef = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<CandleData[]>([]);
  const [activeTab, setActiveTab] = useState("Chart");
  const baseCurrency = (pair.includes('_') ? pair.split('_')[0] : pair.split('/')[0]) || "BTC";

  // Authentication & Live Trading State
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [tradeSide, setTradeSide] = useState<"buy" | "sell">("buy");
  const [orderType, setOrderType] = useState<"market" | "limit">("market");
  const [tradeAmount, setTradeAmount] = useState<string>("");
  const [limitPrice, setLimitPrice] = useState<string>("");
  const [isPlacingOrder, setIsPlacingOrder] = useState<boolean>(false);
  const [orderSuccessMsg, setOrderSuccessMsg] = useState<string | null>(null);
  const [orderErrorMsg, setOrderErrorMsg] = useState<string | null>(null);

  const currentPriceNum = parseFloat(initialPrice.replace(/,/g, "")) || 79813.52;

  // Listen to Auth & User Data
  useEffect(() => {
    let unsubUserDoc: (() => void) | undefined;
    let unsubOrdersQuery: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Sync user balance
        const userDocRef = doc(db, "users", currentUser.uid);
        unsubUserDoc = onSnapshot(userDocRef, (snapshot) => {
          if (snapshot.exists()) {
            const userData = snapshot.data();
            setBalance(typeof userData.balance === "number" ? userData.balance : 0);
          }
        }, (err) => {
          console.warn("User doc sync error:", err);
        });

        // Sync recent user orders
        const ordersQuery = query(
          collection(db, "users", currentUser.uid, "orders"),
          orderBy("createdAt", "desc"),
          limit(6)
        );
        unsubOrdersQuery = onSnapshot(ordersQuery, (snapshot) => {
          const list: any[] = [];
          snapshot.forEach((d) => list.push({ id: d.id, ...d.data() }));
          setUserOrders(list);
        }, (err) => {
          console.warn("Orders sync error:", err);
        });
      } else {
        setBalance(0);
        setUserOrders([]);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubUserDoc) unsubUserDoc();
      if (unsubOrdersQuery) unsubOrdersQuery();
    };
  }, []);

  const parsedAmountNum = parseFloat(tradeAmount) || 0;
  const estCrypto = parsedAmountNum > 0 && currentPriceNum > 0
    ? (parsedAmountNum / currentPriceNum).toFixed(6)
    : "0.000000";

  // Order Placement Function
  const handlePlaceOrder = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setOrderErrorMsg(null);
    setOrderSuccessMsg(null);

    if (parsedAmountNum <= 0) {
      setOrderErrorMsg("Please enter a valid amount greater than $0.");
      return;
    }

    if (tradeSide === "buy" && parsedAmountNum > balance) {
      setOrderErrorMsg(`Insufficient balance ($${balance.toFixed(2)} available). Please deposit funds.`);
      return;
    }

    setIsPlacingOrder(true);
    try {
      // 1. Create order
      await addDoc(collection(db, "users", user.uid, "orders"), {
        planId: `spot-${tradeSide}-${baseCurrency.toLowerCase()}`,
        planName: `${tradeSide.toUpperCase()} ${baseCurrency} Spot`,
        amount: parsedAmountNum,
        profit: 0,
        status: "running",
        createdAt: serverTimestamp()
      });

      // 2. Adjust user balance
      if (tradeSide === "buy") {
        await updateDoc(doc(db, "users", user.uid), {
          balance: increment(-parsedAmountNum),
          totalInvest: increment(parsedAmountNum)
        });
      } else {
        await updateDoc(doc(db, "users", user.uid), {
          balance: increment(parsedAmountNum)
        });
      }

      // 3. Create transaction
      await addDoc(collection(db, "users", user.uid, "transactions"), {
        type: "invest",
        amount: parsedAmountNum,
        status: "completed",
        trx: `TRD-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        createdAt: serverTimestamp()
      });

      // 4. Create notification
      await addDoc(collection(db, "users", user.uid, "notifications"), {
        title: `${tradeSide.toUpperCase()} ${baseCurrency} Order Executed`,
        message: `Your ${tradeSide.toUpperCase()} order of $${parsedAmountNum.toLocaleString()} (${estCrypto} ${baseCurrency}) was filled successfully at $${currentPriceNum.toLocaleString()}.`,
        type: "trade",
        read: false,
        createdAt: serverTimestamp()
      });

      setOrderSuccessMsg(`Successfully placed ${tradeSide.toUpperCase()} order for ${estCrypto} ${baseCurrency}!`);
      setTradeAmount("");
      setTimeout(() => setOrderSuccessMsg(null), 5000);
    } catch (err: any) {
      console.error("Order execution error:", err);
      setOrderErrorMsg(err.message || "Failed to execute order. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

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

        {/* If logged in: Show Buy and Sell Trade Placement Page. If NOT logged in: Show Please Login Box */}
        {user ? (
          <div 
            ref={tradePlacementRef}
            id="trade-placement-section"
            className="bg-[#16171a] rounded-2xl border border-white/5 p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6"
          >
            {/* Header with Market Pair & Balance */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-brand-blue font-bold">
                  <Zap size={20} />
                </div>
                <div>
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">Spot Trade Execution</div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    {baseCurrency} / TetherUS
                    <span className="text-[11px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-md font-semibold">
                      Live Market
                    </span>
                  </h3>
                </div>
              </div>

              {/* Available balance badge */}
              <div className="flex items-center gap-3 bg-[#0c0d10] px-4 py-2.5 rounded-xl border border-white/5 self-start sm:self-auto">
                <Wallet size={18} className="text-brand-blue shrink-0" />
                <div>
                  <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Available Balance</div>
                  <div className="text-sm font-bold text-white">
                    ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                  </div>
                </div>
                <button
                  onClick={() => navigate("/deposit")}
                  className="ml-2 px-2.5 py-1 bg-brand-blue/20 hover:bg-brand-blue/30 text-brand-blue border border-brand-blue/30 rounded-lg text-xs font-bold transition-all cursor-pointer"
                >
                  Deposit
                </button>
              </div>
            </div>

            {/* Buy / Sell Tabs */}
            <div className="grid grid-cols-2 gap-3 p-1.5 bg-[#0c0d10] rounded-xl border border-white/5">
              <button
                type="button"
                onClick={() => setTradeSide("buy")}
                className={`h-12 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  tradeSide === "buy"
                    ? "bg-brand-blue text-white shadow-lg shadow-brand-blue/20 scale-[1.01]"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <ArrowUpRight size={18} />
                Buy {baseCurrency}
              </button>
              <button
                type="button"
                onClick={() => setTradeSide("sell")}
                className={`h-12 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  tradeSide === "sell"
                    ? "bg-[#f6465d] text-white shadow-lg shadow-[#f6465d]/20 scale-[1.01]"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <ArrowDownLeft size={18} />
                Sell {baseCurrency}
              </button>
            </div>

            {/* Order Type: Market / Limit */}
            <div className="flex items-center gap-4">
              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider">Order Type:</div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setOrderType("market")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    orderType === "market"
                      ? "bg-white/15 text-white border border-white/20"
                      : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  Market (Instant)
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType("limit")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    orderType === "limit"
                      ? "bg-white/15 text-white border border-white/20"
                      : "text-gray-500 hover:text-gray-300"
                  }`}
                >
                  Limit
                </button>
              </div>
            </div>

            {/* Price input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-medium text-gray-400">
                <span>Execution Price</span>
                <span className="text-gray-500 font-mono">1 {baseCurrency} ≈ ${currentPriceNum.toLocaleString()} USD</span>
              </div>
              <div className="flex items-center bg-[#0c0d10] border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 font-mono">
                <span className="text-gray-500 mr-2 font-sans font-bold">$</span>
                <input
                  type="text"
                  readOnly={orderType === "market"}
                  value={orderType === "market" ? currentPriceNum.toLocaleString() : (limitPrice || currentPriceNum.toString())}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  className="bg-transparent flex-1 outline-none text-white font-bold text-base"
                />
                <span className="text-xs text-gray-500 font-sans font-bold uppercase ml-2">USD</span>
              </div>
            </div>

            {/* Amount input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-medium text-gray-400">
                <span>Order Amount (USD)</span>
                <span>Est. <strong className="text-brand-blue font-mono">{estCrypto} {baseCurrency}</strong></span>
              </div>
              <div className="flex items-center bg-[#0c0d10] border border-white/10 focus-within:border-brand-blue/50 rounded-xl px-4 py-3 transition-colors">
                <span className="text-gray-500 mr-2 font-bold">$</span>
                <input
                  type="number"
                  placeholder="0.00"
                  min="0"
                  step="any"
                  value={tradeAmount}
                  onChange={(e) => setTradeAmount(e.target.value)}
                  className="bg-transparent flex-1 outline-none text-white font-bold text-lg"
                />
                <span className="text-xs text-gray-500 font-bold uppercase ml-2">USD</span>
              </div>

              {/* Quick balance percentage buttons */}
              <div className="grid grid-cols-4 gap-2 pt-1">
                {[25, 50, 75, 100].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      const calculated = ((balance * pct) / 100).toFixed(2);
                      setTradeAmount(calculated);
                    }}
                    className="py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-400 hover:text-white border border-white/5 transition-colors cursor-pointer"
                  >
                    {pct}%
                  </button>
                ))}
              </div>

              {/* Quick dollar presets */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[50, 100, 250, 500, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTradeAmount(amt.toString())}
                    className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-brand-blue/15 hover:text-brand-blue text-[11px] font-bold text-gray-400 border border-white/5 transition-all cursor-pointer"
                  >
                    +${amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Error or Success Feedback */}
            {orderErrorMsg && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl flex items-center justify-between text-xs font-bold">
                <div className="flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0 text-red-500" />
                  <span>{orderErrorMsg}</span>
                </div>
                {orderErrorMsg.includes("deposit") && (
                  <button
                    onClick={() => navigate("/deposit")}
                    className="px-3 py-1 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-colors shrink-0 ml-2 cursor-pointer"
                  >
                    Deposit Now
                  </button>
                )}
              </div>
            )}

            {orderSuccessMsg && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl flex items-center gap-2 text-xs font-bold">
                <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
                <span>{orderSuccessMsg}</span>
              </div>
            )}

            {/* Fee & Summary Details */}
            <div className="bg-[#0c0d10] p-4 rounded-xl border border-white/5 space-y-2 text-xs">
              <div className="flex justify-between text-gray-400">
                <span>Trading Fee</span>
                <span className="text-emerald-500 font-bold">0.00% (Zero Fee Spot)</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Total Crypto Received / Sold</span>
                <span className="text-white font-mono font-bold">≈ {estCrypto} {baseCurrency}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Order Execution</span>
                <span className="text-gray-300 font-semibold">Immediate Spot Fill</span>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              type="button"
              disabled={isPlacingOrder}
              onClick={handlePlaceOrder}
              className={`w-full h-14 rounded-xl font-bold text-base flex items-center justify-center gap-2 shadow-2xl transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                tradeSide === "buy"
                  ? "bg-brand-blue hover:bg-brand-blue/90 text-white shadow-brand-blue/25 hover:scale-[1.01] active:scale-[0.99]"
                  : "bg-[#f6465d] hover:bg-[#f6465d]/90 text-white shadow-[#f6465d]/25 hover:scale-[1.01] active:scale-[0.99]"
              }`}
            >
              {isPlacingOrder ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Executing Order...
                </>
              ) : tradeSide === "buy" ? (
                <>
                  <ArrowUpRight size={20} />
                  Place Buy Order · {estCrypto} {baseCurrency}
                </>
              ) : (
                <>
                  <ArrowDownLeft size={20} />
                  Place Sell Order · {estCrypto} {baseCurrency}
                </>
              )}
            </button>

            {/* Recent Orders for this asset */}
            {userOrders.length > 0 && (
              <div className="pt-4 border-t border-white/5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                    <Clock size={14} className="text-brand-blue" />
                    My Recent Orders
                  </div>
                  <span className="text-[11px] text-gray-500 font-semibold">{userOrders.length} records</span>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
                  {userOrders.map((ord, idx) => {
                    const isBuy = ord.planName?.toLowerCase().includes("buy") || ord.planId?.includes("buy");
                    return (
                      <div
                        key={ord.id || idx}
                        className="bg-[#0c0d10] p-3 rounded-xl border border-white/5 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            isBuy ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" : "bg-red-500/15 text-red-400 border border-red-500/20"
                          }`}>
                            {isBuy ? "BUY" : "SELL"}
                          </span>
                          <div>
                            <div className="font-bold text-white">{ord.planName || `${baseCurrency} Spot`}</div>
                            <div className="text-[10px] text-gray-500">
                              {ord.createdAt?.toDate ? ord.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-bold text-white">${Number(ord.amount || 0).toLocaleString()}</div>
                          <div className="text-[10px] text-emerald-500 font-semibold uppercase">{ord.status || "Active"}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Please Login Section Card - Shown only when user is NOT logged in */
          <div 
            onClick={() => navigate("/login")}
            className="bg-[#16171a] hover:bg-[#1a1c22] rounded-2xl p-8 sm:p-12 border border-white/5 hover:border-brand-blue/50 flex flex-col items-center justify-center text-center cursor-pointer group transition-all duration-300 hover:shadow-2xl hover:shadow-brand-blue/10 relative overflow-hidden"
            title="Click to Login or Register"
          >
            {/* Subtle hover gradient illumination */}
            <div className="absolute inset-0 bg-gradient-to-b from-brand-blue/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/5 group-hover:border-brand-blue/40 group-hover:bg-brand-blue/10 group-hover:scale-110 transition-all duration-300 shadow-inner">
              <User className="text-gray-500 group-hover:text-brand-blue transition-colors duration-300" size={40} strokeWidth={1.5} />
            </div>

            <p className="text-gray-200 group-hover:text-white text-lg sm:text-xl font-bold mb-2 transition-colors">
              Please login to explore your order
            </p>
            <p className="text-gray-400 text-sm max-w-[280px] mb-6">
              Access your personal dashboard and manage your trades
            </p>

            {/* Action buttons: Register & Login */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs z-10">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/login");
                }}
                className="w-full sm:flex-1 h-11 bg-brand-blue hover:bg-brand-blue/90 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-brand-blue/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <LogIn size={16} />
                Log In
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/register");
                }}
                className="w-full sm:flex-1 h-11 bg-white/5 hover:bg-white/10 text-gray-200 hover:text-white border border-white/10 hover:border-white/20 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <UserPlus size={16} />
                Register
              </button>
            </div>

            <div className="mt-4 flex items-center gap-1.5 text-xs text-gray-500 group-hover:text-gray-400 transition-colors z-10">
              <span>New here?</span>
              <span 
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/register");
                }}
                className="text-brand-blue font-semibold hover:underline"
              >
                Create free account
              </span>
              <ArrowRight size={12} className="text-brand-blue group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        )}
      </div>

      {/* Floating Sticky Bottom Actions (Fixed as in the screenshot) */}
      <div className="h-[80px] bg-[#0c0d10] border-t border-white/5 flex items-center px-4 gap-4 pb-safe">
        <button 
          onClick={() => {
            if (user) {
              setTradeSide("buy");
              tradePlacementRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
            } else {
              navigate("/login");
            }
          }}
          className="flex-1 h-[52px] bg-brand-blue rounded-xl font-bold text-white hover:bg-brand-blue/90 transition-all shadow-xl shadow-brand-blue/20 uppercase tracking-widest text-[15px] active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowUpRight size={18} />
          Buy {baseCurrency}
        </button>
        <button 
          onClick={() => {
            if (user) {
              setTradeSide("sell");
              tradePlacementRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
            } else {
              navigate("/login");
            }
          }}
          className="flex-1 h-[52px] bg-[#f6465d] rounded-xl font-bold text-white hover:bg-[#f6465d]/90 transition-all shadow-xl shadow-[#f6465d]/20 uppercase tracking-widest text-[15px] active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowDownLeft size={18} />
          Sell {baseCurrency}
        </button>
      </div>
    </motion.div>
  );
}
