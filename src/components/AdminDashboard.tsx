import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, UserCheck, Mail, Smartphone, RefreshCw, Layers, Bitcoin, DollarSign, 
  ChevronRight, Search, Globe, Bell, Wrench, Menu, X, LayoutDashboard, 
  ShoppingCart, List, RotateCcw, TrendingUp, Settings, HelpCircle, FileText, 
  PieChart as PieChartIcon, LogOut, ChevronDown, CheckCircle2, Clock, AlertTriangle,
  ArrowLeft, Send
} from "lucide-react";
import { 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip 
} from 'recharts';
import { auth, db } from "../lib/firebase";
import { 
  collection, query, onSnapshot, limit, orderBy, where, collectionGroup, 
  getDocs, writeBatch, doc, setDoc, serverTimestamp 
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import UserListPage from "./UserListPage";
import OrderListPage from "./OrderListPage";
import TransactionListPage from "./TransactionListPage";
import ManagementListPage from "./ManagementListPage";
import NotificationDropdown from "./NotificationDropdown";
import SystemSettings from "./SystemSettings";
import SendNotificationPage from "./SendNotificationPage";
import { useSystemConfig } from "./SystemConfigContext";

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function AdminDashboard() {
  const { configs } = useSystemConfig();
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
  const [activeMenu, setActiveMenu] = useState<string | null>("dashboard");

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const [expandedMenus, setExpandedMenus] = useState<string[]>(["manage-users"]);
  const [showNotifications, setShowNotifications] = useState(false);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    emailUnverified: 0,
    mobileUnverified: 0,
    totalTrade: 0,
    totalCurrencies: 0,
    totalCrypto: 0,
    totalFiat: 0,
    totalOrders: 0,
    openOrders: 0,
    completedOrders: 0,
    canceledOrders: 0,
    usersWithDeposit: 0,
    usersWithOrders: 0,
    usersWithProfit: 0,
    sumUSD: 0,
    sumUSDT: 0,
    withdrawUSD: 0,
    withdrawUSDT: 0
  });

  useEffect(() => {
    // 1. Real-time Users Stats
    const usersUnsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const users = snapshot.docs.map(doc => doc.data());
      const total = snapshot.size;
      const active = users.filter((u: any) => u.isActive !== false).length;
      const emailUnv = users.filter((u: any) => u.emailVerified === false).length;
      const mobileUnv = users.filter((u: any) => u.mobileVerified === false).length;
      
      setStats(prev => ({
        ...prev,
        totalUsers: total,
        activeUsers: active,
        emailUnverified: emailUnv,
        mobileUnverified: mobileUnv
      }));
    }, (error) => {
      console.error("Error fetching users stats:", error);
    });

    // 2. Real-time Orders Stats & Aggregation
    const ordersUnsubscribe = onSnapshot(collectionGroup(db, "orders"), (snapshot) => {
      const orders = snapshot.docs.map(o => o.data());
      const total = snapshot.size;
      const open = snapshot.docs.filter(o => o.data().status === 'running').length;
      const comp = snapshot.docs.filter(o => o.data().status === 'completed').length;
      const canc = snapshot.docs.filter(o => o.data().status === 'canceled').length;

      let totalInvest = 0;
      let totalProfit = 0;
      const usersWithOrd = new Set();
      const usersWithProf = new Set();

      orders.forEach((o: any) => {
        totalInvest += (o.amount || 0);
        totalProfit += (o.profit || 0);
        if (o.userId) usersWithOrd.add(o.userId);
        if ((o.profit || 0) > 0 && o.userId) usersWithProf.add(o.userId);
      });

      setStats(prev => ({
        ...prev,
        totalOrders: total,
        openOrders: open,
        completedOrders: comp,
        canceledOrders: canc,
        totalTrade: total,
        totalInvestment: totalInvest,
        totalProfit: totalProfit,
        usersWithOrders: usersWithOrd.size,
        usersWithProfit: usersWithProf.size
      }));
    }, (error) => {
      console.error("Error fetching orders stats:", error);
    });

    // 3. Live Transaction Aggregations
    const transactionsUnsubscribe = onSnapshot(collectionGroup(db, "transactions"), (snapshot) => {
      const transactions = snapshot.docs.map(t => t.data());
      let sUSD = 0;
      let sUSDT = 0;
      let wUSD = 0;
      let wUSDT = 0;
      const usersWithDep = new Set();

      transactions.forEach((t: any) => {
        if (t.status === 'completed' || t.status === 'approved' || t.status === 'successful') {
          if (t.type === 'deposit') {
            if (t.userId) usersWithDep.add(t.userId);
            if (t.remark?.includes('USD') || t.method?.includes('USD')) sUSD += (t.amount || 0);
            else sUSDT += (t.amount || 0);
          } else if (t.type === 'withdraw') {
            if (t.remark?.includes('USD') || t.method?.includes('USD')) wUSD += (t.amount || 0);
            else wUSDT += (t.amount || 0);
          }
        }
      });

      setStats(prev => ({
        ...prev,
        sumUSD: sUSD,
        sumUSDT: sUSDT,
        withdrawUSD: wUSD,
        withdrawUSDT: wUSDT,
        usersWithDeposit: usersWithDep.size
      }));
    }, (error) => {
      console.error("Error fetching transaction stats:", error);
    });

    // 4. Global Stats Fallback
    const globalStatsUnsubscribe = onSnapshot(doc(db, "global_stats", "counters"), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setStats(prev => ({
          ...prev,
          totalCurrencies: data.totalCurrencies || 8,
          totalCrypto: data.totalCrypto || 5,
          totalFiat: data.totalFiat || 3,
        }));
      }
    }, (error) => {
      console.error("Error fetching global counters:", error);
    });

    return () => {
      usersUnsubscribe();
      ordersUnsubscribe();
      transactionsUnsubscribe();
      globalStatsUnsubscribe();
    };
  }, []);

  const orderData = [
    { name: 'XRP_USDT', value: 123.27, symbol: 'XRP' },
    { name: 'SOL_USDT', value: 27.10, symbol: 'SOL' },
    { name: 'SOL_USD', value: 9.36, symbol: 'SOL' },
    { name: 'BTC_USDT', value: 2.21, symbol: 'BTC' },
    { name: 'ETH_USDT', value: 0.75, symbol: 'ETH' },
    { name: 'BTC_DAI', value: 0.06, symbol: 'BTC' },
  ];

  useEffect(() => {
    const handleSwitchView = (e: any) => {
      setActiveMenu(e.detail);
    };
    window.addEventListener('switch-admin-view', handleSwitchView);
    return () => window.removeEventListener('switch-admin-view', handleSwitchView);
  }, []);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { 
      id: 'manage-order', 
      label: 'Manage Order', 
      icon: ShoppingCart,
      children: [
        { id: 'open-order', label: 'Open Order' },
        { id: 'order-history', label: 'Order History' },
        { id: 'trade-history', label: 'Trade History' }
      ]
    },
    { 
      id: 'manage-currency-group', 
      label: 'Crypto Currency', 
      icon: Bitcoin,
      children: [
        { id: 'crypto-currency', label: 'Manage Currency' },
        { id: 'fiat-currency', label: 'Fiat Currency' }
      ]
    },
    { id: 'manage-market', label: 'Manage Market', icon: List },
    { id: 'manage-coin-pair', label: 'Manage Coin Pair', icon: Layers },
    { id: 'ai-plans', label: 'AI Plans', icon: Settings },
    { 
      id: 'manage-users', 
      label: 'Manage Users', 
      icon: Users,
      badge: "!",
      children: [
        { id: 'active-users', label: 'Active Users' },
        { id: 'banned-users', label: 'Banned Users' },
        { id: 'email-unverified', label: 'Email Unverified', badge: 14 },
        { id: 'mobile-unverified', label: 'Mobile Unverified', badge: 55 },
        { id: 'kyc-unverified', label: 'KYC Unverified', badge: 323 },
        { id: 'kyc-pending', label: 'KYC Pending', badge: 26 },
        { id: 'auction-users', label: 'Auction Users' },
        { id: 'all-users', label: 'All Users' },
        { id: 'send-notification', label: 'Send Notification' }
      ]
    },
    { id: 'manage-referral', label: 'Manage Referral', icon: TrendingUp },
    { 
      id: 'deposits', 
      label: 'Deposits', 
      icon: FileText, 
      badge: "!",
      children: [
        { id: 'pending-deposits', label: 'Pending Deposits', badge: 6 },
        { id: 'approved-deposits', label: 'Approved Deposits' },
        { id: 'successful-deposits', label: 'Successful Deposits' },
        { id: 'rejected-deposits', label: 'Rejected Deposits' },
        { id: 'initiated-deposits', label: 'Initiated Deposits' },
        { id: 'all-deposits', label: 'All Deposits' }
      ]
    },
    { 
      id: 'withdrawals', 
      label: 'Withdrawals', 
      icon: LogOut, 
      badge: "!",
      children: [
        { id: 'pending-withdrawals', label: 'Pending Withdrawals', badge: 5 },
        { id: 'approved-withdrawals', label: 'Approved Withdrawals' },
        { id: 'rejected-withdrawals', label: 'Rejected Withdrawals' },
        { id: 'all-withdrawals', label: 'All Withdrawals' }
      ]
    },
    { id: 'support-ticket', label: 'Support Ticket', icon: HelpCircle, badge: "!" },
    { 
      id: 'report', 
      label: 'Report', 
      icon: List,
      children: [
        { id: 'transaction-history', label: 'Transaction History' },
        { id: 'login-history', label: 'Login History' },
        { id: 'notification-history', label: 'Notification History' },
        { id: 'subscription-history', label: 'Subscription History' }
      ]
    },
    { id: 'subscribers', label: 'Subscribers', icon: CheckCircle2 },
    { id: 'system-setting', label: 'System Setting', icon: Settings },
    { 
      id: 'extra', 
      label: 'Extra', 
      icon: List,
      children: [
        { id: 'application', label: 'Application' },
        { id: 'server', label: 'Server' },
        { id: 'cache', label: 'Cache' },
        { id: 'update', label: 'Update' }
      ]
    },
    { id: 'report-request', label: 'Report & Request', icon: AlertTriangle },
  ];

  const selectMenu = (menuId: string) => {
    setActiveMenu(menuId);
    setIsSidebarOpen(false);
  };

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  
  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuId) ? prev.filter(m => m !== menuId) : [...prev, menuId]
    );
  };

  const handleLogout = () => {
    auth.signOut();
    navigate("/admin");
  };

  return (
    <div className="min-h-screen bg-[#f1f3f7] flex overflow-hidden font-sans">
                {/* Sidebar Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
            className="fixed inset-0 bg-black/50 z-[100]"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.aside 
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 bg-[#0c0d38] w-[280px] z-[110] flex flex-col shadow-2xl"
          >
            <div className="p-6 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center shadow-lg shadow-brand-blue/20">
                  <TrendingUp className="text-white" size={24} />
                </div>
                <span className="text-xl font-bold text-white tracking-tight">{configs.siteName}</span>
              </div>
              <button onClick={toggleSidebar} className="lg:hidden text-white/50 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2 custom-scrollbar">
              {sidebarItems.map((item) => (
                <div key={item.id}>
                  <div 
                    onClick={() => item.children ? toggleMenu(item.id) : selectMenu(item.id)}
                    className={`flex items-center justify-between p-3.5 rounded-xl cursor-pointer transition-all ${
                      activeMenu === item.id ? 'bg-brand-blue text-white shadow-xl' : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={20} className={activeMenu === item.id ? 'text-white' : 'text-brand-blue'} />
                      <span className="text-sm font-bold">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.badge && (
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                          item.id === 'manage-users' ? 'bg-amber-500 text-white' : 'bg-brand-blue text-white'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                      {item.children && (
                        <ChevronDown size={14} className={`transition-transform ${expandedMenus.includes(item.id) ? 'rotate-180' : ''}`} />
                      )}
                    </div>
                  </div>

                  {item.children && expandedMenus.includes(item.id) && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      className="mt-1 flex flex-col gap-1 pr-2 overflow-hidden"
                    >
                      {item.children.map((child) => (
                        <div 
                          key={child.id}
                          onClick={() => selectMenu(child.id)}
                          className={`flex items-center justify-between py-3 pl-12 pr-4 rounded-xl cursor-pointer transition-all ${
                            activeMenu === child.id ? 'text-white bg-white/10' : 'text-white/60 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <span className="text-xs font-bold">{child.label}</span>
                          {child.badge && (
                            <span className="text-[9px] font-black bg-brand-blue text-white px-2 py-0.5 rounded">
                              {child.badge}
                            </span>
                          )}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-white/5">
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all font-semibold text-sm"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen relative overflow-y-auto custom-scrollbar bg-[#f1f3f7]">
        {/* Header */}
        <header className="bg-[#0c1a4b] px-6 py-3 z-50 flex flex-col gap-3 border-b border-white/5 shrink-0">
          {/* Top Row: Menu + Search */}
          <div className="flex items-center gap-5">
            <button onClick={toggleSidebar} className="text-white hover:text-brand-blue transition-colors outline-none shrink-0">
              <Menu size={20} />
            </button>
            <div className="relative group flex-1 max-w-[800px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-white transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Search here..." 
                className="bg-[#121c4e]/50 border border-white/10 rounded-md pl-10 pr-4 py-2 w-full text-xs text-white placeholder:text-white/30 outline-none focus:ring-1 focus:ring-brand-blue/30 transition-all shadow-inner"
              />
            </div>
          </div>

          {/* Bottom Row: Icons + Profile */}
          <div className="flex items-center justify-between relative">
            <div className="flex items-center gap-6">
              <button 
                onClick={() => window.open("https://aistudio.google.com/apps/efdee8b2-6ae3-43e7-b85c-cc9b2705db7f?showPreview=true", "_blank")}
                className="text-white/80 hover:text-white transition-all outline-none"
              >
                <Globe size={18} />
              </button>
              
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`text-white/80 hover:text-white transition-all relative outline-none ${showNotifications ? 'text-white' : ''}`}
                >
                  <Bell size={18} />
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white text-[8px] font-black flex items-center justify-center rounded-full border border-[#0c1a4b] shadow-lg">9+</span>
                </button>
                <NotificationDropdown isOpen={showNotifications} onClose={() => setShowNotifications(false)} />
              </div>

              <button 
                onClick={() => selectMenu('system-setting')}
                className="text-white/80 hover:text-white transition-all outline-none"
              >
                <Wrench size={18} />
              </button>
            </div>

            <div className="flex items-center gap-2 cursor-pointer group hover:bg-white/5 py-1 px-2 rounded-lg transition-all">
              <div className="w-[34px] h-[34px] bg-white rounded-full flex items-center justify-center border-2 border-brand-blue shadow-md group-hover:scale-105 transition-transform">
                <div className="w-[28px] h-[28px] bg-[#0c1a4b] rounded-full flex items-center justify-center">
                   <TrendingUp className="text-brand-blue" size={18} />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-black text-white tracking-wide">admin</span>
                <ChevronDown className="text-white/40 group-hover:text-white transition-colors" size={14} />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-4 md:p-8 md:pt-6 bg-[#f1f3f7]">
          <div className="max-w-[1700px] mx-auto space-y-8 pb-12">
            
            {activeMenu === 'dashboard' ? (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <h2 className="text-[26px] font-bold text-[#344161] tracking-tight">Dashboard</h2>
                  </div>
                </div>

                {/* Statistics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xxl:grid-cols-5 gap-6">
                  {[
                    { id: 'all-users', label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-white', bg: 'bg-[#6366f1]' },
                    { id: 'active-users', label: 'Active Users', value: stats.activeUsers, icon: UserCheck, color: 'text-white', bg: 'bg-[#28c76f]' },
                    { id: 'email-unverified', label: 'Email Unverified Users', value: stats.emailUnverified, icon: Mail, color: 'text-white', bg: 'bg-[#ea5455]' },
                    { id: 'mobile-unverified', label: 'Mobile Unverified Users', value: stats.mobileUnverified, icon: Smartphone, color: 'text-white', bg: 'bg-[#ff9f43]' },
                    { id: 'trade-history', label: 'Total Trade', value: stats.totalTrade, icon: RefreshCw, color: 'text-white', bg: 'bg-[#7367f0]' },
                  ].map((item, idx) => (
                    <motion.div 
                      key={idx} 
                      whileHover={{ y: -4 }} 
                      onClick={() => selectMenu(item.id)}
                      className="bg-white p-4 py-5 rounded-lg shadow-sm border border-transparent hover:shadow-lg transition-all flex items-center justify-between group cursor-pointer h-[120px]"
                    >
                      <div className="flex items-center gap-5">
                        <div className={`${item.bg} w-[64px] h-[64px] rounded-lg flex items-center justify-center ${item.color} shadow-sm group-hover:scale-105 transition-transform`}>
                          <item.icon size={32} strokeWidth={2} />
                        </div>
                        <div>
                          <div className="text-[13px] font-bold text-[#8d99ae] mb-0.5">{item.label}</div>
                          <div className="text-[28px] font-bold text-[#2d3748] tracking-tight leading-none">{item.value}</div>
                        </div>
                      </div>
                      <ChevronRight className="text-[#a8b2c1] group-hover:text-brand-blue transition-colors" size={24} />
                    </motion.div>
                  ))}
                </div>

                {/* Currency Totals (Horizontal) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    { id: 'crypto-currency', label: 'Total Currencies', value: stats.totalCurrencies, icon: Layers, color: 'text-white', bg: 'bg-[#7367f0]' },
                    { id: 'crypto-currency', label: 'Crypto Currencies', value: stats.totalCrypto, icon: Bitcoin, color: 'text-white', bg: 'bg-[#00cfe8]' },
                    { id: 'fiat-currency', label: 'Fiat Currencies', value: stats.totalFiat, icon: DollarSign, color: 'text-white', bg: 'bg-[#ff9f43]' },
                  ].map((item, idx) => (
                    <motion.div 
                      key={idx} 
                      whileHover={{ y: -4 }} 
                      onClick={() => selectMenu(item.id)}
                      className="bg-white p-6 rounded-lg shadow-sm border border-transparent flex items-center justify-between group cursor-pointer transition-all hover:shadow-lg h-[130px]"
                    >
                        <div className="flex items-center gap-6">
                        <div className={`${item.bg} w-[72px] h-[72px] rounded-lg flex items-center justify-center ${item.color} group-hover:scale-105 transition-transform shadow-sm`}>
                            <item.icon size={36} strokeWidth={2} />
                        </div>
                        <div>
                            <div className="text-[14px] font-bold text-[#8d99ae] mb-0.5">{item.label}</div>
                            <div className="text-[32px] font-bold text-[#2d3748] tracking-tight leading-none">{item.value}</div>
                        </div>
                        </div>
                        <ChevronRight className="text-[#a8b2c1] group-hover:text-brand-blue transition-colors" size={24} />
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    { id: 'all-users', label: 'Users with Deposits', value: stats.usersWithDeposit || 0, total: stats.totalUsers, color: 'text-white', bg: 'bg-[#28c76f]' },
                    { id: 'trade-history', label: 'Users with Orders', value: stats.usersWithOrders || 0, total: stats.totalUsers, color: 'text-white', bg: 'bg-[#7367f0]' },
                    { id: 'trade-history', label: 'Users with Profit', value: stats.usersWithProfit || 0, total: stats.totalUsers, color: 'text-white', bg: 'bg-[#ff9f43]' },
                  ].map((item, idx) => (
                    <motion.div 
                      key={idx} 
                      whileHover={{ y: -4 }} 
                      onClick={() => selectMenu(item.id)}
                      className="bg-white p-6 rounded-lg shadow-sm border border-transparent flex flex-col justify-between group cursor-pointer transition-all hover:shadow-lg h-[160px]"
                    >
                        <div className="flex items-center justify-between mb-4">
                           <div className="text-[14px] font-bold text-[#8d99ae]">{item.label}</div>
                           <div className="text-xs font-bold text-brand-blue">{Math.round((item.value / (item.total || 1)) * 100)}%</div>
                        </div>
                        <div className="text-[32px] font-bold text-[#2d3748] tracking-tight leading-none mb-4">{item.value} <span className="text-sm font-medium text-gray-400">/ {item.total}</span></div>
                        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                           <div className={`${item.bg} h-full transition-all duration-1000`} style={{ width: `${(item.value / (item.total || 1)) * 100}%` }} />
                        </div>
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Order Summary */}
                  <div className="bg-white rounded-lg border border-white shadow-sm overflow-hidden flex flex-col hover:shadow-xl transition-all">
                    <div className="p-6 border-b border-gray-100 bg-white flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-[#344161] mb-1 leading-none tracking-tight">Order Summary</h3>
                        <p className="text-[12px] text-[#8d99ae] leading-relaxed font-medium">Comprehensive visual and listing overview of current orders, categorized by trading pairs.</p>
                      </div>
                    </div>
                    <div className="p-8 flex-1 flex flex-col">
                      {/* Table */}
                      <div className="overflow-x-auto mb-8 max-h-[300px] custom-scrollbar">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="border-b border-gray-100">
                              <th className="pb-4 pt-2 font-bold text-[#8d99ae] uppercase tracking-widest text-[11px]">Trading Pair</th>
                              <th className="pb-4 pt-2 font-bold text-[#8d99ae] uppercase tracking-widest text-[11px] text-right">Volume</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                            {orderData.map((row, i) => (
                              <tr key={i} className="hover:bg-gray-50 transition-colors">
                                <td className="py-4 font-bold text-[#2d3748]">{row.name}</td>
                                <td className="py-4 text-right font-bold text-[#2d3748]">{row.value}.2709 {row.symbol}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Doughnut Chart */}
                      <div className="h-[250px] w-full mt-auto relative">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={orderData}
                              innerRadius={60}
                              outerRadius={90}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {orderData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Status Section Grid */}
                  <div className="space-y-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                       {[
                        { id: 'order-history', label: 'Total Orders', value: stats.totalOrders, icon: List, color: 'bg-[#7367f0]' },
                        { id: 'open-order', label: 'Open Orders', value: stats.openOrders, icon: RotateCcw, color: 'bg-[#00cfe8]' },
                        { id: 'order-history', label: 'Completed Orders', value: stats.completedOrders, icon: CheckCircle2, color: 'bg-[#28c76f]' },
                        { id: 'order-history', label: 'Canceled Orders', value: stats.canceledOrders, icon: X, color: 'bg-[#ea5455]' },
                       ].map((item, idx) => (
                        <div key={idx} onClick={() => selectMenu(item.id)} className="bg-white p-6 rounded-lg border border-white shadow-sm relative overflow-hidden group hover:shadow-xl transition-all h-[150px] cursor-pointer">
                          <div className="relative z-10">
                            <div className="flex items-center justify-between mb-4">
                              <div className={`w-12 h-12 ${item.color} rounded-lg flex items-center justify-center text-white shadow-md`}>
                                <item.icon size={22} />
                              </div>
                              <div className="flex gap-2">
                                <button className="text-[11px] font-bold text-brand-blue border border-brand-blue/20 px-3 py-1.5 rounded bg-brand-blue/5 hover:bg-brand-blue hover:text-white transition-all uppercase tracking-wider">View All</button>
                              </div>
                            </div>
                            <div className="text-3xl font-bold text-[#2d3748] mb-1">{item.value}</div>
                            <div className="text-[12px] font-bold text-[#8d99ae] uppercase tracking-wide">{item.label}</div>
                          </div>
                          <div className="absolute bottom-0 right-0 p-4 opacity-[0.05] pointer-events-none transform translate-x-4 translate-y-4 group-hover:translate-x-0 group-hover:translate-y-2 transition-transform duration-500 scale-125">
                            <item.icon size={80} />
                          </div>
                        </div>
                       ))}
                    </div>

                    <div 
                      onClick={() => selectMenu('all-deposits')}
                      className="bg-white rounded-lg border border-white shadow-sm p-8 hover:shadow-xl transition-all cursor-pointer"
                    >
                      <div className="mb-8 border-b border-gray-50 pb-6 flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-[#344161] mb-1 tracking-tight">Deposit Summary</h3>
                          <p className="text-[12px] text-[#8d99ae] leading-relaxed font-medium">Live breakdown of incoming funds and currency-specific activity.</p>
                        </div>
                      </div>
                      
                      <div className="space-y-6">
                        {[
                          { coin: 'USD', name: 'United States Dollar', amount: stats.sumUSD?.toFixed(4) || '0.0000', usd_amount: stats.sumUSD?.toFixed(4) || '0.0000', color: 'bg-emerald-500' },
                          { coin: 'USDT', name: 'Tether US', amount: stats.sumUSDT?.toFixed(4) || '0.0000', usd_amount: stats.sumUSDT?.toFixed(4) || '0.0000', color: 'bg-teal-500' },
                        ].map((coin, i) => (
                          <div key={i} className="flex items-center justify-between border-b border-gray-50 pb-6 last:border-0 last:pb-0">
                            <div className="flex items-center gap-5">
                              <div className={`w-12 h-12 ${coin.coin === 'USD' ? 'bg-[#e7f9f0] text-[#28c76f]' : 'bg-[#e0f9fc] text-[#00cfe8]'} rounded-lg shadow-inner flex items-center justify-center font-bold text-lg`}>
                                {coin.coin === 'USD' ? <DollarSign size={24} /> : 'T'}
                              </div>
                              <div>
                                <div className="text-[15px] font-bold text-[#2d3748]">{coin.coin}</div>
                                <div className="text-[11px] font-bold text-[#8d99ae] uppercase tracking-wider">{coin.name}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-[15px] font-bold text-[#7367f0]">{coin.amount}</div>
                              <div className="text-[11px] font-bold text-[#8d99ae] bg-gray-50 px-2.5 py-1 rounded-full text-[10px]">${coin.usd_amount} USD</div>
                            </div>
                          </div>
                        ))}
                      </div>

                       <div className="h-[200px] w-full mt-10">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'USD', value: stats.sumUSD || 0 },
                                { name: 'USDT', value: stats.sumUSDT || 0 },
                              ]}
                              innerRadius={60}
                              outerRadius={80}
                              paddingAngle={2}
                              dataKey="value"
                            >
                              <Cell fill="#10b981" />
                              <Cell fill="#4f46e5" />
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Withdraw Summary */}
                    <div 
                      onClick={() => selectMenu('all-withdrawals')}
                      className="bg-white rounded-lg border border-white shadow-sm p-8 hover:shadow-xl transition-all cursor-pointer"
                    >
                      <div className="mb-8 border-b border-gray-50 pb-6 flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-[#344161] mb-1 tracking-tight">Withdraw Summary</h3>
                          <p className="text-[12px] text-[#8d99ae] leading-relaxed font-medium">Analysis of fund outflows and currency withdrawals requested by users.</p>
                        </div>
                      </div>

                      <div className="h-[250px] w-full mb-10 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'USDT', value: stats.withdrawUSDT || 0 },
                                { name: 'USD', value: stats.withdrawUSD || 0 },
                              ]}
                              innerRadius={70}
                              outerRadius={100}
                              paddingAngle={2}
                              dataKey="value"
                            >
                              <Cell fill="#ea5455" />
                              <Cell fill="#7367f0" />
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      
                      <div className="space-y-6">
                        {[
                          { coin: 'USDT', name: 'Tether US', amount: stats.withdrawUSDT?.toFixed(4) || '0.0000', usd_amount: stats.withdrawUSDT?.toFixed(4) || '0.0000', color: 'bg-teal-500' },
                          { coin: 'USD', name: 'United States Dollar', amount: stats.withdrawUSD?.toFixed(4) || '0.0000', usd_amount: stats.withdrawUSD?.toFixed(4) || '0.0000', color: 'bg-emerald-500' },
                        ].map((coin, i) => (
                          <div key={i} className="flex items-center justify-between border-b border-gray-50 pb-6 last:border-0 last:pb-0">
                            <div className="flex items-center gap-5">
                              <div className={`w-12 h-12 ${coin.coin === 'USD' ? 'bg-[#e7f9f0] text-[#28c76f]' : 'bg-[#e0f9fc] text-[#00cfe8]'} rounded-lg flex items-center justify-center font-bold text-lg shadow-inner`}>
                                {coin.coin === 'USD' ? <DollarSign size={24} /> : 'T'}
                              </div>
                              <div>
                                <div className="text-[15px] font-bold text-[#2d3748]">{coin.coin}</div>
                                <div className="text-[11px] font-bold text-[#8d99ae] uppercase tracking-wide">{coin.name}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-[15px] font-bold text-[#ea5455]">{coin.amount}</div>
                              <div className="text-[11px] font-bold text-[#8d99ae] bg-gray-50 px-2.5 py-1 rounded-full text-[10px]">${coin.usd_amount} USD</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Other Charts (Browser, OS, Country) */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {[
                    { label: 'Login By Browser (Last 30 days)', data: [{ name: 'Handheld Browser', value: 103 }, { name: 'Others', value: 20 }] },
                    { label: 'Login By OS (Last 30 days)', data: [{ name: 'Windows 10', value: 100 }, { name: 'MacOS', value: 90 }, { name: 'Android', value: 120 }, { name: 'iOS', value: 70 }] },
                    { label: 'Login By Country (Last 30 days)', data: [{ name: 'India', value: 40 }, { name: 'USA', value: 120 }, { name: 'UK', value: 60 }, { name: 'Others', value: 90 }] },
                  ].map((chart, i) => (
                    <div key={i} className="bg-white rounded-lg border border-white shadow-sm p-8 hover:shadow-xl transition-all">
                      <h3 className="text-[15px] font-bold text-[#344161] mb-8 border-b border-gray-50 pb-4">{chart.label}</h3>
                      <div className="h-[250px] w-full flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={chart.data}
                              innerRadius={70}
                              outerRadius={90}
                              paddingAngle={3}
                              dataKey="value"
                            >
                              {chart.data.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (activeMenu?.includes('user') || activeMenu?.includes('unverified') || activeMenu?.includes('banned')) ? (
              <UserListPage 
                filter={activeMenu === 'all-users' ? undefined : activeMenu} 
                onBack={() => setActiveMenu('dashboard')}
              />
            ) : activeMenu?.includes('order') || activeMenu === 'trade-history' ? (
              <OrderListPage 
                status={activeMenu === 'open-order' ? 'running' : activeMenu === 'order-history' ? 'completed' : undefined} 
                onBack={() => setActiveMenu('dashboard')}
              />
            ) : activeMenu?.includes('deposit') || 
                activeMenu?.includes('withdrawal') || 
                activeMenu === 'transaction-history' || 
                activeMenu === 'all-deposits' || 
                activeMenu === 'all-withdrawals' 
            ? (
              <TransactionListPage 
                type={
                  activeMenu?.includes('deposit') ? 'deposit' : 
                  activeMenu?.includes('withdraw') ? 'withdraw' : 
                  undefined
                } 
                status={activeMenu?.includes('pending') ? 'pending' : undefined}
                onBack={() => setActiveMenu('dashboard')}
              />
            ) : [
              'crypto-currency', 'fiat-currency', 'manage-market', 'manage-coin-pair', 
              'ai-plans', 'manage-referral', 'support-ticket', 'subscribers',
              'login-history', 'notification-history', 'subscription-history',
              'application', 'server', 'cache', 'update'
            ].includes(activeMenu || "") ? (
              <ManagementListPage 
                type={activeMenu || ""} 
                onBack={() => setActiveMenu('dashboard')} 
              />
            ) : activeMenu === 'system-setting' || activeMenu === 'payment-gateways' || activeMenu === 'withdraw-methods' ? (
              <SystemSettings onBack={() => setActiveMenu('dashboard')} initialSetting={activeMenu === 'system-setting' ? null : activeMenu} />
            ) : activeMenu === 'global-template' ? (
              <SystemSettings onBack={() => setActiveMenu('dashboard')} initialSetting="notification" />
            ) : activeMenu === 'send-email' || activeMenu === 'send-notification' ? (
              <SendNotificationPage onBack={() => setActiveMenu('dashboard')} />
            ) : (
              <div className="bg-white p-12 rounded-xl text-center border border-gray-100 italic text-gray-400">
                The {activeMenu} interface is under development.
                <button 
                  onClick={() => setActiveMenu('dashboard')}
                  className="block mx-auto mt-4 text-brand-blue font-bold not-italic hover:underline"
                >
                  Back to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Global CSS for scrollbar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}
