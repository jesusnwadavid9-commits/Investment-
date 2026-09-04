import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboard, 
  Wallet, 
  History, 
  ArrowUpRight, 
  ArrowDownLeft, 
  TrendingUp, 
  Settings, 
  LogOut, 
  Bell,
  Menu,
  MoreVertical,
  X,
  CreditCard,
  Briefcase,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  User as UserIcon,
  Search,
  Bot,
  Cpu,
  Zap,
  ShoppingBag,
  LineChart,
  Shield,
  Mail,
  Home
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { auth, db } from "../lib/firebase";
import { doc, getDoc, onSnapshot, collection, query, orderBy, limit, updateDoc, addDoc, serverTimestamp, increment } from "firebase/firestore";
import { signOut, sendEmailVerification } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { useSystemConfig } from "./SystemConfigContext";

interface UserDashboardProps {
  onLogout: () => void;
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  // In a real app we might show a toast, but for debugging we'll keep the console log
}

export default function UserDashboard({ onLogout }: UserDashboardProps) {
  const navigate = useNavigate();
  const { configs } = useSystemConfig();
  const activeGateways = configs.gateways.filter(g => g.enabled);
  const [userData, setUserData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [lastTab, setLastTab] = useState("overview");
  const [isBotLive, setIsBotLive] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Email verification barrier state
  const [isEmailVerified, setIsEmailVerified] = useState<boolean>(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [verificationSuccess, setVerificationSuccess] = useState<string | null>(null);

  const handleCheckVerification = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setIsVerifying(true);
    setVerificationError(null);
    setVerificationSuccess(null);
    try {
      await user.reload();
      setIsEmailVerified(user.emailVerified);
      if (user.emailVerified) {
        setVerificationSuccess("Successfully verified! Your dashboard is now fully unlocked.");
      } else {
        setVerificationError("Verification still pending. Please check your Gmail inbox and click the verification link.");
      }
    } catch (err: any) {
      setVerificationError(err.message || "Failed to contact verification server. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendVerification = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setIsVerifying(true);
    setVerificationError(null);
    setVerificationSuccess(null);
    try {
      const actionCodeSettings = {
        url: window.location.origin + "/verify-email?redirect=true",
        handleCodeInApp: false,
      };
      await sendEmailVerification(user, actionCodeSettings);
      setVerificationSuccess("Verification email resent successfully! Please check your Gmail inbox (and your spam folder).");
    } catch (err: any) {
      setVerificationError(err.message || "Failed to resend. Please try again in a few minutes.");
    } finally {
      setIsVerifying(false);
    }
  };
  
  // Investment Order Form State
  const [selectedCrypto, setSelectedCrypto] = useState("BTC");
  const [orderAmount, setOrderAmount] = useState("");
  const [orderSide, setOrderSide] = useState("buy"); // buy or sell
  const [orderType, setOrderType] = useState("market"); // limit or market
  const [isOrdering, setIsOrdering] = useState(false);

  // AI Intelligence Trading Simulation State
  const [botStatus, setBotStatus] = useState<"idle" | "analyzing" | "positioning" | "trading" | "profit-locking" | "closing" | "completed">("idle");
  const [livePrice, setLivePrice] = useState(0);
  const [liveProfit, setLiveProfit] = useState(0);
  const [tradeDetails, setTradeDetails] = useState<any>(null);
  const [botLogs, setBotLogs] = useState<any[]>([]);
  const [availableCurrencies, setAvailableCurrencies] = useState<any[]>([]);
  const [fiatCurrencies, setFiatCurrencies] = useState<any[]>([]);

  // Simulation Logic
  useEffect(() => {
    let interval: any;
    let timeout: any;

    if (isBotLive && tradeDetails) {
      const { asset, amount, side } = tradeDetails;
      setBotStatus("analyzing");
      setBotLogs([{ time: new Date().toLocaleTimeString(), action: `Analyzing ${asset} Market Trends`, status: "Processing", color: "text-brand-blue" }]);
      
      // Step 1: Positioning
      timeout = setTimeout(() => {
        setBotStatus("positioning");
        setBotLogs(prev => [
          { time: new Date().toLocaleTimeString(), action: `Determining Optimal Entry for ${side.toUpperCase()}`, status: "Success", color: "text-brand-blue" },
          ...prev
        ]);
        
        // Step 2: Trading
        timeout = setTimeout(() => {
          setBotStatus("trading");
          setLivePrice(asset === 'BTC' ? 64000 : asset === 'ETH' ? 3400 : 140);
          setBotLogs(prev => [
            { time: new Date().toLocaleTimeString(), action: `Position Opened: ${side.toUpperCase()} ${asset}`, status: "Live", color: "text-emerald-500" },
            ...prev
          ]);

          // Price Fluctuation
          interval = setInterval(() => {
            setLivePrice(prev => prev + (Math.random() - 0.48) * 10);
            setLiveProfit(prev => {
              const change = (Math.random() - 0.4) * 5; // Slight bias towards profit
              return parseFloat((prev + change).toFixed(2));
            });
          }, 2000);

          // Step 3: Closing when "market goes against" (simulated after 20s)
          timeout = setTimeout(() => {
            setBotStatus("profit-locking");
            setBotLogs(prev => [
              { time: new Date().toLocaleTimeString(), action: "Market Volatility Detected: Adjusting Risk", status: "Warning", color: "text-amber-500" },
              ...prev
            ]);

            timeout = setTimeout(() => {
              setBotStatus("closing");
              clearInterval(interval);
              setBotLogs(prev => [
                { time: new Date().toLocaleTimeString(), action: "Closing Position to Secure Profits", status: "Pending", color: "text-red-500" },
                ...prev
              ]);

              // Final Profit Settlement
              timeout = setTimeout(async () => {
                const finalProfit = liveProfit;
                const user = auth.currentUser;
                if (user && finalProfit > 0) {
                  try {
                    const userRef = doc(db, "users", user.uid);
                    await updateDoc(userRef, {
                      balance: increment(finalProfit),
                      totalProfit: increment(finalProfit)
                    });

                    await addDoc(collection(db, "users", user.uid, "transactions"), {
                      amount: finalProfit,
                      type: "trade-profit",
                      status: "completed",
                      trx: `TRD-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
                      createdAt: serverTimestamp()
                    });

                    await addDoc(collection(db, "users", user.uid, "orders"), {
                      planId: "ai-auto",
                      amount: amount,
                      profit: finalProfit,
                      status: "completed",
                      planName: `AI ${side.toUpperCase()} ${asset}`,
                      createdAt: serverTimestamp()
                    });

                    // Add Notification
                    await addDoc(collection(db, "users", user.uid, "notifications"), {
                      title: "Profit Realized",
                      message: `Your AI bot successfully closed a ${side.toUpperCase()} position on ${asset} with a profit of $${finalProfit.toFixed(2)}.`,
                      type: "profit",
                      read: false,
                      createdAt: serverTimestamp()
                    });
                  } catch (e) {
                    console.error("Failed to settle profit:", e);
                  }
                }

                setBotStatus("completed");
                setBotLogs(prev => [
                  { time: new Date().toLocaleTimeString(), action: `Trade Settled: Profit +$${finalProfit}`, status: "Success", color: "text-emerald-500" },
                  ...prev
                ]);
                
                // Show completion and stop bot after 5s
                timeout = setTimeout(() => {
                  setIsBotLive(false);
                  setBotStatus("idle");
                  setLiveProfit(0);
                  setTradeDetails(null);
                }, 5000);

              }, 4000);
            }, 4000);
          }, 15000);
        }, 3000);
      }, 3000);
    }

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [isBotLive, tradeDetails]);

  const performanceData = [
    { name: 'Mon', balance: 2500, profit: 120 },
    { name: 'Tue', balance: 3200, profit: 450 },
    { name: 'Wed', balance: 2800, profit: -100 },
    { name: 'Thu', balance: 3800, profit: 800 },
    { name: 'Fri', balance: 4200, profit: 600 },
    { name: 'Sat', balance: 3900, profit: -200 },
    { name: 'Sun', balance: 4800, profit: 900 },
  ];

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    setIsEmailVerified(user.emailVerified);

    if (!user.emailVerified) {
      return;
    }

    const userPath = `users/${user.uid}`;
    // Real-time listener for user data
    const unsubUser = onSnapshot(doc(db, "users", user.uid), (doc) => {
      if (doc.exists()) {
        setUserData(doc.data());
      } else {
        signOut(auth).then(() => {
          onLogout();
          alert("Your account has been deactivated or deleted by an administrator.");
        });
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, userPath);
    });

    // Recent transactions
    const trxPath = `users/${user.uid}/transactions`;
    const qTrx = query(
      collection(db, "users", user.uid, "transactions"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const unsubTrx = onSnapshot(qTrx, (snapshot) => {
      setTransactions(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, trxPath);
    });

    // Recent orders
    const ordersPath = `users/${user.uid}/orders`;
    const qOrders = query(
      collection(db, "users", user.uid, "orders"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const unsubOrders = onSnapshot(qOrders, (snapshot) => {
      setOrders(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, ordersPath);
    });

    // Notifications
    const notificationsPath = `users/${user.uid}/notifications`;
    const qNotif = query(
      collection(db, "users", user.uid, "notifications"),
      orderBy("createdAt", "desc"),
      limit(10)
    );
    const unsubNotif = onSnapshot(qNotif, (snapshot) => {
      setNotifications(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, notificationsPath);
    });

    // Real-time listener for currencies
    const unsubCurrencies = onSnapshot(collection(db, "currencies"), (snapshot) => {
      const allCurrencies = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      const crypto = allCurrencies.filter((c: any) => c.isCrypto && c.status === 'active').sort((a: any, b: any) => (a.ranking || 999) - (b.ranking || 999));
      const fiat = allCurrencies.filter((c: any) => !c.isCrypto && c.status === 'active');
      
      setAvailableCurrencies(crypto);
      setFiatCurrencies(fiat);
      
      // Update selected crypto if it's not in the list anymore
      if (crypto.length > 0 && !crypto.find((c: any) => c.symbol === selectedCrypto)) {
        // setSelectedCrypto(crypto[0].symbol); // Commented to prevent infinite loop if used incorrectly in state
      }
    }, (err) => {
      console.warn("Currencies listener error:", err);
    });

    return () => {
      unsubUser();
      unsubTrx();
      unsubOrders();
      unsubNotif();
      unsubCurrencies();
    };
  }, [isEmailVerified]);

  const handleLogout = async () => {
    await signOut(auth);
    onLogout();
  };

  const navItems = [
    { id: "overview", icon: LayoutDashboard, label: "Overview" },
    { id: "invest", icon: TrendingUp, label: "Investments" },
    { id: "manage-order", icon: ShoppingBag, label: "Manage Order" },
    { id: "trade-history", icon: LineChart, label: "Trade History" },
    { id: "ai-bot", icon: Cpu, label: "AI Trade Bot" },
    { id: "manage-wallet", icon: Shield, label: "Manage Wallet" },
    { id: "deposit", icon: Wallet, label: "Deposit Money" },
    { id: "deposit-history", icon: ArrowDownLeft, label: "Deposit History" },
    { id: "withdraw", icon: ArrowUpRight, label: "Withdraw" },
    { id: "withdraw-history", icon: History, label: "Withdraw History" },
    { id: "transactions", icon: History, label: "Transactions" },
    { id: "referrals", icon: Briefcase, label: "Referrals" },
    { id: "settings", icon: Settings, label: "Profile Settings" },
  ];

  const stats = [
    { label: "Total Deposit", value: `$${(userData?.totalDeposit || 0).toFixed(3)}`, icon: ArrowDownLeft, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Total Withdraw", value: `$${(userData?.totalWithdraw || 0).toFixed(3)}`, icon: ArrowUpRight, color: "text-red-500", bg: "bg-red-500/10" },
    { label: "Total Profit", value: `$${(userData?.totalProfit || 0).toFixed(3)}`, icon: TrendingUp, color: "text-amber-500", bg: "bg-amber-500/10" },
  ];

  if (!isEmailVerified) {
    return (
      <div className="min-h-screen w-full bg-[#0c0d10] text-white flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-brand-blue/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-md w-full relative z-10">
          <div className="bg-[#16171a] p-8 md:p-10 rounded-[2.5rem] border border-white/5 shadow-2xl relative text-center">
            <div className="w-20 h-20 bg-brand-blue/10 text-brand-blue rounded-full flex items-center justify-center mx-auto mb-6 glow-blue">
              <Mail size={40} className="animate-pulse" />
            </div>

            <h2 className="text-3xl font-bold mb-4 tracking-tight text-white">Verification Required</h2>
            
            <p className="text-gray-300 font-medium mb-6 leading-relaxed text-sm md:text-base">
              Check your Gmail inbox to verify your account by clicking the link on your mail inbox.
            </p>

            <p className="text-gray-500 text-xs mb-8">
              Your user dashboard will not function actively until your account is fully verified. Click the verification link in the welcome email sent to your registered address.
            </p>

            {/* Error Message */}
            <AnimatePresence>
              {verificationError && (
                <motion.div 
                   key="error-msg"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl flex items-center gap-2 text-xs font-bold mb-4 text-left"
                >
                  {verificationError}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success Message */}
            <AnimatePresence>
              {verificationSuccess && (
                <motion.div 
                   key="success-msg"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-4 py-3 rounded-xl flex items-center gap-2 text-xs font-bold mb-4 text-left"
                >
                  {verificationSuccess}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-3">
              <button
                disabled={isVerifying}
                onClick={handleCheckVerification}
                className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-brand-blue/90 transition-all text-sm md:text-base flex items-center justify-center gap-2 group shadow-xl shadow-brand-blue/10 disabled:opacity-50"
              >
                {isVerifying ? "Checking Status..." : "I have verified my email"}
              </button>

              <button
                disabled={isVerifying}
                onClick={handleResendVerification}
                className="w-full bg-white/5 text-gray-300 py-3.5 rounded-xl font-bold hover:bg-white/10 hover:text-white transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
              >
                Resend Verification Email
              </button>

              <button
                onClick={onLogout}
                className="w-full bg-red-500/5 text-red-500 py-3 rounded-xl font-bold hover:bg-red-500/10 transition-all text-sm flex items-center justify-center gap-2"
              >
                <LogOut size={16} />
                Logout Account
              </button>
            </div>

            <div className="flex justify-center mt-8">
              <Mail size={44} className="text-brand-blue/20 animate-bounce" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0c0d10] text-white flex overflow-hidden">
      {/* Sidebar Overlay for Mobile/Desktop when open */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 z-[210]"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 0, x: isSidebarOpen ? 0 : -280 }}
        className="fixed lg:sticky top-0 z-[220] h-screen bg-[#16171a] border-r border-white/5 flex flex-col pt-6 overflow-hidden shadow-2xl"
      >
        <div className="px-6 mb-8 flex items-center justify-between">
          <Link 
            to="/"
            className="flex items-center gap-2 cursor-pointer group"
            title="Go to Homepage"
          >
            <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-brand-blue/20 group-hover:scale-105 transition-transform">
              {configs.siteName.charAt(0)}
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight group-hover:text-brand-blue transition-colors block">{configs.siteName}</span>
              <span className="text-[10px] text-gray-500 font-semibold flex items-center gap-1 group-hover:text-gray-300 transition-colors">
                <Home size={10} className="text-brand-blue" /> Back to Home
              </span>
            </div>
          </Link>
          <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-white/5 rounded-lg transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>

        {/* Quick Back to Website button inside sidebar menu */}
        <div className="px-4 mb-3">
          <Link
            to="/"
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-bold text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-brand-blue/20 border border-white/5 hover:border-brand-blue/30 transition-all group cursor-pointer"
            title="Redirect back to Homepage"
          >
            <Home size={18} className="text-brand-blue group-hover:scale-110 transition-transform" />
            <span>Main Website Home</span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === 'deposit') {
                  navigate('/deposit');
                } else {
                  if (activeTab !== item.id) {
                    setLastTab(activeTab);
                    setActiveTab(item.id);
                  }
                }
                if (window.innerWidth < 1024) setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all group ${
                activeTab === item.id 
                  ? "bg-brand-blue text-white shadow-lg shadow-brand-blue/20" 
                  : "text-gray-500 hover:text-white hover:bg-white/5"
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? "" : "group-hover:text-brand-blue transition-colors"} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 space-y-4">
          {configs.kyc && (
            <div className="bg-[#0c0d10] p-4 rounded-2xl border border-white/5">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-8 h-8 ${userData?.isVerified ? 'bg-brand-blue/20 text-brand-blue' : 'bg-red-500/20 text-red-500'} rounded-full flex items-center justify-center`}>
                  <ShieldCheck size={16} />
                </div>
                <span className="text-xs font-bold text-gray-400">{userData?.isVerified ? 'Account Verified' : 'KYC Required'}</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className={`h-full ${userData?.isVerified ? 'bg-brand-blue' : 'bg-red-500'} ${userData?.isVerified ? 'w-full' : 'w-1/3'}`} />
              </div>
            </div>
          )}
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm text-red-500 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={20} />
            Logout Account
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto bg-[#0c0d10] relative">
        {/* Header */}
        <header className="sticky top-0 z-[200] bg-[#0c0d10]/80 backdrop-blur-xl border-b border-white/5 px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
              className="p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400 hover:text-white cursor-pointer"
              title="Toggle Menu"
            >
              <Menu size={24} />
            </button>

            {/* Home Icon Button to redirect back to the homepage of the main website */}
            <Link
              to="/"
              onClick={() => {
                navigate("/");
              }}
              className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-brand-blue/20 hover:text-white text-gray-300 border border-white/10 hover:border-brand-blue/40 rounded-xl transition-all text-xs font-bold cursor-pointer group shadow-sm"
              title="Back to Homepage of Main Website"
            >
              <Home size={18} className="text-brand-blue group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Home</span>
            </Link>

            <div className="hidden md:flex items-center gap-3 bg-[#16171a] px-4 py-2 rounded-xl border border-white/5 text-gray-500 focus-within:border-brand-blue focus-within:text-white transition-all">
              <Search size={18} />
              <input type="text" placeholder="Search..." className="bg-transparent outline-none text-sm font-medium w-40 md:w-60" />
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all relative"
              >
                <Bell size={20} />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-brand-blue rounded-full border-2 border-[#0c0d10]" />
                )}
              </button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-[320px] bg-[#16171a] border border-white/5 shadow-2xl rounded-[1.5rem] z-[300] overflow-hidden"
                  >
                    <div className="p-5 border-b border-white/5 flex items-center justify-between">
                      <h4 className="text-sm font-bold text-white">Notifications</h4>
                      <button className="text-[10px] font-bold text-brand-blue uppercase tracking-widest cursor-pointer hover:underline">Mark all as read</button>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((notif, i) => (
                          <div key={i} className={`p-5 border-b border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer ${!notif.read ? 'bg-brand-blue/5' : ''}`}>
                            <div className="flex items-start gap-4">
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                notif.type === 'profit' ? 'bg-emerald-500/10 text-emerald-500' :
                                notif.type === 'withdraw' ? 'bg-red-500/10 text-red-500' :
                                'bg-brand-blue/10 text-brand-blue'
                              }`}>
                                {notif.type === 'profit' ? <TrendingUp size={16} /> : <Bell size={16} />}
                              </div>
                              <div className="space-y-1">
                                <p className="text-xs font-bold text-white">{notif.title}</p>
                                <p className="text-[10px] text-gray-500 leading-relaxed font-medium">{notif.message}</p>
                                <p className="text-[9px] text-gray-600 font-bold">{notif.createdAt?.toDate ? notif.createdAt.toDate().toLocaleTimeString() : 'Just now'}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-10 text-center">
                          <Bell size={32} className="text-gray-800 mx-auto mb-3" />
                          <p className="text-xs text-gray-600 font-bold uppercase tracking-widest">No notifications yet</p>
                        </div>
                      )}
                    </div>
                    <div className="p-3 bg-[#0c0d10] text-center">
                      <button className="text-[10px] font-bold text-gray-500 hover:text-white transition-colors">Clear all history</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="h-8 w-[1px] bg-white/5 hidden md:block" />

            <div 
              onClick={() => {
                if (activeTab === "settings") {
                  setActiveTab(lastTab);
                } else {
                  setLastTab(activeTab);
                  setActiveTab("settings");
                }
              }}
              className="flex items-center gap-3 pl-2 pr-3 py-1.5 bg-[#16171a] hover:bg-white/5 rounded-2xl border border-white/5 transition-all cursor-pointer group"
            >
              <div className="w-8 h-8 bg-brand-blue/20 rounded-full flex items-center justify-center text-brand-blue font-bold text-xs">
                {userData?.username?.substring(0, 2).toUpperCase() || "AI"}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-bold text-white group-hover:text-brand-blue transition-colors">{userData?.username || "Investor"}</div>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{userData?.email || "verified"}</div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-10">
          {activeTab === 'overview' && (
            <>
              {/* Wallet Overview Section */}
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Wallet Overview</h2>
                  <p className="text-sm text-gray-500 font-medium">Available wallet balance including the converted total balance</p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-3 text-white">
                    <Wallet size={32} className="text-brand-blue" />
                    <div className="text-3xl md:text-4xl font-bold tracking-tight">
                      ${(userData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <p className="text-sm font-bold text-white uppercase tracking-widest">Estimated Total Balance</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                  <div className="bg-[#16171a] p-6 rounded-3xl border border-white/5 space-y-6 max-w-md">
                    {fiatCurrencies.slice(0, 5).map((item, idx) => (
                      <div key={idx} className={`flex items-center justify-between group cursor-pointer ${idx !== fiatCurrencies.slice(0, 5).length - 1 ? "pb-6 border-b border-white/5" : ""}`}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-brand-blue/10 rounded-full flex items-center justify-center font-bold text-xs shadow-lg text-brand-blue">
                            {item.symbol?.substring(0, 1)}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white group-hover:text-brand-blue transition-colors">{item.name}</div>
                            <div className="text-[10px] text-gray-500 font-bold tracking-widest">{item.symbol}</div>
                          </div>
                        </div>
                        <div className="text-lg font-bold text-white">
                          {(userData?.balance * (item.rate || 1)).toFixed(2)}
                        </div>
                      </div>
                    ))}
                    {fiatCurrencies.length === 0 && (
                      <p className="text-xs text-gray-500 italic">No alternative currencies available</p>
                    )}

                    {fiatCurrencies.length > 5 && (
                      <button className="w-full flex items-center justify-center gap-2 py-4 mt-2 bg-transparent hover:bg-white/5 border border-white/10 rounded-2xl text-white font-bold text-sm transition-all">
                        <ChevronDown size={18} />
                        Show More
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-3 md:mt-10 self-start">
                    <button 
                      onClick={() => navigate("/deposit")}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-[1.5rem] font-bold flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20"
                    >
                      <Wallet size={18} />
                      Deposit
                    </button>
                    <button 
                      onClick={() => {
                        setLastTab(activeTab);
                        setActiveTab("withdraw");
                      }}
                      className="bg-white/5 hover:bg-white/10 text-white px-8 py-4 rounded-[1.5rem] font-bold flex items-center gap-2 border border-white/10 transition-all"
                    >
                      <ArrowUpRight size={18} />
                      Withdraw
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-[#16171a] p-6 rounded-[2rem] border border-white/5 shadow-xl group hover:border-brand-blue/30 transition-all"
                  >
                    <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <stat.icon size={24} />
                    </div>
                    <div className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-1">{stat.label}</div>
                    <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                  </motion.div>
                ))}
              </div>

              {/* Highlighted/Featured Currencies */}
              {availableCurrencies.filter(c => c.highlight).length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                       <Zap className="text-amber-500" size={18} />
                       Featured Assets
                    </h3>
                  </div>
                  <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none">
                    {availableCurrencies.filter(c => c.highlight).map((coin, idx) => (
                      <motion.div 
                        key={coin.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="min-w-[200px] bg-gradient-to-br from-brand-blue/10 to-transparent border border-brand-blue/20 p-5 rounded-2xl group cursor-pointer hover:border-brand-blue transition-all"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-brand-blue font-bold shadow-inner">
                            {coin.symbol?.substring(0, 1)}
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white uppercase">{coin.symbol}</div>
                            <div className="text-[10px] text-gray-500 font-bold">{coin.name}</div>
                          </div>
                        </div>
                        <div className="flex items-end justify-between">
                          <div className="text-lg font-bold">${coin.price?.toLocaleString()}</div>
                          <div className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">+2.5%</div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Transactions Table */}
              <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <History className="text-brand-blue" size={22} />
                    Recent Activity
                  </h3>
                  <button 
                    onClick={() => {
                      setLastTab(activeTab);
                      setActiveTab("transactions");
                    }}
                    className="text-brand-blue font-bold text-sm flex items-center gap-1 hover:underline transition-all"
                  >
                    View All <ChevronRight size={16} />
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-separate border-spacing-y-3">
                    <thead>
                      <tr className="text-gray-500 text-xs font-bold uppercase tracking-widest">
                        <th className="px-6 py-2">ID</th>
                        <th className="px-6 py-2">Type</th>
                        <th className="px-6 py-2">Amount</th>
                        <th className="px-6 py-2">Status</th>
                        <th className="px-6 py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.length > 0 ? (
                        transactions.map((trx, idx) => (
                          <tr key={idx} className="bg-[#0c0d10] transition-colors hover:bg-[#1f2024] cursor-pointer group">
                            <td className="px-6 py-5 rounded-l-2xl border-l border-t border-b border-white/5">
                              <span className="font-mono text-xs font-bold text-gray-400 group-hover:text-white transition-colors">{trx.trx}</span>
                            </td>
                            <td className="px-6 py-5 border-t border-b border-white/5">
                              <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest ${
                                trx.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-500' :
                                trx.type === 'withdraw' ? 'bg-red-500/10 text-red-500' :
                                'bg-brand-blue/10 text-brand-blue'
                              }`}>
                                {trx.type}
                              </span>
                            </td>
                            <td className="px-6 py-5 border-t border-b border-white/5">
                              <span className="font-bold text-white">${trx.amount.toFixed(2)}</span>
                            </td>
                            <td className="px-6 py-5 border-t border-b border-white/5">
                              <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${trx.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                <span className="text-xs font-bold text-gray-400 capitalize">{trx.status}</span>
                              </div>
                            </td>
                            <td className="px-6 py-5 rounded-r-2xl border-r border-t border-b border-white/5 text-gray-500 text-xs font-medium">
                              {trx.createdAt?.toDate ? trx.createdAt.toDate().toLocaleDateString() : 'Just now'}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-20 bg-[#0c0d10] rounded-2xl border border-dashed border-white/10">
                            <History size={48} className="text-gray-700 mx-auto mb-4" />
                            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No activity recorded yet</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'invest' && (
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">Investment Portfolio</h2>
                  <p className="text-gray-500 font-medium">Monitor your investment performance and track your AI-generated profits.</p>
                </div>
                <div className="bg-[#16171a] px-6 py-4 rounded-3xl border border-brand-blue/20 flex flex-col items-end shadow-xl shadow-brand-blue/5">
                  <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Total Investment Balance</div>
                  <div className="text-2xl font-bold text-white tracking-tight">
                    ${((userData?.balance || 0) + (userData?.totalProfit || 0)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              </div>

              {/* Investment Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-[#16171a] p-6 rounded-[2rem] border border-white/5 shadow-xl group hover:border-brand-blue/30 transition-all"
                  >
                    <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <stat.icon size={24} />
                    </div>
                    <div className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-1">{stat.label}</div>
                    <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                  </motion.div>
                ))}
              </div>

              {/* Charts and Active Orders area */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl min-h-[400px]">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                      <TrendingUp className="text-emerald-500" size={20} />
                      Profit Analytics
                    </h3>
                    <div className="flex items-center gap-2 bg-[#0c0d10] p-1 rounded-xl border border-white/5">
                      <button className="px-3 py-1.5 bg-brand-blue text-white rounded-lg text-xs font-bold shadow-lg shadow-brand-blue/20 transition-all">Weekly</button>
                      <button className="px-3 py-1.5 text-gray-500 hover:text-white rounded-lg text-xs font-bold transition-all">Monthly</button>
                    </div>
                  </div>
                  
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={performanceData}>
                        <defs>
                          <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                        <XAxis 
                          dataKey="name" 
                          stroke="#6b7280" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false} 
                          dy={10}
                        />
                        <YAxis 
                          stroke="#6b7280" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false} 
                          tickFormatter={(value) => `$${value}`}
                        />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#16171a', 
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: '16px',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            fontSize: '12px',
                            fontWeight: 'bold'
                          }}
                          itemStyle={{ padding: '2px 0' }}
                          cursor={{ stroke: '#3b82f6', strokeWidth: 2 }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="balance" 
                          stroke="#3b82f6" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorBalance)" 
                          animationDuration={2000}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* New Order Form */}
                  <div className="bg-[#16171a] rounded-[2.5rem] border border-brand-blue/30 p-8 shadow-xl relative overflow-hidden">
                    <div className="relative z-10">
                      <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <ShoppingBag className="text-brand-blue" size={20} />
                        Place New Order
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <button 
                            onClick={() => setOrderSide("buy")}
                            className={`py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${orderSide === 'buy' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-[#0c0d10] text-gray-500 border border-white/5'}`}
                          >
                            Buy
                          </button>
                          <button 
                            onClick={() => setOrderSide("sell")}
                            className={`py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${orderSide === 'sell' ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-[#0c0d10] text-gray-500 border border-white/5'}`}
                          >
                            Sell
                          </button>
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Select Asset</label>
                          <select 
                            value={selectedCrypto}
                            onChange={(e) => setSelectedCrypto(e.target.value)}
                            className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-brand-blue/50"
                          >
                            {availableCurrencies.filter(c => c.tradeStatus !== false).map(c => (
                              <option key={c.id} value={c.symbol}>{c.name} ({c.symbol})</option>
                            ))}
                            {availableCurrencies.filter(c => c.tradeStatus !== false).length === 0 && (
                              <option value="">No tradeable assets</option>
                            )}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center pl-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Amount (USD)</label>
                            <span className="text-[10px] font-bold text-brand-blue">Bal: ${(userData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                          </div>
                          <input 
                            type="number"
                            value={orderAmount}
                            onChange={(e) => setOrderAmount(e.target.value)}
                            placeholder="0.00"
                            className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-brand-blue/50 transition-all font-mono"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest pl-1">Order Execution</label>
                          <div className="flex items-center gap-2 p-1 bg-[#0c0d10] rounded-xl border border-white/5">
                            <button 
                              onClick={() => setOrderType("market")}
                              className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${orderType === 'market' ? 'bg-white/10 text-white' : 'text-gray-500'}`}
                            >
                              Market
                            </button>
                            <button 
                              onClick={() => setOrderType("limit")}
                              className={`flex-1 py-2 rounded-lg text-[10px] font-bold uppercase transition-all ${orderType === 'limit' ? 'bg-white/10 text-white' : 'text-gray-500'}`}
                            >
                              Limit
                            </button>
                          </div>
                        </div>

                        <button 
                          disabled={!orderAmount || isOrdering || isBotLive}
                          onClick={() => {
                            if (!orderAmount || parseFloat(orderAmount) <= 0) return;
                            setIsOrdering(true);
                            setTimeout(() => {
                              setIsOrdering(false);
                              setTradeDetails({
                                asset: selectedCrypto,
                                amount: parseFloat(orderAmount),
                                side: orderSide,
                                type: orderType
                              });
                              setOrderAmount("");
                              setIsBotLive(true);
                              if (activeTab !== "ai-bot") {
                                setLastTab(activeTab);
                                setActiveTab("ai-bot");
                              }
                            }, 1500);
                          }}
                          className={`w-full py-4 rounded-xl font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-2 ${
                            !orderAmount || isOrdering || isBotLive
                            ? 'bg-white/5 text-gray-500 cursor-not-allowed' 
                            : 'bg-brand-blue text-white shadow-brand-blue/20 hover:glow-blue'
                          }`}
                        >
                          {isOrdering ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          ) : isBotLive ? (
                            <>Bot Busy</>
                          ) : (
                            <>
                              Place {orderSide.toUpperCase()} Order
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full blur-3xl -mr-16 -mt-16" />
                  </div>

                  <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl relative overflow-hidden">
                    <div className="relative z-10">
                      <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <CreditCard className="text-brand-blue" size={20} />
                        Active Investment Orders
                      </h3>
                      <div className="space-y-4">
                        {orders.length > 0 ? (
                          orders.map((order, idx) => (
                            <div key={idx} className="bg-[#0c0d10] p-4 rounded-2xl border border-white/5 flex items-center justify-between group cursor-pointer hover:border-brand-blue/50 transition-all">
                              <div>
                                <div className="text-sm font-bold text-white mb-0.5">{order.planName}</div>
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">${order.amount} Investment</div>
                              </div>
                              <div className="text-right">
                                <div className="text-emerald-500 font-bold text-sm">+${order.profit}</div>
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{order.status}</div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-6">
                            <Briefcase size={32} className="text-gray-700 mx-auto mb-4" />
                            <p className="text-xs text-gray-500 font-medium">No live trade orders found.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Investment stats overview cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#16171a] p-8 rounded-[2.5rem] border border-white/5 shadow-xl relative overflow-hidden group">
                  <div className="relative z-10">
                    <div className="w-12 h-12 bg-brand-blue/10 text-brand-blue rounded-2xl flex items-center justify-center mb-4">
                      <TrendingUp size={24} />
                    </div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Total ROI</div>
                    <div className="text-4xl font-bold text-emerald-500 tracking-tight">
                      {userData?.totalDeposit > 0 
                        ? (((userData?.totalProfit || 0) / (userData?.totalDeposit || 1)) * 100).toFixed(2) 
                        : "0.00"}%
                    </div>
                    <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mt-2">Weighted average return</p>
                  </div>
                  <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all" />
                </div>

                <div className="bg-[#16171a] p-8 rounded-[2.5rem] border border-white/5 shadow-xl relative overflow-hidden group">
                  <div className="relative z-10">
                    <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mb-4">
                      <Zap size={24} />
                    </div>
                    <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Active Profit</div>
                    <div className="text-4xl font-bold text-white tracking-tight">
                      ${userData?.totalProfit?.toFixed(2) || "0.00"}
                    </div>
                    <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mt-2 text-emerald-500">Auto-compounding active</p>
                  </div>
                  <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all" />
                </div>

                <div className="bg-brand-blue p-8 rounded-[2.5rem] shadow-2xl shadow-brand-blue/20 relative overflow-hidden group cursor-pointer" onClick={() => navigate("/deposit")}>
                  <div className="relative z-10">
                    <div className="w-12 h-12 bg-white/20 text-white rounded-2xl flex items-center justify-center mb-4">
                      <Wallet size={24} />
                    </div>
                    <div className="text-xs font-bold text-white/70 uppercase tracking-widest mb-2 capitalize">Next Payout</div>
                    <div className="text-4xl font-bold text-white tracking-tight">
                      in 4 days
                    </div>
                    <div className="text-[10px] text-white/50 font-bold uppercase tracking-widest mt-2 flex items-center gap-1">
                      <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                      Processing Weekly ROI
                    </div>
                  </div>
                  <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                </div>
              </div>

              {/* Weekly Payout Track Record */}
              <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                 <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                       <LineChart className="text-brand-blue" size={22} />
                       Weekly Profit Track Record
                    </h3>
                    <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-3 py-1 bg-[#0c0d10] rounded-lg border border-white/5">
                      Last 5 Payouts
                    </div>
                 </div>

                 <div className="space-y-4">
                    {[
                      { week: "Week 19, 2026", amount: "$450.20", roi: "+2.4%", status: "Paid", color: "text-emerald-500" },
                      { week: "Week 18, 2026", amount: "$380.15", roi: "+1.9%", status: "Paid", color: "text-emerald-500" },
                      { week: "Week 17, 2026", amount: "$520.40", roi: "+4.2%", status: "Paid", color: "text-emerald-500" },
                      { week: "Week 16, 2026", amount: "$290.00", roi: "+1.5%", status: "Paid", color: "text-emerald-500" },
                      { week: "Week 15, 2026", amount: "$410.80", roi: "+2.1%", status: "Paid", color: "text-emerald-500" },
                    ].map((track, i) => (
                      <div key={i} className="bg-[#0c0d10] p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 group hover:border-brand-blue/30 transition-all">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-500">
                             <div className="font-bold text-sm tracking-tight">{i+1}</div>
                          </div>
                          <div>
                            <div className="text-sm font-bold text-white">{track.week}</div>
                            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Scheduled Friday Payout</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between md:justify-end gap-10">
                          <div className="text-right sm:text-left">
                            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Profit Yield</div>
                            <div className={`font-bold ${track.color}`}>{track.amount} ({track.roi})</div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Status</div>
                            <div className="flex items-center gap-1.5 justify-end">
                               <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                               <span className="text-xs font-bold text-emerald-500 uppercase">{track.status}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>

              {/* Re-investment Guide */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
                 <div className="bg-gradient-to-br from-brand-blue/5 to-brand-blue/10 border border-brand-blue/20 p-8 rounded-[2.5rem] flex flex-col items-center text-center">
                    <Bot size={48} className="text-brand-blue mb-4 animate-bounce" />
                    <h4 className="text-xl font-bold mb-2 text-white">Compound Your Profits</h4>
                    <p className="text-sm text-gray-400 mb-6 max-w-sm">Automatically re-invest your weekly profits to maximize your AI Trading yield over time.</p>
                    <button className="bg-brand-blue text-white px-8 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest hover:glow-blue transition-all">Enable Auto-Compound</button>
                 </div>
                 
                 <div className="bg-[#16171a] border border-white/5 p-8 rounded-[2.5rem] flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-brand-blue">
                        <ShieldCheck size={28} />
                      </div>
                      <div className="text-left">
                        <h4 className="text-lg font-bold text-white">Secured by AI Invariants</h4>
                        <p className="text-xs text-gray-500">Your funds are protected by the {configs.siteName} Zero-Loss Protocol.</p>
                      </div>
                    </div>
                    <div className="p-4 bg-[#0c0d10] rounded-2xl border border-white/5 text-xs text-gray-400 font-medium leading-relaxed">
                      "{configs.siteName} uses a proprietary risk-mitigation algorithm that ensures your principal investment remains untouched while trading volatile crypto markets."
                    </div>
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'manage-order' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Open Order</h2>
                <div className="flex items-center gap-6 overflow-x-auto pb-2 scrollbar-none border-b border-white/5">
                  {["Open", "Completed", "Pending", "Canceled", "History"].map((tab, i) => (
                    <button key={tab} className={`text-base font-medium whitespace-nowrap pb-4 relative ${i === 0 ? "text-white" : "text-gray-500"}`}>
                      {tab}
                      {i === 0 && <div className="absolute bottom-0 left-0 w-full h-1 bg-brand-blue rounded-full" />}
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <div className="relative group">
                    <select className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-3.5 appearance-none text-sm font-medium text-gray-400 focus:text-white outline-none focus:border-brand-blue/50 transition-all cursor-pointer">
                      <option value="all">Order Type: All</option>
                      <option value="limit">Limit</option>
                      <option value="market">Market</option>
                      <option value="stop-limit">Stop Limit Order</option>
                    </select>
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                      <ChevronDown size={18} />
                    </div>
                  </div>
                  
                  <div className="relative group">
                    <select className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-3.5 appearance-none text-sm font-medium text-gray-400 focus:text-white outline-none focus:border-brand-blue/50 transition-all cursor-pointer">
                      <option value="all">Order Side: All</option>
                      <option value="buy">Buy</option>
                      <option value="sell">Sell</option>
                    </select>
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                      <ChevronDown size={18} />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1 group">
                      <input 
                        type="text" 
                        placeholder="Pair,coin,currency..." 
                        className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-3.5 text-sm font-medium outline-none focus:border-brand-blue/50 transition-all text-white placeholder:text-gray-600"
                      />
                    </div>
                    <button className="bg-[#16171a] border border-white/10 rounded-xl px-4 flex items-center justify-center hover:bg-white/5 transition-all">
                      <Search size={18} className="text-gray-400" />
                    </button>
                  </div>
                </div>

                <div className="bg-[#0c0d10]/50 rounded-[2rem] py-20 flex flex-col items-center justify-center text-center">
                  <div className="scale-125 mb-8 opacity-40">
                    <div className="relative w-20 h-24 border-2 border-gray-400 rounded-sm transform -rotate-12">
                      <div className="absolute top-0 left-0 w-full h-1/2 border-b-2 border-gray-400" />
                      <div className="absolute top-1/4 left-0 w-full h-[1px] bg-gray-400 opacity-20" />
                      <div className="absolute top-3/4 left-1/4 w-1/2 h-[2px] bg-gray-400 opacity-30" />
                    </div>
                  </div>
                  <p className="text-gray-500 font-medium text-lg">No order found</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trade-history' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Trade History</h2>
                <p className="text-sm text-gray-500 font-medium">Historical record of all closed trading positions and their results.</p>
              </div>

              <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                 <div className="space-y-4">
                    {orders.length > 0 ? (
                      orders.map((order, i) => (
                        <div key={i} className="bg-[#0c0d10] p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 group hover:border-brand-blue/30 transition-all font-medium text-base">
                          <div className="flex items-center gap-4 flex-1">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${order.profit >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                              {order.profit >= 0 ? 'B' : 'S'}
                            </div>
                            <div>
                              <div className="text-lg font-bold text-white">{order.planName || "AI Trade"}</div>
                              <div className="text-sm text-gray-500">
                                {order.createdAt?.toDate ? order.createdAt.toDate().toLocaleString() : 'Just now'}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-8 md:gap-16">
                            <div className="flex flex-col">
                              <span className="text-xs text-gray-500 uppercase tracking-widest mb-1">Volume</span>
                              <span className="text-white">${order.amount?.toFixed(2) || "0.00"}</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs text-gray-500 uppercase tracking-widest mb-1">Exit Price</span>
                              <span className="text-white">${((order.amount || 0) + (order.profit || 0)).toFixed(2)}</span>
                            </div>
                            <div className="flex flex-col text-right">
                              <span className="text-xs text-gray-500 uppercase tracking-widest mb-1">Result</span>
                              <span className={`font-bold ${order.profit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                {order.profit >= 0 ? '+' : ''}${order.profit?.toFixed(2) || "0.00"}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      [1, 2, 3].map((_, i) => (
                        <div key={i} className="bg-[#0c0d10] p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-6 group opacity-40 font-medium text-base">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg bg-white/5 text-gray-500">
                              0
                            </div>
                            <div>
                              <div className="text-lg font-bold text-white">No Record Found</div>
                              <div className="text-sm text-gray-500">--:--:--</div>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-8 md:gap-16">
                            <div className="flex flex-col">
                              <span className="text-xs text-gray-500 uppercase tracking-widest mb-1">Volume</span>
                              <span className="text-white">$0.00</span>
                            </div>
                            <div className="flex flex-col">
                              <span className="text-xs text-gray-500 uppercase tracking-widest mb-1">Exit Price</span>
                              <span className="text-white">$0.00</span>
                            </div>
                            <div className="flex flex-col text-right">
                              <span className="text-xs text-gray-500 uppercase tracking-widest mb-1">Result</span>
                              <span className="font-bold text-gray-500">$0.00</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'ai-bot' && (
            <motion.div 
              key="ai-bot-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <AnimatePresence mode="wait">
                {!isBotLive ? (
                  <motion.div
                    key="config-view"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-white mb-1">AI Trade Bot</h2>
                        <p className="text-sm text-gray-500 font-medium">Configure and monitor your automated AI-driven trading strategies.</p>
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 bg-brand-blue/10 text-brand-blue rounded-xl text-xs font-bold border border-brand-blue/20">
                        <Bot size={16} />
                        Bot Status: Ready
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-2 space-y-6">
                        <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                          <div className="flex items-center justify-between mb-8">
                             <h3 className="text-xl font-bold">Bot Performance (24h)</h3>
                             <div className="text-emerald-500 font-bold text-sm">+14.2% Growth</div>
                          </div>
                          <div className="h-[250px]">
                             <ResponsiveContainer width="100%" height="100%">
                               <BarChart data={performanceData}>
                                 <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                 <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                                 <Bar dataKey="profit" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                               </BarChart>
                             </ResponsiveContainer>
                          </div>
                        </div>

                        <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                          <h3 className="text-xl font-bold mb-6">Execution Log</h3>
                          <div className="space-y-3">
                            {[ 
                              { time: "12:45:02", action: "Executing Scalp Strategy", pair: "ETH/BTC", status: "Success" },
                              { time: "12:42:15", action: "Detected Bullish Divergence", pair: "SOL/USDT", status: "Monitoring" },
                              { time: "12:38:50", action: "Opening Long Position", pair: "BTC/USDT", status: "Success" }
                            ].map((log, i) => (
                              <div key={i} className="bg-[#0c0d10] p-4 rounded-xl border border-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <span className="font-mono text-[10px] text-gray-500">{log.time}</span>
                                  <span className="text-sm font-bold text-white">{log.action}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                  <span className="text-[10px] font-bold text-brand-blue uppercase tracking-widest">{log.pair}</span>
                                  <span className="text-[10px] font-bold text-emerald-500">{log.status}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="bg-brand-blue rounded-[2rem] p-8 shadow-2xl shadow-brand-blue/20 relative overflow-hidden group">
                          <div className="relative z-10 text-white">
                            <Zap className="mb-4 text-white/50 group-hover:scale-110 transition-transform" />
                            <h4 className="text-lg font-bold mb-2">High Frequency</h4>
                            <p className="text-white/70 text-xs font-medium mb-6 leading-relaxed">Advanced HFT algorithms performing thousands of micro-trades per second.</p>
                            <button 
                              onClick={() => setIsBotLive(true)}
                              className="w-full bg-white text-brand-blue py-3 rounded-xl font-bold text-sm shadow-xl hover:bg-brand-blue/5 transition-all"
                            >
                              Activate Strategy
                            </button>
                          </div>
                          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
                        </div>

                        <div className="bg-[#16171a] rounded-[2rem] p-8 border border-white/5 shadow-xl">
                          <h4 className="text-lg font-bold mb-4 text-white">Bot Intelligence</h4>
                          <div className="space-y-4">
                            {[
                              { label: "Signals Accuracy", value: "98.2%" },
                              { label: "Latency", value: "0.42ms" },
                              { label: "AI Confidence", value: "High" }
                            ].map((s, i) => (
                              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{s.label}</span>
                                <span className="text-sm font-bold text-brand-blue">{s.value}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="live-view"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-8"
                  >
                    {/* Live Trading View */}
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-brand-blue/20 rounded-2xl flex items-center justify-center text-brand-blue relative">
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-4 border-[#0c0d10] animate-pulse" />
                          <Cpu size={32} className="animate-spin" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                            AI Live Intelligence Trading
                            <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full border border-emerald-500/20 uppercase tracking-widest animate-pulse">Live</span>
                          </h2>
                          <p className="text-sm text-gray-500 font-medium">Currently managing assets across 12 high-liquidity decentralized protocols.</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setIsBotLive(false)}
                        className="px-6 py-3 bg-red-500/10 text-red-500 rounded-xl font-bold text-sm border border-red-500/20 hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10"
                      >
                        Stop Bot Activity
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                      <div className="lg:col-span-3 space-y-6">
                         <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl relative overflow-hidden">
                          <div className="flex items-center justify-between mb-8">
                            <div>
                              <h3 className="text-xl font-bold mb-1">
                                {botStatus === 'idle' ? 'Live Profit Generation' : `AI Trading: ${tradeDetails?.asset || 'Asset'}`}
                              </h3>
                              <div className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                                {botStatus === 'idle' ? 'Real-time market analysis and execution' : `Status: ${botStatus.replace('-', ' ')}`}
                              </div>
                            </div>
                            <div className="text-right">
                               <div className={`text-3xl font-bold tracking-tight ${liveProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                 {liveProfit >= 0 ? '+' : ''}${liveProfit.toFixed(2)}
                               </div>
                               <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Session Accrued</div>
                            </div>
                          </div>
                          
                          <div className="h-[300px] w-full bg-[#0c0d10] rounded-2xl border border-white/5 relative overflow-hidden mb-6">
                            {/* Simulated TradingView Widget */}
                            <div className="absolute inset-0 flex flex-col">
                              <div className="p-4 border-b border-white/5 flex items-center justify-between text-[10px] font-bold text-gray-500">
                                <div className="flex items-center gap-2">
                                  <span className="text-white">{tradeDetails?.asset || 'BTC'}/USDT</span>
                                  <span className="bg-emerald-500/10 text-emerald-500 px-2 rounded">LIVE</span>
                                </div>
                                <div className="flex gap-4">
                                  <span>O: {(livePrice * 0.999).toFixed(2)}</span>
                                  <span>H: {(livePrice * 1.002).toFixed(2)}</span>
                                  <span>L: {(livePrice * 0.998).toFixed(2)}</span>
                                  <span className="text-emerald-500">C: {livePrice.toFixed(2)}</span>
                                </div>
                              </div>
                              <div className="flex-1 relative">
                                <ResponsiveContainer width="100%" height="100%">
                                  <AreaChart data={performanceData}>
                                    <Area type="monotone" dataKey="profit" stroke="#10b981" fill="#10b98110" />
                                  </AreaChart>
                                </ResponsiveContainer>
                                {/* Candlestick mockups or price visualizer could go here */}
                                <div className="absolute top-1/2 left-0 w-full h-[1px] bg-white/5" />
                                <div className="absolute top-0 left-1/4 w-[1px] h-full bg-white/5" />
                                <div className="absolute bottom-0 right-0 p-4 font-mono text-[40px] font-bold text-white/5">
                                  {livePrice.toFixed(2)}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {[
                              { label: 'Amount', value: `$${tradeDetails?.amount || '0.00'}` },
                              { label: 'Asset', value: tradeDetails?.asset || '--' },
                              { label: 'Strategy', value: 'Neural AI' },
                              { label: 'Leverage', value: '10x-Guard' }
                            ].map((item, idx) => (
                              <div key={idx} className="bg-[#0c0d10] p-4 rounded-xl border border-white/5">
                                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">{item.label}</div>
                                <div className="text-sm font-bold text-white">{item.value}</div>
                              </div>
                            ))}
                          </div>

                          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-[100px] -mr-32 -mt-32" />
                        </div>

                        <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                          <div className="flex items-center justify-between mb-6">
                             <h3 className="text-xl font-bold">Intelligent Execution Log</h3>
                             <div className="flex items-center gap-2">
                               <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                               <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Intercepting Opportunities</span>
                             </div>
                          </div>
                          <div className="space-y-3 min-h-[200px]">
                            {botLogs.map((log, i) => (
                              <motion.div 
                                key={i} 
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="bg-[#0c0d10]/50 p-4 rounded-2xl border border-white/5 flex items-center justify-between group hover:border-brand-blue/20 transition-all"
                              >
                                <div className="flex items-center gap-4">
                                  <span className="font-mono text-[10px] text-gray-500">{log.time}</span>
                                  <div>
                                    <div className="text-sm font-bold text-white">{log.action}</div>
                                    <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{log.pair || tradeDetails?.asset}</div>
                                  </div>
                                </div>
                                <div className={`text-xs font-bold ${log.color} bg-white/5 px-4 py-1.5 rounded-full`}>
                                  {log.status}
                                </div>
                              </motion.div>
                            ))}
                            {botLogs.length === 0 && (
                               <div className="text-center py-20 opacity-20">
                                 <Bot size={48} className="mx-auto mb-4" />
                                 <p className="font-bold text-xs uppercase tracking-widest">Waiting for orders...</p>
                               </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="bg-[#16171a] p-8 rounded-[2rem] border border-brand-blue/30 shadow-xl shadow-brand-blue/5 relative overflow-hidden h-full">
                          <div className="relative z-10 space-y-8">
                             <div>
                               <h4 className="text-lg font-bold text-white mb-6">Bot Intelligence</h4>
                               <div className="space-y-6">
                                 {[
                                   { label: "Signal Confidence", value: "99.4%" },
                                   { label: "Execution Time", value: "0.12ms" },
                                   { label: "Trade Success Rate", value: "96.8%" },
                                   { label: "Current Exposure", value: "Low" }
                                 ].map((s, i) => (
                                   <div key={i}>
                                     <div className="flex justify-between text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
                                       <span>{s.label}</span>
                                       <span className="text-brand-blue">{s.value}</span>
                                     </div>
                                     <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                          className="h-full bg-brand-blue"
                                          style={{ width: "85%" }}
                                        />
                                     </div>
                                   </div>
                                 ))}
                               </div>
                             </div>

                             <div className="pt-6 border-t border-white/5">
                                <div className="bg-[#0c0d10] p-6 rounded-2xl border border-white/5 relative group cursor-pointer overflow-hidden">
                                  <div className="relative z-10">
                                    <div className="flex items-center gap-3 mb-4">
                                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                        <Shield size={18} />
                                      </div>
                                      <span className="text-[10px] font-bold text-white uppercase tracking-widest">Risk Guard Active</span>
                                    </div>
                                    <p className="text-[11px] text-gray-500 leading-relaxed font-medium">Automatic stop-loss and liquidation protection is enabled at 1.5% threshold.</p>
                                  </div>
                                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:scale-150 transition-transform" />
                                </div>
                             </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {activeTab === 'referrals' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Referral Program</h2>
                <p className="text-gray-500 font-medium">Invite your friends and earn commissions on every trade they make.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                  <h3 className="text-xl font-bold mb-6">Your Referral Link</h3>
                  <div className="bg-[#0c0d10] p-4 rounded-xl border border-white/5 flex items-center justify-between gap-4">
                    <input 
                      type="text" 
                      readOnly 
                      value={`${window.location.origin}/register?ref=${userData?.username || 'user'}`}
                      className="bg-transparent outline-none text-sm font-mono text-gray-400 w-full"
                    />
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(`${window.location.origin}/register?ref=${userData?.username || 'user'}`);
                        alert('Referral link copied!');
                      }}
                      className="bg-brand-blue text-white px-4 py-2 rounded-lg text-xs font-bold hover:glow-blue transition-all whitespace-nowrap"
                    >
                      Copy Link
                    </button>
                  </div>
                  <p className="mt-4 text-xs text-gray-500 font-medium leading-relaxed">
                    Share this link with your network. When someone registers using your link, they become your direct referral.
                  </p>
                </div>

                <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                  <h3 className="text-xl font-bold mb-6">Commission Earnings</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-brand-blue/10 rounded-2xl flex items-center justify-center text-brand-blue">
                      <TrendingUp size={32} />
                    </div>
                    <div>
                      <div className="text-3xl font-bold text-white">$0.00</div>
                      <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Total Earned Commissions</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                <h3 className="text-xl font-bold mb-6">My Referrals</h3>
                <div className="text-center py-10">
                  <UserIcon size={48} className="text-gray-700 mx-auto mb-4" />
                  <p className="text-gray-500 text-sm font-medium">You haven't referred anyone yet. Start sharing your link to earn!</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'withdraw' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Withdraw Funds</h2>
                <p className="text-gray-500 font-medium">Extract your profits securely to your external wallet or bank account.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-12 shadow-xl">
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Withdrawal Method</label>
                        <select className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-4 text-sm font-medium text-white outline-none focus:border-brand-blue/50 transition-all cursor-pointer">
                          {activeGateways.map((gateway: any) => (
                            <option key={gateway.id} value={gateway.id}>
                              {gateway.name}
                            </option>
                          ))}
                          {activeGateways.length === 0 && (
                            <option value="">No gateways available</option>
                          )}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Amount (USD)</label>
                        <input 
                          type="number" 
                          placeholder="0.00" 
                          className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-4 text-sm font-medium text-white outline-none focus:border-brand-blue/50 transition-all font-bold"
                        />
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest pl-1">
                          Available Balance: <span className="text-brand-blue">${(userData?.balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </p>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Recipient Address / Bank Details</label>
                        <textarea 
                          placeholder="Enter your wallet address or bank details" 
                          className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-4 text-sm font-medium text-white outline-none focus:border-brand-blue/50 transition-all min-h-[100px] leading-relaxed"
                        />
                      </div>

                      <button type="button" className="w-full bg-brand-blue text-white py-5 rounded-2xl font-bold text-sm shadow-xl shadow-brand-blue/20 hover:glow-blue transition-all flex items-center justify-center gap-2">
                        <ArrowUpRight size={18} />
                        Request Withdrawal
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-brand-blue/5 border border-brand-blue/20 rounded-[2rem] p-8">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <ShieldCheck size={20} className="text-brand-blue" />
                      Withdrawal Terms
                    </h3>
                    <ul className="space-y-4">
                      {[
                        "Minimum withdrawal: $50",
                        "Processing time: 24-48 hours",
                        "Withdrawal fee: 1.5%",
                        "Must have a verified account"
                      ].map((term, i) => (
                        <li key={i} className="flex items-start gap-3 text-xs font-medium text-gray-400">
                          <div className="w-1.5 h-1.5 bg-brand-blue rounded-full mt-1" />
                          {term}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-[#16171a] rounded-[2rem] border border-white/5 p-8 shadow-xl">
                    <h3 className="text-lg font-bold mb-2">Need Help?</h3>
                    <p className="text-xs text-gray-500 mb-6">Our finance team is available 24/7 to assist with your withdrawal requests.</p>
                    <button className="w-full border border-white/10 hover:bg-white/5 py-4 rounded-xl text-xs font-bold transition-all">
                      Contact Finance Department
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">Profile Settings</h2>
                <p className="text-gray-500 font-medium">Manage your personal information, security preferences, and payment methods.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                  {/* Personal Info */}
                  <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <UserIcon size={20} className="text-brand-blue" />
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Username</label>
                        <input 
                          type="text" 
                          readOnly
                          value={userData?.username || ""} 
                          className="w-full bg-[#0c0d10] border border-white/5 rounded-xl px-5 py-4 text-sm font-medium text-gray-500 outline-none cursor-not-allowed"
                        />
                        <p className="text-[10px] text-amber-500/70 font-bold uppercase tracking-widest pl-1">Cannot be changed</p>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Email Address</label>
                        <input 
                          type="email" 
                          readOnly
                          value={userData?.email || ""} 
                          className="w-full bg-[#0c0d10] border border-white/5 rounded-xl px-5 py-4 text-sm font-medium text-gray-500 outline-none cursor-not-allowed"
                        />
                        <p className="text-[10px] text-amber-500/70 font-bold uppercase tracking-widest pl-1">Cannot be changed</p>
                      </div>
                    </div>
                  </div>

                  {/* Security */}
                  <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <Shield size={20} className="text-brand-blue" />
                      Security & Password
                    </h3>
                    <form className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Current Password</label>
                        <input 
                          type="password" 
                          placeholder="••••••••"
                          className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-4 text-sm font-medium text-white outline-none focus:border-brand-blue/50 transition-all"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">New Password</label>
                          <input 
                            type="password" 
                            placeholder="New password"
                            className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-4 text-sm font-medium text-white outline-none focus:border-brand-blue/50 transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Confirm New Password</label>
                          <input 
                            type="password" 
                            placeholder="Confirm password"
                            className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-4 text-sm font-medium text-white outline-none focus:border-brand-blue/50 transition-all"
                          />
                        </div>
                      </div>
                      <button type="button" className="bg-brand-blue text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:glow-blue transition-all">
                        Update Password
                      </button>
                    </form>
                  </div>

                  {/* Payment Methods */}
                  <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                      <CreditCard size={20} className="text-brand-blue" />
                      Withdrawal Payment Method
                    </h3>
                    <form className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest pl-1">Default Payout Wallet (USDT-TRC20)</label>
                        <input 
                          type="text" 
                          placeholder="0x..."
                          defaultValue={userData?.walletAddress || ""}
                          className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-5 py-4 text-sm font-medium text-white outline-none focus:border-brand-blue/50 transition-all"
                        />
                      </div>
                      <button type="button" className="bg-brand-blue text-white px-8 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:glow-blue transition-all">
                        Save Payment Method
                      </button>
                    </form>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Profile Picture */}
                  <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl flex flex-col items-center text-center">
                    <h3 className="text-lg font-bold mb-6 w-full text-left">Profile Picture</h3>
                    <div className="relative group mb-6">
                      <div className="w-32 h-32 bg-brand-blue/20 rounded-full flex items-center justify-center text-brand-blue font-bold text-4xl overflow-hidden border-4 border-[#0c0d10] shadow-xl">
                        {userData?.username?.substring(0, 2).toUpperCase() || "AI"}
                      </div>
                      <button className="absolute bottom-0 right-0 p-3 bg-brand-blue text-white rounded-2xl border-4 border-[#0c0d10] shadow-xl hover:scale-110 transition-all">
                        <Settings size={20} />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 font-medium mb-6">JPG, GIF or PNG. Max size of 2MB</p>
                    <button className="w-full bg-white/5 border border-white/10 py-4 rounded-xl text-xs font-bold hover:bg-white/10 transition-all">
                      Change Avatar
                    </button>
                  </div>

                  {/* Account Status */}
                  <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-[2rem] p-8">
                    <div className="flex items-center gap-3 mb-4 text-emerald-500">
                      <ShieldCheck size={20} />
                      <h4 className="text-lg font-bold">Identity Verified</h4>
                    </div>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed">
                      Your account is fully verified. You have access to all features including high-limit withdrawals and AI bot configuration.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Total Transactions</h2>
                <p className="text-sm text-gray-500 font-medium">History of all incoming and outgoing financial assets on your account.</p>
              </div>

              <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-y-3">
                  <thead>
                    <tr className="text-gray-500 text-xs font-bold uppercase tracking-widest px-6">
                      <th className="px-6 py-2">ID</th>
                      <th className="px-6 py-2">Type</th>
                      <th className="px-6 py-2">Amount</th>
                      <th className="px-6 py-2">Status</th>
                      <th className="px-6 py-2">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.length > 0 ? (
                      transactions.map((trx, idx) => (
                        <tr key={idx} className="bg-[#0c0d10] transition-colors hover:bg-[#1f2024] cursor-pointer group">
                          <td className="px-6 py-5 rounded-l-2xl border-l border-t border-b border-white/5">
                            <span className="font-mono text-xs font-bold text-gray-400 group-hover:text-white transition-colors">{trx.trx}</span>
                          </td>
                          <td className="px-6 py-5 border-t border-b border-white/5">
                            <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest ${
                              trx.type === 'deposit' ? 'bg-emerald-500/10 text-emerald-500' :
                              trx.type === 'withdraw' ? 'bg-red-500/10 text-red-500' :
                              'bg-brand-blue/10 text-brand-blue'
                            }`}>
                              {trx.type}
                            </span>
                          </td>
                          <td className="px-6 py-5 border-t border-b border-white/5">
                            <span className="font-bold text-white">${trx.amount.toFixed(2)}</span>
                          </td>
                          <td className="px-6 py-5 border-t border-b border-white/5">
                            <div className="flex items-center gap-1.5">
                              <div className={`w-1.5 h-1.5 rounded-full ${trx.status === 'completed' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                              <span className="text-xs font-bold text-gray-400 capitalize">{trx.status}</span>
                            </div>
                          </td>
                          <td className="px-6 py-5 rounded-r-2xl border-r border-t border-b border-white/5 text-gray-500 text-xs font-medium">
                            {trx.createdAt?.toDate ? trx.createdAt.toDate().toLocaleDateString() : 'Just now'}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="text-center py-20 bg-[#0c0d10] rounded-2xl border border-dashed border-white/10">
                          <History size={48} className="text-gray-700 mx-auto mb-4" />
                          <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No activity recorded yet</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'manage-wallet' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Manage Wallet</h2>
                <p className="text-sm text-gray-500 font-medium">Securely view and manage all your digital assets across multiple blockchains.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl">
                    <h3 className="text-xl font-bold mb-6">Asset Allocation</h3>
                    <div className="space-y-6">
                       {[
                         { name: "Bitcoin", ticker: "BTC", balance: "0.1245", usd: "$8,024.12", share: "65%" },
                         { name: "Ethereum", ticker: "ETH", balance: "2.54", usd: "$8,686.80", share: "30%" },
                         { name: "Solana", ticker: "SOL", balance: "142.5", usd: "$20,235.00", share: "5%" },
                       ].map((asset, i) => (
                         <div key={i} className="space-y-2">
                           <div className="flex justify-between items-end">
                             <div className="flex items-center gap-3">
                               <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center font-bold text-xs">{asset.ticker[0]}</div>
                               <div>
                                 <div className="text-sm font-bold text-white">{asset.name}</div>
                                 <div className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{asset.balance} {asset.ticker}</div>
                               </div>
                             </div>
                             <div className="text-right">
                               <div className="text-sm font-bold text-white">{asset.usd}</div>
                               <div className="text-[10px] text-brand-blue font-bold tracking-widest">{asset.share}</div>
                             </div>
                           </div>
                           <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                             <div className="h-full bg-brand-blue" style={{ width: asset.share }} />
                           </div>
                         </div>
                       ))}
                    </div>
                 </div>

                 <div className="bg-gradient-to-br from-[#1e293b] to-[#0f172a] rounded-[2.5rem] border border-white/5 p-10 shadow-2xl relative overflow-hidden group">
                    <div className="relative z-10 h-full flex flex-col">
                       <div className="flex justify-between items-start mb-16">
                         <div className="bg-white/10 p-3 rounded-2xl">
                           <Shield size={32} className="text-brand-blue" />
                         </div>
                         <div className="text-right">
                            <div className="text-xs font-bold text-white/50 uppercase tracking-widest mb-1">Security Score</div>
                            <div className="text-2xl font-bold text-emerald-500">A+ Secure</div>
                         </div>
                       </div>
                       
                       <div className="mt-auto space-y-2">
                         <div className="text-xs font-bold text-white/50 uppercase tracking-widest">Master Card Number</div>
                         <div className="text-2xl font-bold tracking-[0.2em] font-mono">**** **** **** 8421</div>
                       </div>
                       
                       <div className="flex justify-between items-end mt-10">
                         <div>
                            <div className="text-[10px] font-bold text-white/50 uppercase tracking-widest mb-1">Card Holder</div>
                            <div className="text-sm font-bold">{userData?.username?.toUpperCase() || "INVESTOR"}</div>
                         </div>
                         <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-4 w-auto brightness-0 invert opacity-50" />
                       </div>
                    </div>
                    {/* Glassmorphism decor */}
                    <div className="absolute top-[-50%] right-[-50%] w-[100%] h-[100%] bg-brand-blue/10 rounded-full blur-3xl pointer-events-none" />
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'deposit-history' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Deposit History</h2>
                <p className="text-sm text-gray-500 font-medium">Comprehensive logs of all digital assets added to your account.</p>
              </div>

              <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl overflow-x-auto">
                 <table className="w-full text-left border-separate border-spacing-y-3">
                    <thead>
                      <tr className="text-gray-500 text-xs font-bold uppercase tracking-widest px-6">
                        <th className="px-6 py-2">Transaction Hash</th>
                        <th className="px-6 py-2">Method</th>
                        <th className="px-6 py-2">Amount</th>
                        <th className="px-6 py-2">Network</th>
                        <th className="px-6 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.filter(t => t.type === 'deposit').length > 0 ? (
                        transactions.filter(t => t.type === 'deposit').map((d, i) => (
                          <tr key={i} className="bg-[#0c0d10] hover:bg-[#1f2024] transition-all cursor-pointer">
                            <td className="px-6 py-5 rounded-l-2xl border-l border-t border-b border-white/5 font-mono text-xs text-gray-500">{d.trx || d.id}</td>
                            <td className="px-6 py-5 border-t border-b border-white/5 font-bold text-white">{d.method || 'System'}</td>
                            <td className="px-6 py-5 border-t border-b border-white/5 font-bold text-brand-blue">${d.amount?.toFixed(2)}</td>
                            <td className="px-6 py-5 border-t border-b border-white/5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">{d.network || 'BTC'}</td>
                            <td className="px-6 py-5 rounded-r-2xl border-r border-t border-b border-white/5 text-right">
                               <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${d.status === 'completed' || d.status === 'Success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                                 {d.status}
                               </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-20 bg-[#0c0d10] rounded-2xl border border-dashed border-white/10">
                            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No deposit records found. Account status: Active</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                 </table>
              </div>
            </div>
          )}

          {activeTab === 'withdraw-history' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Withdraw History</h2>
                <p className="text-sm text-gray-500 font-medium">Review your historical fund extractions and withdrawal performance.</p>
              </div>

              <div className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 shadow-xl overflow-x-auto">
                 <table className="w-full text-left border-separate border-spacing-y-3">
                    <thead>
                      <tr className="text-gray-500 text-xs font-bold uppercase tracking-widest px-6">
                        <th className="px-6 py-2">Recipient Address</th>
                        <th className="px-6 py-2">Payout Amount</th>
                        <th className="px-6 py-2">Fees</th>
                        <th className="px-6 py-2">Date Processed</th>
                        <th className="px-6 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.filter(t => t.type === 'withdraw').length > 0 ? (
                        transactions.filter(t => t.type === 'withdraw').map((w, i) => (
                          <tr key={i} className="bg-[#0c0d10] hover:bg-[#1f2024] transition-all cursor-pointer">
                            <td className="px-6 py-5 rounded-l-2xl border-l border-t border-b border-white/5 font-mono text-xs text-gray-500">{(w.address || '0x...').substring(0, 10)}...</td>
                            <td className="px-6 py-5 border-t border-b border-white/5 font-bold text-white">${w.amount?.toFixed(2)}</td>
                            <td className="px-6 py-5 border-t border-b border-white/5 text-xs text-gray-400">$1.50</td>
                            <td className="px-6 py-5 border-t border-b border-white/5 text-xs text-gray-500">{w.createdAt?.toDate ? w.createdAt.toDate().toLocaleDateString() : 'Just now'}</td>
                            <td className="px-6 py-5 rounded-r-2xl border-r border-t border-b border-white/5 text-right">
                               <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${w.status === 'completed' || w.status === 'Success' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                                 {w.status}
                               </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="text-center py-20 bg-[#0c0d10] rounded-2xl border border-dashed border-white/10">
                            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No withdrawal records found. Verification status: Verified</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                 </table>
              </div>
            </div>
          )}

        </div>
        
        {/* Footer info */}
        <footer className="p-10 border-t border-white/5 text-center">
            <p className="text-gray-600 text-xs font-bold uppercase tracking-widest">&copy; {new Date().getFullYear()} {configs.siteName.toUpperCase()} - Advanced Artificial Intelligence Assets Management</p>
        </footer>
      </main>
    </div>
  );
}
