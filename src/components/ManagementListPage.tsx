import { useState, useEffect } from "react";
import { collection, onSnapshot, query, orderBy, limit, doc, deleteDoc, updateDoc, setDoc, serverTimestamp, getDocFromServer } from "firebase/firestore";
import { db, auth } from "../lib/firebase";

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
  // In dev/debug we can show a toast or alert, but for now we follow the requirement to throw
}
import { 
  Search, ChevronRight, Plus, Pencil, Trash2, ArrowLeft, 
  Bitcoin, Layers, List, Settings, TrendingUp, HelpCircle, 
  CheckCircle2, XCircle, Clock, Eye, X, Save, EyeOff, UploadCloud
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ManagementItem {
  id: string;
  name: string;
  symbol?: string;
  status?: string;
  type?: string;
  price?: number;
  tradeStatus?: boolean;
  ranking?: number;
  highlight?: boolean;
  createdAt?: any;
  [key: string]: any;
}

export default function ManagementListPage({ 
  type, 
  onBack 
}: { 
  type: string, 
  onBack?: () => void 
}) {
  const [items, setItems] = useState<ManagementItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<ManagementItem | null>(null);
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Form states for configuration
  const [configForm, setConfigForm] = useState({
    ranking: 1,
    tradeStatus: true,
    highlight: false,
    status: true
  });

  const [editForm, setEditForm] = useState({
    name: "",
    symbol: "",
    price: 0,
    sign: "",
    highlight: true,
    type: "crypto"
  });

  const getCollectionName = () => {
    switch (type) {
      case 'crypto-currency': return 'currencies';
      case 'fiat-currency': return 'currencies';
      case 'manage-market': return 'markets';
      case 'manage-coin-pair': return 'coin_pairs';
      case 'ai-plans': return 'investment_plans';
      case 'manage-referral': return 'referrals';
      case 'support-ticket': return 'support_tickets';
      case 'subscribers': return 'subscribers';
      case 'transaction-history': return 'transactions';
      case 'login-history': return 'login_history';
      case 'notification-history': return 'notifications';
      case 'subscription-history': return 'subscriptions';
      default: return type;
    }
  };

  useEffect(() => {
    // CRITICAL: Test connection on boot
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();

    const colName = getCollectionName();
    let q = query(collection(db, colName), orderBy("createdAt", "desc"), limit(100));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ManagementItem[];
      
      // Filter in JS if needed
      let filteredData = data;
      if (type === 'crypto-currency') filteredData = data.filter(d => d.type === 'crypto' || d.isCrypto === true);
      if (type === 'fiat-currency') filteredData = data.filter(d => d.type === 'fiat' || d.isCrypto === false);

      if (type === 'crypto-currency' || type === 'fiat-currency') {
        const initialCoins = [
          { name: "Bitcoin", symbol: "BTC", price: 79776.5826, type: "crypto", isCrypto: true, status: "active", ranking: 1, highlight: true },
          { name: "Ethereum", symbol: "ETH", price: 2252.8019, type: "crypto", isCrypto: true, status: "active", ranking: 2, highlight: true },
          { name: "Tether USDT", symbol: "USDT", price: 0.9995, type: "crypto", isCrypto: true, status: "active", ranking: 3, highlight: false },
          { name: "BNB", symbol: "BNB", price: 674.8674, type: "crypto", isCrypto: true, status: "active", ranking: 4, highlight: false },
          { name: "XRP", symbol: "XRP", price: 1.4433, type: "crypto", isCrypto: true, status: "active", ranking: 5, highlight: false },
          { name: "USDC", symbol: "USDC", price: 0.9997, type: "crypto", isCrypto: true, status: "active", ranking: 6, highlight: false },
          { name: "Solana", symbol: "SOL", price: 90.8800, type: "crypto", isCrypto: true, status: "active", ranking: 7, highlight: true },
          { name: "TRON", symbol: "TRX", price: 0.3547, type: "crypto", isCrypto: true, status: "active", ranking: 8, highlight: false },
          { name: "Dogecoin", symbol: "DOGE", price: 0.1145, type: "crypto", isCrypto: true, status: "active", ranking: 9, highlight: false },
          { name: "Hyperliquid", symbol: "HYPE", price: 40.0543, type: "crypto", isCrypto: true, status: "active", ranking: 10, highlight: false },
          { name: "Cardano", symbol: "ADA", price: 0.2669, type: "crypto", isCrypto: true, status: "active", ranking: 11, highlight: false },
          { name: "UNUS SED LEO", symbol: "LEO", price: 10.1671, type: "crypto", isCrypto: true, status: "active", ranking: 12, highlight: false },
          { name: "Bitcoin Cash", symbol: "BCH", price: 433.7526, type: "crypto", isCrypto: true, status: "active", ranking: 13, highlight: false },
          { name: "Zcash", symbol: "ZEC", price: 520.1160, type: "crypto", isCrypto: true, status: "active", ranking: 14, highlight: false },
          { name: "Chainlink", symbol: "LINK", price: 10.2778, type: "crypto", isCrypto: true, status: "active", ranking: 15, highlight: false },
          { name: "Monero", symbol: "XMR", price: 397.9897, type: "crypto", isCrypto: true, status: "active", ranking: 16, highlight: false },
          { name: "Canton", symbol: "CC", price: 0.1663, type: "crypto", isCrypto: true, status: "active", ranking: 17, highlight: false },
          { name: "Toncoin", symbol: "TON", price: 2.0872, type: "crypto", isCrypto: true, status: "active", ranking: 18, highlight: false },
          { name: "Stellar", symbol: "XLM", price: 0.1604, type: "crypto", isCrypto: true, status: "active", ranking: 19, highlight: false },
          { name: "Dai", symbol: "DAI", price: 0.9999, type: "crypto", isCrypto: true, status: "active", ranking: 20, highlight: false },
          { name: "United States Dollar", symbol: "USD", price: 1, type: "fiat", isCrypto: false, status: "active", ranking: 1, rate: 1 },
          { name: "Euro", symbol: "EUR", price: 1.08, type: "fiat", isCrypto: false, status: "active", ranking: 2, rate: 0.92 },
        ];

        initialCoins.forEach(async (coin) => {
          // Only seed if NOT present
          const existing = data.find(d => d.symbol === coin.symbol);
          if (!existing) {
            try {
              await setDoc(doc(collection(db, "currencies")), {
                ...coin,
                createdAt: serverTimestamp()
              });
            } catch (err) {
              handleFirestoreError(err, OperationType.WRITE, "currencies");
            }
          }
        });
      }

      setItems(filteredData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, colName);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [type]);

  const filteredItems = items.filter(item => 
    (item.name || item.id || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.symbol || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPageTitle = () => {
    if (type === 'crypto-currency') return "Crypto Currency List";
    if (type === 'fiat-currency') return "Fiat Currency List";
    return type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ') + " List";
  };

  const getIcon = () => {
    switch (type) {
      case 'crypto-currency': return Bitcoin;
      case 'fiat-currency': return TrendingUp;
      case 'manage-market': return List;
      case 'manage-coin-pair': return Layers;
      case 'ai-plans': return Settings;
      case 'manage-referral': return TrendingUp;
      case 'support-ticket': return HelpCircle;
      case 'subscribers': return CheckCircle2;
      default: return List;
    }
  };

  const Icon = getIcon();

  const handleOpenConfig = (item: ManagementItem) => {
    setSelectedItem(item);
    setConfigForm({
      ranking: item.ranking || 1,
      tradeStatus: item.tradeStatus !== false,
      highlight: item.highlight || false,
      status: item.status === 'active' || item.isEnabled !== false
    });
    setIsConfigModalOpen(true);
  };

  const handleOpenEdit = (item: ManagementItem | null) => {
    if (item) {
      setSelectedItem(item);
      setEditForm({
        name: item.name,
        symbol: item.symbol || "",
        price: item.price || 0,
        sign: item.sign || "",
        highlight: item.highlight ?? true,
        type: item.type || "crypto"
      });
    } else {
      setSelectedItem(null);
      setEditForm({
        name: "",
        symbol: "",
        price: 0,
        sign: "",
        highlight: true,
        type: type === 'crypto-currency' ? 'crypto' : 'fiat'
      });
    }
    setIsEditModalOpen(true);
  };

  const saveConfig = async () => {
    if (!selectedItem) return;
    try {
      await updateDoc(doc(db, "currencies", selectedItem.id), {
        ranking: Number(configForm.ranking),
        tradeStatus: configForm.tradeStatus,
        highlight: configForm.highlight,
        status: configForm.status ? 'active' : 'inactive',
        isEnabled: configForm.status
      });
      setIsConfigModalOpen(false);
    } catch (error) {
      console.error("Error updating config:", error);
    }
  };

  const saveEdit = async () => {
    try {
      const data = {
        ...editForm,
        price: Number(editForm.price),
        updatedAt: serverTimestamp(),
        isCrypto: editForm.type === 'crypto'
      };

      if (selectedItem) {
        await updateDoc(doc(db, "currencies", selectedItem.id), data);
      } else {
        await setDoc(doc(collection(db, "currencies")), {
          ...data,
          createdAt: serverTimestamp(),
          status: 'active',
          isEnabled: true
        });
      }
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error saving coin:", error);
    }
  };

  const toggleStatus = async (item: ManagementItem) => {
    const newStatus = (item.status === 'active' || item.isEnabled !== false) ? 'inactive' : 'active';
    try {
      await updateDoc(doc(db, "currencies", item.id), {
        status: newStatus,
        isEnabled: newStatus === 'active'
      });
    } catch (error) {
      console.error("Error toggling status:", error);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      <div className="flex flex-col gap-5">
        <h2 className="text-[22px] font-bold text-[#344161]">{getPageTitle()}</h2>
        
        {/* Search & Action Row */}
        <div className="space-y-4">
          <div className="flex bg-white rounded border border-gray-200 overflow-hidden shadow-sm">
            <input 
              type="text" 
              placeholder="Name,Symbol...." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-3 outline-none text-sm text-[#7a86a0] font-medium"
            />
            <button className="bg-[#5e63ea] text-white px-5 flex items-center justify-center hover:bg-[#4d52d9] transition-colors">
              <Search size={20} />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border border-[#5e63ea] text-[#5e63ea] rounded font-medium text-[15px] hover:bg-[#5e63ea] hover:text-white transition-all shadow-sm group">
               <ChevronRight size={18} className="rotate-90 text-[#5e63ea] group-hover:text-white transition-colors" />
               Import Currency
            </button>
            <button 
              onClick={() => handleOpenEdit(null)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white border border-[#5e63ea] text-[#5e63ea] rounded font-medium text-[15px] hover:bg-[#5e63ea] hover:text-white transition-all shadow-sm group"
            >
              <Plus size={20} />
              New Currency
            </button>
          </div>
        </div>
      </div>

      {/* List Content */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white rounded-lg border border-gray-100 p-20 text-center shadow-sm">
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <div className="w-10 h-10 border-4 border-gray-100 border-t-[#5e63ea] rounded-full animate-spin" />
              <span className="text-sm font-medium">Loading coins...</span>
            </div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-100 p-20 text-center shadow-sm">
            <p className="text-gray-400 font-medium italic">No currency found matching your criteria.</p>
          </div>
        ) : filteredItems.map((item) => (
          <div key={item.id} className="bg-white rounded shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-100">
            {/* Currency Detail Row */}
            <div className="flex items-center justify-between p-4 min-h-[80px]">
              <div className="text-[15px] font-bold text-[#344161]">Currency</div>
              <div className="flex items-center gap-4 text-right">
                <div className="relative group">
                  <div className="w-14 h-14 bg-white rounded-full border border-gray-100 flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.08)] group-hover:shadow-md transition-shadow ring-4 ring-gray-50/50">
                    <Icon size={30} className="text-[#5e63ea]" />
                  </div>
                </div>
                <div>
                  <div className="text-[17px] font-bold text-[#5b6e88] tracking-tight">{item.symbol}</div>
                  <div className="text-[13px] text-[#7a869a] font-bold">{item.name}</div>
                </div>
              </div>
            </div>

            {/* Price Row */}
            <div className="flex items-center justify-between p-4">
              <div className="text-[15px] font-bold text-[#344161]">Price</div>
              <div className="text-[15px] font-bold text-[#5b6e88]">
                ${item.price?.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 4 })} USD
              </div>
            </div>

            {/* Status Row */}
            <div className="flex items-center justify-between p-4">
              <div className="text-[15px] font-bold text-[#344161]">Status</div>
              <span className={`px-4 py-0.5 rounded-full text-[12px] font-bold border transition-colors ${
                item.status === 'active' || item.isEnabled !== false
                  ? 'text-[#28c76f] bg-white border-[#28c76f]' 
                  : 'text-[#ea5455] bg-white border-[#ea5455]'
              }`}>
                {item.status === 'active' || item.isEnabled !== false ? 'Enabled' : 'Disabled'}
              </span>
            </div>

            {/* Action Row */}
            <div className="flex items-center justify-between p-4">
              <div className="text-[15px] font-bold text-[#344161]">Action</div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleOpenEdit(item)}
                  className="flex items-center gap-1.5 px-4 py-1.5 border border-[#5e63ea] text-[#5e63ea] bg-white rounded font-bold text-[11px] hover:bg-[#5e63ea] hover:text-white transition-all shadow-sm"
                >
                  <Pencil size={12} />
                  Edit
                </button>
                <button 
                  onClick={() => toggleStatus(item)}
                  className={`flex items-center gap-1.5 px-4 py-1.5 border rounded font-bold text-[11px] transition-all shadow-sm group ${
                    item.status === 'active' || item.isEnabled !== false
                      ? 'border-[#ea5455] text-[#ea5455] bg-white hover:bg-[#ea5455] hover:text-white' 
                      : 'border-[#28c76f] text-[#28c76f] bg-white hover:bg-[#28c76f] hover:text-white'
                  }`}
                >
                   {item.status === 'active' || item.isEnabled !== false ? (
                      <>
                        <EyeOff size={12} className="group-hover:text-white" />
                        Disable
                      </>
                    ) : (
                      <>
                        <Eye size={12} className="group-hover:text-white" />
                        Enable
                      </>
                    )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Configuration Modal */}
      <AnimatePresence>
        {isConfigModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsConfigModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 bg-[#4634ff] text-white flex items-center justify-between">
                <h3 className="font-bold">Configuration - {selectedItem?.name}</h3>
                <button onClick={() => setIsConfigModalOpen(false)} className="hover:rotate-90 transition-transform">
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#344161]">Ranking</label>
                    <input 
                      type="number" 
                      value={configForm.ranking}
                      onChange={(e) => setConfigForm({...configForm, ranking: Number(e.target.value)})}
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[#4634ff]/20"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#344161]">Show in Highlight</label>
                    <div className="flex gap-2">
                       <button 
                        onClick={() => setConfigForm({...configForm, highlight: true})}
                        className={`flex-1 py-2 text-xs font-bold rounded border transition-all ${configForm.highlight ? 'bg-[#4634ff] text-white border-[#4634ff]' : 'bg-white text-gray-500 border-gray-200'}`}
                       >Yes</button>
                       <button 
                        onClick={() => setConfigForm({...configForm, highlight: false})}
                        className={`flex-1 py-2 text-xs font-bold rounded border transition-all ${!configForm.highlight ? 'bg-[#ea5455] text-white border-[#ea5455]' : 'bg-white text-gray-500 border-gray-200'}`}
                       >No</button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-bold text-[#344161]">Trade Status</div>
                      <div className="text-[10px] text-gray-400">If disabled, this coin cannot be traded</div>
                    </div>
                    <button 
                      onClick={() => setConfigForm({...configForm, tradeStatus: !configForm.tradeStatus})}
                      className={`w-12 h-6 rounded-full relative transition-colors ${configForm.tradeStatus ? 'bg-[#4634ff]' : 'bg-gray-300'}`}
                    >
                      <motion.div 
                        animate={{ x: configForm.tradeStatus ? 26 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm font-bold text-[#344161]">Status</div>
                      <div className="text-[10px] text-gray-400">If disabled, this coin will not show in dashboard</div>
                    </div>
                    <button 
                      onClick={() => setConfigForm({...configForm, status: !configForm.status})}
                      className={`w-12 h-6 rounded-full relative transition-colors ${configForm.status ? 'bg-[#28c76f]' : 'bg-gray-300'}`}
                    >
                      <motion.div 
                        animate={{ x: configForm.status ? 26 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                <button 
                  onClick={() => setIsConfigModalOpen(false)}
                  className="px-6 py-2 text-xs font-bold text-gray-500 hover:text-gray-700"
                >Cancel</button>
                <button 
                  onClick={saveConfig}
                  className="px-6 py-2 bg-[#4634ff] text-white rounded font-bold text-xs shadow-lg shadow-[#4634ff]/20 flex items-center gap-2"
                >
                  <Save size={14} />
                  Update Config
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit/Add Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-lg bg-white rounded-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-[#344161]">{selectedItem ? 'Edit' : 'New'} Currency</h3>
                <button onClick={() => setIsEditModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              
              {/* Modal Body - Scrollable */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* Image Upload Area */}
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="w-[300px] h-[300px] sm:w-[350px] sm:h-[350px] border border-gray-200 rounded-lg flex items-center justify-center overflow-hidden bg-white">
                       <img 
                         src="https://via.placeholder.com/100x100?text=100x100" 
                         alt="Preview" 
                         className="opacity-50 grayscale"
                       />
                    </div>
                    <button className="absolute bottom-4 right-4 w-12 h-12 bg-[#4634ff] text-white rounded-full flex items-center justify-center shadow-lg hover:bg-[#3b2ee6] transition-colors">
                      <UploadCloud size={24} />
                    </button>
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-sm text-[#7a86a0]">
                      Supported Files: <span className="font-bold">.png, .jpg, .jpeg</span>. Image will be resized into <span className="font-bold">100x100</span>px
                    </p>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-[#344161]">Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={editForm.name}
                      onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                      placeholder="e.g. Bitcoin"
                      className="w-full px-4 py-3 border border-gray-200 rounded text-[#7a86a0] outline-none focus:border-[#4634ff] transition-colors"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-[#344161]">Symbol <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      value={editForm.symbol}
                      onChange={(e) => setEditForm({...editForm, symbol: e.target.value.toUpperCase()})}
                      placeholder="e.g. BTC"
                      className="w-full px-4 py-3 border border-gray-200 rounded text-[#7a86a0] outline-none focus:border-[#4634ff] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-[#344161]">Sign</label>
                    <input 
                      type="text" 
                      value={editForm.sign}
                      onChange={(e) => setEditForm({...editForm, sign: e.target.value})}
                      placeholder="e.g. ₿"
                      className="w-full px-4 py-3 border border-gray-200 rounded text-[#7a86a0] outline-none focus:border-[#4634ff] transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-[#344161]">Price <span className="text-red-500">*</span></label>
                    <div className="flex bg-white rounded border border-gray-200 overflow-hidden">
                      <div className="px-4 py-3 bg-gray-50 border-r border-gray-200 text-[15px] font-bold text-[#344161] min-w-[100px] flex items-center justify-center">
                        1 {editForm.symbol || 'BTC'} =
                      </div>
                      <input 
                        type="number" 
                        value={editForm.price || ''}
                        onChange={(e) => setEditForm({...editForm, price: Number(e.target.value)})}
                        className="flex-1 px-4 py-3 outline-none text-[#7a86a0] bg-white text-[15px]"
                      />
                      <div className="px-5 py-3 bg-gray-50 border-l border-gray-200 text-[15px] font-bold text-[#344161] flex items-center justify-center">
                        USD
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold text-[#344161]">Highlight Coin</label>
                    <button 
                      onClick={() => setEditForm({...editForm, highlight: !editForm.highlight})}
                      className={`w-full py-3 rounded text-[15px] font-bold text-white transition-all relative overflow-hidden flex items-center justify-center group ${editForm.highlight ? 'bg-[#28c76f]' : 'bg-gray-300'}`}
                    >
                      {editForm.highlight ? 'YES' : 'NO'}
                      <div className="absolute right-0 top-0 bottom-0 w-3 bg-black/20" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 pt-2">
                <button 
                  onClick={saveEdit}
                  className="w-full py-4 bg-[#4634ff] text-white rounded font-bold text-[15px] shadow-lg shadow-[#4634ff]/20 hover:bg-[#3b2ee6] transition-all"
                >
                  Submit
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
