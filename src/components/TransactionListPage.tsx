import { useState, useEffect } from "react";
import { collectionGroup, onSnapshot, query, orderBy, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { FileText, Search, ChevronRight, Clock, CheckCircle2, XCircle, DollarSign, ArrowLeft } from "lucide-react";

interface TransactionData {
  id: string;
  type: string;
  amount: number;
  status: string;
  trx: string;
  createdAt: any;
  userId?: string;
  remark?: string;
}

export default function TransactionListPage({ type, status, onBack }: { type?: string, status?: string, onBack?: () => void }) {
  const [transactions, setTransactions] = useState<TransactionData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collectionGroup(db, "transactions"), orderBy("createdAt", "desc"));

    const constraints = [];
    if (type && type !== 'all') constraints.push(where("type", "==", type));
    if (status && status !== 'all') constraints.push(where("status", "==", status));
    
    if (constraints.length > 0) {
      q = query(collectionGroup(db, "transactions"), ...constraints, orderBy("createdAt", "desc"));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const trxData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TransactionData[];
      setTransactions(trxData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching transactions:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [type, status]);

  const filteredTransactions = transactions.filter(t => 
    t.trx?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-amber-500 bg-amber-50';
      case 'completed':
      case 'approved':
      case 'successful': return 'text-emerald-500 bg-emerald-50';
      case 'rejected': return 'text-red-500 bg-red-50';
      default: return 'text-gray-500 bg-gray-50';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {onBack && (
            <button 
              onClick={onBack}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-brand-blue text-brand-blue rounded-md font-bold text-sm hover:bg-brand-blue hover:text-white transition-all shadow-sm group"
              title="Back to Dashboard"
            >
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              Back
            </button>
          )}
          <h2 className="text-2xl font-bold text-[#344161]">
            {type === 'deposit' ? 'Deposit Records' : 
             type === 'withdraw' ? 'Withdrawal Records' : 'Transaction History'}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search records..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-blue/20 transition-all w-[300px] text-sm"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total', value: transactions.length, icon: FileText, color: 'bg-brand-blue' },
          { label: 'Completed', value: transactions.filter(t => ['completed', 'approved', 'successful'].includes(t.status)).length, icon: CheckCircle2, color: 'bg-emerald-500' },
          { label: 'Pending', value: transactions.filter(t => t.status === 'pending').length, icon: Clock, color: 'bg-amber-500' },
          { label: 'Rejected', value: transactions.filter(t => t.status === 'rejected').length, icon: XCircle, color: 'bg-red-500' },
        ].map((item, idx) => (
          <div key={idx} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`${item.color} w-12 h-12 rounded-lg flex items-center justify-center text-white shadow-sm`}>
              <item.icon size={24} />
            </div>
            <div>
              <div className="text-[12px] font-bold text-gray-400 uppercase tracking-wider">{item.label}</div>
              <div className="text-2xl font-bold text-gray-900 leading-none mt-1">{item.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Transaction ID</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">Loading transactions...</td>
                </tr>
              ) : filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">No transactions found.</td>
                </tr>
              ) : filteredTransactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900">{trx.trx || trx.id.slice(0, 12)}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[11px] font-bold text-gray-500 uppercase">{trx.type}</span>
                  </td>
                  <td className="px-6 py-4 font-bold text-emerald-600">${trx.amount?.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock size={14} />
                      {trx.createdAt?.toDate ? trx.createdAt.toDate().toLocaleString() : 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${getStatusColor(trx.status)}`}>
                      {trx.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-gray-400 hover:text-brand-blue hover:bg-brand-blue/5 rounded-lg transition-all">
                      <ChevronRight size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
