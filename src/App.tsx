import { HashRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Stats from "./components/Stats";
import Features from "./components/Features";
import MarketTable from "./components/MarketTable";
import HowToInvest from "./components/HowToInvest";
import InvestmentPlans from "./components/InvestmentPlans";
import PoweringTrades from "./components/PoweringTrades";
import DashboardShowcase from "./components/DashboardShowcase";
import Testimonials from "./components/Testimonials";
import WithdrawalProof from "./components/WithdrawalProof";
import TransactionNotification from "./components/TransactionNotification";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import AuthPage from "./components/AuthPage";
import UserDashboard from "./components/UserDashboard";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";
import DepositPage from "./pages/DepositPage";
import VerifyEmailPage from "./components/VerifyEmailPage";
import { SystemConfigProvider } from "./components/SystemConfigContext";
import { motion, useScroll, useSpring, AnimatePresence } from "motion/react";
import React, { useState, useEffect } from "react";
import { auth, db } from "./lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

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

function AdminRoute({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }
      try {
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
        setIsAdmin(adminDoc.exists() || isBootstrapAdmin);
      } catch (err) {
        console.error("Admin check failed:", err);
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#0c0d38] flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-brand-blue/20 border-t-brand-blue rounded-full animate-spin" />
    </div>
  );
  return isAdmin ? <>{children}</> : <Navigate to="/admin" />;
}

export default function App() {
  const [showAuth, setShowAuth] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("login") === "true";
  });
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("login") === "true") {
      setShowAuth(true);
      // Clean up the URL parameter without reloading the page
      const newUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0c0d10] flex items-center justify-center">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-16 h-16 bg-brand-blue rounded-2xl"
        />
      </div>
    );
  }

  return (
    <SystemConfigProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={
            <div className="relative selection:bg-brand-blue/30 overflow-x-hidden animate-fade-in">
              {showAuth ? (
                <AuthPage 
                  onBack={() => setShowAuth(false)} 
                  onSuccess={() => setShowAuth(false)} 
                />
              ) : (
                <>
                  <motion.div
                    className="fixed top-0 left-0 right-0 h-1 bg-brand-blue z-[60] origin-left"
                    style={{ scaleX }}
                  />
                  <Navbar onAuthClick={() => setShowAuth(true)} user={user} />
                  <main>
                    <Hero onAuthClick={() => setShowAuth(true)} user={user} />
                    <Stats />
                    <div className="max-w-7xl mx-auto px-6">
                      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    </div>
                    <Features />
                    <MarketTable />
                    <WithdrawalProof />
                    <HowToInvest />
                    <InvestmentPlans onAuthClick={() => setShowAuth(true)} user={user} />
                    <PoweringTrades />
                    <DashboardShowcase />
                    <Testimonials />
                    <FAQ />
                  </main>
                  <Footer />
                  <TransactionNotification />
                </>
              )}
              <div className="fixed inset-0 pointer-events-none -z-20">
                <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-brand-blue/5 rounded-full blur-[100px]" />
                <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] bg-brand-blue/5 rounded-full blur-[120px]" />
              </div>
            </div>
          } />

          <Route path="/home" element={<Navigate to="/" />} />

          <Route path="/login" element={
            user && user.emailVerified ? <Navigate to="/dashboard" /> : (
              <div className="relative selection:bg-brand-blue/30 overflow-x-hidden animate-fade-in">
                <AuthPage 
                  onBack={() => window.location.href = "/#/"} 
                  onSuccess={() => window.location.href = "/#/dashboard"} 
                  defaultLogin={true}
                />
                <div className="fixed inset-0 pointer-events-none -z-20">
                  <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-brand-blue/5 rounded-full blur-[100px]" />
                  <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] bg-brand-blue/5 rounded-full blur-[120px]" />
                </div>
              </div>
            )
          } />

          <Route path="/register" element={
            user && user.emailVerified ? <Navigate to="/dashboard" /> : (
              <div className="relative selection:bg-brand-blue/30 overflow-x-hidden animate-fade-in">
                <AuthPage 
                  onBack={() => window.location.href = "/#/"} 
                  onSuccess={() => window.location.href = "/#/dashboard"} 
                  defaultLogin={false}
                />
                <div className="fixed inset-0 pointer-events-none -z-20">
                  <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-brand-blue/5 rounded-full blur-[100px]" />
                  <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] bg-brand-blue/5 rounded-full blur-[120px]" />
                </div>
              </div>
            )
          } />
          
          <Route path="/dashboard" element={
            user && user.emailVerified ? <UserDashboard onLogout={() => setUser(null)} /> : <Navigate to="/" />
          } />

          <Route path="/deposit" element={
            user && user.emailVerified ? <DepositPage /> : <Navigate to="/" />
          } />

          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/auth-action" element={<VerifyEmailPage />} />

          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </HashRouter>
    </SystemConfigProvider>
  );
}

