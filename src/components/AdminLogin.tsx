import React, { useState } from "react";
import { motion } from "motion/react";
import { User, Lock, CheckCircle2, ChevronRight, LayoutDashboard, Database, Globe, Key } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../lib/firebase";
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

// ... (keep the handleFirestoreError and enum as is)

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
  throw new Error(JSON.stringify(errInfo));
}

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!isVerified) {
      setError("Please confirm you are not a robot.");
      setLoading(false);
      return;
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      let adminDoc;
      try {
        adminDoc = await getDoc(doc(db, "admins", uid));
      } catch (err: any) {
        if (err.code === 'permission-denied' || err.message?.includes('permissions')) {
          handleFirestoreError(err, OperationType.GET, `admins/${uid}`);
        }
        throw err;
      }
      
      if (adminDoc.exists()) {
        navigate("/admin/dashboard");
      } else {
        await auth.signOut();
        setError(`Unauthorized: Access restricted. Please ensure your UID [${uid}] is added to the "admins" collection in Firestore.`);
      }
    } catch (err: any) {
      setError(err.message || "Failed to login. Please check your credentials.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError("");
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      let adminDoc;
      try {
        adminDoc = await getDoc(doc(db, "admins", user.uid));
      } catch (err: any) {
        if (err.code === 'permission-denied' || err.message?.includes('permissions')) {
          handleFirestoreError(err, OperationType.GET, `admins/${user.uid}`);
        }
        throw err;
      }
      
      const isBootstrapAdmin = user.email === "jesusnwadavid9@gmail.com";
      if (adminDoc.exists() || isBootstrapAdmin) {
        navigate("/admin/dashboard");
      } else {
        await auth.signOut();
        setError(`Unauthorized: Access restricted for ${user.email}.`);
      }
    } catch (err: any) {
      setError(err.message || "Google Login failed.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070b1d] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Remove Blur Blobs */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg z-10"
      >
        {/* Header Card */}
        <div className="bg-brand-blue rounded-t-[2.5rem] p-10 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-white/5 pointer-events-none" />
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md"
          >
            <Database className="text-white" size={32} />
          </motion.div>
          <h1 className="text-3xl font-bold text-white mb-2">Welcome to AITrade</h1>
          <p className="text-white/70 text-sm font-medium tracking-wide">Admin Login to AITrade Dashboard</p>
        </div>

        {/* Form Card */}
        <div className="bg-[#0c0f24] rounded-b-[2.5rem] p-10 shadow-2xl border-x border-b border-white/5">
          <form onSubmit={handleLogin} className="space-y-8">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold text-center">
                {error}
              </div>
            )}

            <div className="space-y-3">
              <label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest flex items-center gap-2">
                <User size={12} className="text-brand-blue" />
                Username or Email <span className="text-red-500">*</span>
              </label>
              <div className="relative group">
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#070b1d] border border-white/5 rounded-2xl p-4 text-white text-sm outline-none focus:border-brand-blue/50 transition-all focus:ring-4 focus:ring-brand-blue/5"
                  placeholder="admin@aitrade.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] uppercase font-bold text-gray-500 tracking-widest flex items-center gap-2">
                  <Lock size={12} className="text-brand-blue" />
                  Password <span className="text-red-500">*</span>
                </label>
                <button type="button" className="text-[10px] font-bold text-brand-blue hover:underline">Forgot Password?</button>
              </div>
              <div className="relative group">
                <input 
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#070b1d] border border-white/5 rounded-2xl p-4 text-white text-sm outline-none focus:border-brand-blue/50 transition-all focus:ring-4 focus:ring-brand-blue/5"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* Captcha Mock */}
            <div 
              onClick={() => setIsVerified(!isVerified)}
              className="bg-[#070b1d] p-4 rounded-2xl border border-white/5 flex items-center justify-between group cursor-pointer hover:border-brand-blue/20 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className={`w-6 h-6 border-2 rounded transition-all flex items-center justify-center ${isVerified ? 'border-emerald-500 bg-emerald-500/10' : 'border-white/10 group-hover:border-brand-blue/40'}`}>
                  <CheckCircle2 className={`text-emerald-500 transition-all ${isVerified ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} size={16} />
                </div>
                <span className="text-gray-400 text-xs font-medium">I'm not a robot</span>
              </div>
              <div className="flex flex-col items-center opacity-40">
                <Globe size={18} className="text-white mb-0.5" />
                <span className="text-[8px] font-bold uppercase tracking-tighter text-white">reCAPTCHA</span>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className={`w-full py-5 text-white rounded-2xl font-bold text-sm tracking-widest uppercase shadow-xl transition-all flex items-center justify-center gap-3 ${
                isVerified ? 'bg-brand-blue shadow-brand-blue/20 hover:scale-[1.02] active:scale-[0.98]' : 'bg-gray-700 cursor-not-allowed opacity-70'
              }`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  LOGIN
                  <ChevronRight size={18} />
                </>
              )}
            </button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/5"></div>
              </div>
              <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
                <span className="bg-[#0c0f24] px-4 text-gray-500">Or Continue With</span>
              </div>
            </div>

            <button 
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-2xl font-bold text-sm tracking-widest uppercase hover:bg-white/10 transition-all flex items-center justify-center gap-3"
            >
              <Globe size={18} className="text-brand-blue" />
              GOOGLE ADMIN LOGIN
            </button>
          </form>
        </div>
        
        <p className="mt-8 text-center text-[10px] font-bold text-gray-500 uppercase tracking-widest">
          &copy; 2026 AI TRADE PLATFORM. ALL RIGHTS RESERVED.
        </p>
      </motion.div>
    </div>
  );
}
