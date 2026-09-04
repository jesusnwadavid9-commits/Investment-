import { useState, useEffect } from "react";
import { collection, collectionGroup, onSnapshot, query, orderBy, limit, Timestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Bell, User, ShoppingCart, DollarSign, Clock, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Activity {
  id: string;
  type: 'user' | 'order' | 'transaction';
  title: string;
  message: string;
  createdAt: Timestamp;
}

export default function NotificationDropdown({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    if (!isOpen) return;

    // Listen to latest users
    const usersUnsub = onSnapshot(query(collection(db, "users"), orderBy("createdAt", "desc"), limit(5)), (snap) => {
      const userActivities = snap.docs.map(doc => ({
        id: doc.id,
        type: 'user' as const,
        title: 'New Member',
        message: `New member registered: ${doc.data().username || doc.data().email?.split('@')[0]}`,
        createdAt: doc.data().createdAt
      }));
      updateActivities(userActivities);
    }, (err) => {
      console.warn("Notification users listener warning:", err);
    });

    // Listen to latest orders
    const ordersUnsub = onSnapshot(query(collectionGroup(db, "orders"), orderBy("createdAt", "desc"), limit(5)), (snap) => {
      const orderActivities = snap.docs.map(doc => ({
        id: doc.id,
        type: 'order' as const,
        title: 'New Order',
        message: `New investment order for ${doc.data().planName || 'Investment Plan'}`,
        createdAt: doc.data().createdAt
      }));
      updateActivities(orderActivities);
    }, (err) => {
      console.warn("Notification orders listener warning:", err);
    });

    // Listen to latest transactions
    const transactionsUnsub = onSnapshot(query(collectionGroup(db, "transactions"), orderBy("createdAt", "desc"), limit(5)), (snap) => {
      const transActivities = snap.docs.map(doc => {
        const data = doc.data();
        const type = data.type === 'deposit' ? 'Deposit' : 'Withdrawal';
        return {
          id: doc.id,
          type: 'transaction' as const,
          title: `${type} Activity`,
          message: `${type} of $${data.amount} ${data.status === 'completed' ? 'processed successfully' : 'is pending'}`,
          createdAt: data.createdAt
        };
      });
      updateActivities(transActivities);
    }, (err) => {
      console.warn("Notification transactions listener warning:", err);
    });

    return () => {
      usersUnsub();
      ordersUnsub();
      transactionsUnsub();
    };
  }, [isOpen]);

  const updateActivities = (newItems: Activity[]) => {
    setActivities(prev => {
      const combined = [...prev, ...newItems];
      // Deduplicate by ID and sort
      const unique = Array.from(new Map(combined.map(item => [item.id, item])).values());
      return unique.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)).slice(0, 10);
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'user': return <User size={20} className="text-blue-500" />;
      case 'order': return <ShoppingCart size={20} className="text-emerald-500" />;
      case 'transaction': return <DollarSign size={20} className="text-amber-500" />;
      default: return <Bell size={20} />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <div className="fixed inset-0 z-[60]" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-x-4 top-24 sm:absolute sm:inset-auto sm:top-[50px] sm:right-0 sm:w-[400px] bg-white rounded-xl shadow-2xl border border-gray-100 z-[70] overflow-hidden"
          >
            <div className="p-5 border-b border-gray-100 bg-white text-center sm:text-left">
              <h3 className="font-bold text-[#495057] text-[16px]">Notification</h3>
              <p className="text-[13px] text-gray-500">You have {activities.length} unread notifications</p>
            </div>
            
            <div className="max-h-[60vh] sm:max-h-[450px] overflow-y-auto custom-scrollbar">
              {activities.length === 0 ? (
                <div className="p-12 text-center">
                  <Bell className="text-gray-200 mx-auto mb-3" size={32} />
                  <p className="text-gray-400 font-medium italic">No unread notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {activities.map((item) => (
                    <div key={item.id} className="p-5 hover:bg-gray-50 transition-colors cursor-pointer group text-center sm:text-left">
                      <div className="space-y-1">
                        <h4 className="text-[14px] sm:text-[15px] font-bold text-[#495057] leading-relaxed group-hover:text-brand-blue transition-colors">
                          {item.message}
                        </h4>
                        <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[12px] text-brand-blue font-semibold">
                          <Clock size={12} strokeWidth={3} />
                          <span>
                            {(() => {
                              if (!item.createdAt) return 'Just now';
                              const seconds = Math.floor((Date.now() - item.createdAt.toDate().getTime()) / 1000);
                              if (seconds < 60) return `${seconds} seconds ago`;
                              const minutes = Math.floor(seconds / 60);
                              if (minutes < 60) return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
                              const hours = Math.floor(minutes / 60);
                              if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
                              const days = Math.floor(hours / 24);
                              return `${days} day${days !== 1 ? 's' : ''} ago`;
                            })()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-100 text-center bg-gray-50/30">
              <button className="text-[13px] font-bold text-gray-600 hover:text-brand-blue transition-colors">
                View all notifications
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
