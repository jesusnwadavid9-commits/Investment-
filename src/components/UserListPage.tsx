import { useState, useEffect } from "react";
import { collection, onSnapshot, query, where, orderBy, limit, doc, deleteDoc } from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { Users, Search, ChevronRight, Mail, Phone, Calendar, Shield, ShieldAlert, ArrowLeft, Trash2, Gavel } from "lucide-react";
import { motion } from "motion/react";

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

interface UserData {
  id: string;
  uid: string;
  username: string;
  email: string;
  balance: number;
  totalDeposit?: number;
  totalWithdraw?: number;
  totalInvest?: number;
  totalProfit?: number;
  isActive: boolean;
  emailVerified: boolean;
  mobileVerified: boolean;
  createdAt: any;
}

export default function UserListPage({ filter, onBack }: { filter?: string, onBack?: () => void }) {
  const [users, setUsers] = useState<UserData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(collection(db, "users"), orderBy("createdAt", "desc"), limit(50));

    if (filter === "active") {
        q = query(collection(db, "users"), where("isActive", "==", true), orderBy("createdAt", "desc"), limit(50));
    } else if (filter === "email-unverified") {
        q = query(collection(db, "users"), where("emailVerified", "==", false), orderBy("createdAt", "desc"), limit(50));
    } else if (filter === "mobile-unverified") {
        q = query(collection(db, "users"), where("mobileVerified", "==", false), orderBy("createdAt", "desc"), limit(50));
    } else if (filter === "kyc-unverified") {
        q = query(collection(db, "users"), where("kycVerified", "==", false), orderBy("createdAt", "desc"), limit(50));
    } else if (filter === "kyc-pending") {
        q = query(collection(db, "users"), where("kycStatus", "==", "pending"), orderBy("createdAt", "desc"), limit(50));
    } else if (filter === "banned-users") {
        q = query(collection(db, "users"), where("isActive", "==", false), orderBy("createdAt", "desc"), limit(50));
    } else if (filter === "auction-users") {
        q = query(collection(db, "users"), where("isAuction", "==", true), orderBy("createdAt", "desc"), limit(50));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const userData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserData[];
      setUsers(userData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching users:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [filter]);

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    
    try {
      await deleteDoc(doc(db, "users", userId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${userId}`);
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
            {filter === 'active' ? 'Active Users' : 
             filter === 'email-unverified' ? 'Email Unverified Users' :
             filter === 'mobile-unverified' ? 'Mobile Unverified Users' : 
             filter === 'auction-users' ? 'Auction Users' : 'All Users'}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white rounded-md border border-gray-200 p-1">
             <button 
               onClick={() => {
                 const event = new CustomEvent('switch-admin-view', { detail: 'all-users' });
                 window.dispatchEvent(event);
               }}
               className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${!filter || filter === 'all-users' ? 'bg-brand-blue text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
             >
               All Users
             </button>
             <button 
               onClick={() => {
                 // Trigger parent to change filter to 'auction-users'
                 const event = new CustomEvent('switch-admin-view', { detail: 'auction-users' });
                 window.dispatchEvent(event);
               }}
               className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all flex items-center gap-2 ${filter === 'auction-users' ? 'bg-brand-blue text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
             >
               <Gavel size={14} />
               Auction
             </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search users..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-brand-blue/20 transition-all w-[240px]"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">User</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Stats</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Balance</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Joined</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">Loading users...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-400">No users found.</td>
                </tr>
              ) : filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-brand-blue/10 rounded-full flex items-center justify-center text-brand-blue font-bold">
                        {user.username[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">{user.username}</div>
                        <div className="text-xs text-gray-400">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                     <div className="flex flex-col gap-1 text-[10px] font-bold">
                        <div className="flex justify-between gap-4">
                           <span className="text-gray-400 uppercase tracking-tighter">Dep:</span>
                           <span className="text-emerald-600">${user.totalDeposit?.toFixed(2) || '0.00'}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                           <span className="text-gray-400 uppercase tracking-tighter">With:</span>
                           <span className="text-red-500">${user.totalWithdraw?.toFixed(2) || '0.00'}</span>
                        </div>
                        <div className="flex justify-between gap-4 border-t border-gray-100 pt-1">
                           <span className="text-gray-400 uppercase tracking-tighter">Inv/Prof:</span>
                           <span className="text-brand-blue">${user.totalInvest?.toFixed(2) || '0.00'} / ${user.totalProfit?.toFixed(2) || '0.00'}</span>
                        </div>
                        <div className="flex gap-1 mt-1 border-t border-gray-100 pt-1">
                           <div className={`w-2 h-2 rounded-full ${user.emailVerified ? 'bg-emerald-500' : 'bg-gray-200'}`} title="Email" />
                           <div className={`w-2 h-2 rounded-full ${user.mobileVerified ? 'bg-emerald-500' : 'bg-gray-200'}`} title="Mobile" />
                           <div className={`w-2 h-2 rounded-full ${(user.totalDeposit || 0) > 0 ? 'bg-emerald-500' : 'bg-gray-200'}`} title="Deposit" />
                           <div className={`w-2 h-2 rounded-full ${(user.totalInvest || 0) > 0 ? 'bg-emerald-500' : 'bg-gray-200'}`} title="Order" />
                        </div>
                     </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-brand-blue">${user.balance?.toFixed(2) || '0.00'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-500">
                      {user.createdAt?.toDate ? user.createdAt.toDate().toLocaleDateString() : 'N/A'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                       {user.emailVerified ? (
                         <Shield className="text-emerald-500" size={16} title="Email Verified" />
                       ) : (
                         <ShieldAlert className="text-red-500" size={16} title="Email Unverified" />
                       )}
                       {user.isActive ? (
                         <span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 text-[10px] font-bold rounded-full uppercase">Active</span>
                       ) : (
                         <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-bold rounded-full uppercase">Banned</span>
                       )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleDeleteUser(user.id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Quick Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-brand-blue hover:bg-brand-blue/5 rounded-lg transition-all">
                        <ChevronRight size={20} />
                      </button>
                    </div>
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
