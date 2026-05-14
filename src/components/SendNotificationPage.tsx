import { useState, useEffect } from "react";
import { Mail, Send, User, ArrowLeft, Search } from "lucide-react";
import { collection, getDocs, addDoc, serverTimestamp, query, limit } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useSystemConfig } from "./SystemConfigContext";

export default function SendNotificationPage({ onBack }: { onBack: () => void }) {
  const { configs } = useSystemConfig();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersSnap = await getDocs(query(collection(db, "users"), limit(100)));
        setUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, []);

  const handleSend = async () => {
    if (!selectedUserId) {
      alert("Please select a user");
      return;
    }
    if (!subject || !message) {
      alert("Please enter subject and message");
      return;
    }

    setSending(true);
    try {
      const targetUser = users.find(u => u.id === selectedUserId);
      if (!targetUser) throw new Error("User not found");

      let finalMessage = configs.emailBody;
      
      // Simple string replacement for template tags
      finalMessage = finalMessage.replace(/{{fullname}}/g, targetUser.displayName || 'User');
      finalMessage = finalMessage.replace(/{{username}}/g, targetUser.username || targetUser.email?.split('@')[0] || 'User');
      finalMessage = finalMessage.replace(/{{message}}/g, message);
      finalMessage = finalMessage.replace(/{{site_name}}/g, configs.siteName);
      finalMessage = finalMessage.replace(/{{site_currency}}/g, configs.currency);
      finalMessage = finalMessage.replace(/{{currency_symbol}}/g, configs.currencySymbol);
      
      await addDoc(collection(db, `users/${selectedUserId}/notifications`), {
        type: 'email',
        subject,
        message: finalMessage,
        originalMessage: message,
        fromName: configs.emailFromName,
        fromEmail: configs.emailFromEmail,
        status: 'sent',
        createdAt: serverTimestamp()
      });
      
      alert(`Notification sent to ${targetUser.displayName || targetUser.email} successfully!`);
      setSubject("");
      setMessage("");
    } catch (error) {
      console.error("Error sending notification:", error);
      alert("Failed to send notification");
    } finally {
      setSending(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.username?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pb-10 bg-[#f1f3f7] min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-brand-blue text-brand-blue rounded-md font-bold text-sm hover:bg-brand-blue hover:text-white transition-all shadow-sm group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            Back
          </button>
          <h2 className="text-[26px] font-bold text-[#344161] tracking-tight">Send Notification</h2>
        </div>
      </div>

      <div className="bg-white rounded-[10px] p-8 shadow-sm border border-gray-100 max-w-4xl">
        <div className="flex items-center gap-4 mb-10 p-6 bg-brand-blue/5 border border-brand-blue/10 rounded-xl">
           <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-brand-blue shadow-md border border-brand-blue/10">
              <Mail size={24} />
           </div>
           <div>
              <h4 className="text-lg font-bold text-[#344161]">Single User Message</h4>
              <p className="text-sm text-[#8d99ae] font-medium leading-relaxed">Select a user below to send a customized notification using your Global Email Template.</p>
           </div>
        </div>

        <div className="space-y-8">
           <div className="space-y-3">
              <label className="text-sm font-bold text-[#344161]">Select User <span className="text-red-500">*</span></label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text"
                  placeholder="Search user by name or email..."
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 rounded-t-xl border border-gray-100 outline-none focus:border-brand-blue transition-all font-medium"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="max-h-[200px] overflow-y-auto border border-t-0 border-gray-100 rounded-b-xl bg-gray-50/50 shadow-inner">
                {loadingUsers ? (
                  <div className="p-4 text-center text-gray-400 text-sm italic">Loading users...</div>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map(user => (
                    <button
                      key={user.id}
                      onClick={() => {
                        setSelectedUserId(user.id);
                        setSearchQuery(user.displayName || user.email || user.username || 'User');
                      }}
                      className={`w-full text-left px-4 py-3 border-b border-gray-50 hover:bg-brand-blue/5 transition-colors flex items-center justify-between ${selectedUserId === user.id ? 'bg-brand-blue/10' : ''}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-blue/10 flex items-center justify-center text-brand-blue">
                          <User size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#344161]">{user.displayName || user.username || 'Anonymous User'}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>
                      {selectedUserId === user.id && <div className="w-2 h-2 rounded-full bg-brand-blue" />}
                    </button>
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-400 text-sm italic">No users found</div>
                )}
              </div>
           </div>

           <div className="space-y-3">
              <label className="text-sm font-bold text-[#344161]">Subject <span className="text-red-500">*</span></label>
              <input 
                className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue transition-all font-medium" 
                placeholder="Enter email subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
           </div>

           <div className="space-y-3">
              <label className="text-sm font-bold text-[#344161]">Message body <span className="text-red-500">*</span></label>
              <textarea 
                className="w-full p-6 bg-gray-50 rounded-xl border border-gray-100 outline-none focus:border-brand-blue transition-all min-h-[250px] leading-relaxed" 
                placeholder="Write your message here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <p className="text-xs text-gray-400 italic font-medium">This content will replace the {"{{message}}"} tag in your global template.</p>
           </div>

           <button 
             onClick={handleSend}
             disabled={sending || !selectedUserId}
             className="w-full flex items-center justify-center gap-3 bg-brand-blue text-white px-8 py-5 rounded-xl font-black text-sm uppercase tracking-widest hover:shadow-xl transition-all shadow-lg shadow-brand-blue/20 disabled:opacity-50 disabled:grayscale"
           >
             {sending ? (
               <>
                 <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                 Sending...
               </>
             ) : (
               <>
                 <Send size={20} />
                 Send Notification
               </>
             )}
           </button>
        </div>
      </div>
    </div>
  );
}
