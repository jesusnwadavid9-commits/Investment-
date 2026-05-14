import { useState, useEffect } from "react";
import { collectionGroup, onSnapshot, query, orderBy, where, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { List, Search, ChevronRight, Clock, CheckCircle2, XCircle, TrendingUp, ArrowLeft, Eye } from "lucide-react";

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
}

interface OrderData {
  id: string;
  planId: string;
  planName: string;
  amount: number;
  profit: number;
  status: string;
  createdAt: any;
  userId: string;
  userEmail?: string;
  userName?: string;
  symbol?: string; // For trading symbols if available
  side?: 'Buy' | 'Sell';
  type?: 'Limit' | 'Market';
}

export default function OrderListPage({ status, onBack }: { status?: string, onBack?: () => void }) {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collectionGroup(db, "orders"), orderBy("createdAt", "desc"));

    if (status && status !== 'all') {
      q = query(collectionGroup(db, "orders"), where("status", "==", status), orderBy("createdAt", "desc"));
    }

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const orderDocs = snapshot.docs;
      const orderDataList: OrderData[] = [];

      for (const orderDoc of orderDocs) {
        const data = orderDoc.data();
        const order: OrderData = {
          id: orderDoc.id,
          planId: data.planId,
          planName: data.planName,
          amount: data.amount,
          profit: data.profit || 0,
          status: data.status,
          createdAt: data.createdAt,
          userId: data.userId,
          symbol: data.symbol || 'BTC/USDT',
          side: data.side || 'Buy',
          type: data.type || 'Market'
        };

        // Try to fetch user info for admin view
        if (order.userId) {
          try {
            const userDoc = await getDoc(doc(db, "users", order.userId));
            if (userDoc.exists()) {
              const userData = userDoc.data();
              order.userName = userData.fullName || userData.name;
              order.userEmail = userData.email;
            }
          } catch (e) {
            console.error("Error fetching user for order:", e);
          }
        }
        orderDataList.push(order);
      }

      setOrders(orderDataList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "orders (collectionGroup)");
      setLoading(false);
    });

    return () => unsubscribe();
  }, [status]);

  const filteredOrders = orders.filter(o => 
    o.planName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.userName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-amber-500 bg-amber-50 border-amber-100';
      case 'completed': return 'text-emerald-500 bg-emerald-50 border-emerald-100';
      case 'canceled': return 'text-red-500 bg-red-50 border-red-100';
      default: return 'text-gray-500 bg-gray-50 border-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {onBack && (
            <button 
              onClick={onBack}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-[#4634ff] text-[#4634ff] rounded font-bold text-xs hover:bg-[#4634ff] hover:text-white transition-all shadow-sm group"
            >
              <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              Back
            </button>
          )}
          <h2 className="text-xl font-bold text-[#344161]">
            {status === 'running' ? 'Open Order' : 
             status === 'completed' ? 'Order History' :
             status === 'canceled' ? 'Canceled Orders' : 'Trade Orders'}
          </h2>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Order ID / User / Coin" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-[#4634ff]/20 transition-all w-full sm:w-[350px] text-sm shadow-sm"
          />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Order', value: orders.length, icon: List, color: 'bg-[#4634ff]' },
          { label: 'Open Order', value: orders.filter(o => o.status === 'running').length, icon: Clock, color: 'bg-[#ff9f43]' },
          { label: 'Completed Order', value: orders.filter(o => o.status === 'completed').length, icon: CheckCircle2, color: 'bg-[#28c76f]' },
          { label: 'Canceled Order', value: orders.filter(o => o.status === 'canceled').length, icon: XCircle, color: 'bg-[#ea5455]' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white p-5 rounded-lg border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`${item.color} w-11 h-11 rounded-lg flex items-center justify-center text-white shadow-sm`}>
              <item.icon size={22} />
            </div>
            <div>
              <div className="text-[12px] font-bold text-[#344161] tracking-tight">{item.label}</div>
              <div className="text-xl font-bold text-[#344161] leading-none mt-1">{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#4634ff] border-b border-[#4634ff]">
                <th className="px-6 py-4 text-[13px] font-bold text-white uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-[13px] font-bold text-white uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-4 text-[13px] font-bold text-white uppercase tracking-wider">Symbol</th>
                <th className="px-6 py-4 text-[13px] font-bold text-white uppercase tracking-wider">Type / Side</th>
                <th className="px-6 py-4 text-[13px] font-bold text-white uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-[13px] font-bold text-white uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-[13px] font-bold text-white uppercase tracking-wider text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <div className="w-10 h-10 border-4 border-gray-100 border-t-[#4634ff] rounded-full animate-spin" />
                      <span className="text-sm font-medium">Fetching orders...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-300">
                        <List size={32} />
                      </div>
                      <span className="text-gray-400 font-medium italic">No orders found matching your criteria.</span>
                    </div>
                  </td>
                </tr>
              ) : filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#344161]">{order.userName || 'Anonymous'}</span>
                      <span className="text-xs text-[#4634ff] font-medium link-hover cursor-pointer">{order.userEmail || 'No Email'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold text-[#344161]">#{order.id.slice(0, 8).toUpperCase()}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       <span className="text-sm font-bold text-gray-700">{order.symbol || order.planName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-black text-gray-400 uppercase leading-none">{order.type}</span>
                      <span className={`text-xs font-bold mt-1 ${order.side === 'Buy' ? 'text-[#28c76f]' : 'text-[#ea5455]'}`}>{order.side}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#344161]">${order.amount?.toFixed(2)}</span>
                      <span className="text-[10px] text-gray-400">Total volume</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase border ${getStatusColor(order.status)}`}>
                      {order.status === 'running' ? 'Open' : order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#4634ff] text-[#4634ff] rounded font-bold text-[11px] hover:bg-[#4634ff] hover:text-white transition-all shadow-sm group"
                      title="View Details"
                    >
                      <Eye size={12} className="group-hover:scale-110 transition-transform" />
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Footer Info */}
      {!loading && filteredOrders.length > 0 && (
        <div className="flex items-center justify-between py-4 px-2">
           <p className="text-xs text-gray-500">Showing {filteredOrders.length} orders across the platform</p>
           <p className="text-xs font-bold text-[#4634ff] cursor-pointer hover:underline">View Next Page →</p>
        </div>
      )}
    </div>
  );
}
