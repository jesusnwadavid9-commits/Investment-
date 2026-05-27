import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Loader2, 
  AlertCircle, 
  CheckCircle2,
  ChevronLeft
} from "lucide-react";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut
} from "firebase/auth";
import { 
  doc, 
  setDoc, 
  getDoc,
  serverTimestamp,
  writeBatch
} from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { useSystemConfig } from "./SystemConfigContext";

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

interface AuthPageProps {
  onBack: () => void;
  onSuccess: () => void;
  defaultLogin?: boolean;
}

export default function AuthPage({ onBack, onSuccess, defaultLogin = false }: AuthPageProps) {
  const { configs } = useSystemConfig();
  const [isLogin, setIsLogin] = useState(defaultLogin);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [showVerificationNotice, setShowVerificationNotice] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    const safeUsername = username.trim().toLowerCase();

    try {
      if (isLogin) {
        // Login logic
        try {
          const userCredential = await signInWithEmailAndPassword(auth, email, password);
          const currentUser = userCredential.user;

          // Check if user exists in Firestore database
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (!userDoc.exists()) {
            await signOut(auth);
            setError("Your account has been deactivated or deleted by an administrator.");
            return;
          }

          // Check if email is verified
          if (!currentUser.emailVerified) {
            await signOut(auth);
            setShowVerificationNotice(true);
            return;
          }

          setSuccess("Login successful! Redirecting...");
          setTimeout(() => onSuccess(), 1500);
        } catch (err: any) {
          setError("Incorrect credentials. Please check your email and password.");
        }
      } else {
        // Signup logic
        
        // 1. Check if username is already taken
        const usernamePath = `usernames/${safeUsername}`;
        try {
          const usernameDoc = await getDoc(doc(db, "usernames", safeUsername));
          if (usernameDoc.exists()) {
            setError("Username already exists. Please choose another one.");
            setIsLoading(false);
            return;
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, usernamePath);
        }

        // 2. Initial Auth Signup
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Send verification email to user's registered address
        const actionCodeSettings = {
          url: window.location.origin + "/verify-email?redirect=true",
          handleCodeInApp: false,
        };
        await sendEmailVerification(user, actionCodeSettings);

        // 3. Set profile and data
        try {
          await updateProfile(user, { displayName: username });

          const batch = writeBatch(db);
          
          // Reservation
          batch.set(doc(db, "usernames", safeUsername), { uid: user.uid });
          
          // Profile
          batch.set(doc(db, "users", user.uid), {
            uid: user.uid,
            username: username,
            email: email,
            balance: 0,
            totalDeposit: 0,
            totalWithdraw: 0,
            totalProfit: 0,
            totalInvest: 0,
            createdAt: serverTimestamp()
          });

          await batch.commit();

          // Sign out immediately so user must verify first
          await signOut(auth);

          setSuccess("Account created successfully!");
          setTimeout(() => setShowVerificationNotice(true), 1500);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, "signup_batch");
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError("Email already exists. Try logging in.");
      } else if (err.code === 'auth/weak-password') {
        setError("Password should be at least 6 characters.");
      } else if (err.code === 'auth/invalid-email') {
        setError("Please enter a valid email address.");
      } else if (err.code === 'auth/operation-not-allowed') {
        setError("Email/Password sign-in is not enabled in Firebase Console. Please enable it in Authentication > Sign-in method.");
      } else if (err.message && err.message.startsWith('{')) {
        // Handle FirestoreErrorInfo wrapped in Error
        const firestoreError = JSON.parse(err.message);
        setError(`Database Error: ${firestoreError.error}`);
      } else {
        setError(err.message || "An error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess("A password reset link has been sent to your Gmail inbox! Please check your spam/junk folder as well.");
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/user-not-found') {
        setError("This email address is not registered.");
      } else if (err.code === 'auth/invalid-email') {
        setError("Please enter a valid email address.");
      } else {
        setError(err.message || "Failed to send reset link. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (showVerificationNotice) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] bg-[#0c0d10] overflow-y-auto flex flex-col items-center p-6"
      >
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-brand-blue/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-md w-full relative my-auto py-10">
          <div className="bg-[#16171a] p-8 md:p-10 rounded-[2.5rem] border border-white/5 shadow-2xl relative text-center">
            <div className="w-20 h-20 bg-brand-blue/10 text-brand-blue rounded-full flex items-center justify-center mx-auto mb-6 glow-blue">
              <Mail size={40} className="animate-pulse" />
            </div>

            <h2 className="text-3xl font-bold mb-4 tracking-tight text-white">Verify Your Account</h2>
            
            <p className="text-gray-300 font-medium mb-6 leading-relaxed text-sm md:text-base">
              Check your Gmail inbox to verify your account by clicking the link on your mail inbox.
            </p>

            <p className="text-gray-500 text-xs mb-6">
              We have sent a verification email to <span className="text-brand-blue font-semibold">{email || "your email address"}</span>. Once verified, you can sign in to your dashboard.
            </p>

            <div className="bg-white/5 border border-white/5 rounded-2xl p-4 mb-6 text-left space-y-1">
              <span className="text-xs font-bold text-gray-400 tracking-wider font-mono flex items-center gap-1.5">
                💡 NOT SEEING THE EMAIL?
              </span>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Check your <span className="text-brand-blue font-semibold">Spam/Junk</span> folder and mark it as <span className="text-brand-blue font-semibold">"Not spam"</span> to ensure future notifications and alerts land directly in your primary Gmail inbox.
              </p>
            </div>

            <button
              onClick={() => {
                setShowVerificationNotice(false);
                setIsLogin(true);
                setIsForgotPassword(false);
                setEmail("");
                setPassword("");
                setUsername("");
                setError(null);
                setSuccess(null);
              }}
              className="w-full bg-brand-blue text-white py-4 rounded-2xl font-bold hover:bg-brand-blue/90 transition-all text-lg flex items-center justify-center gap-2 group shadow-xl shadow-brand-blue/20"
            >
              Go to Sign In
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="flex justify-center mt-8">
              <Mail size={44} className="text-brand-blue/20 animate-bounce" />
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-[#0c0d10] overflow-y-auto flex flex-col items-center p-6"
    >
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-brand-blue/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-md w-full relative my-auto py-10">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors mb-8 group"
        >
          <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold uppercase tracking-widest text-xs">Back to Home</span>
        </button>

        <div className="bg-[#16171a] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
          {/* Logo */}
          <div className="flex justify-center mb-8">
             <div className="flex items-center gap-2 cursor-pointer" onClick={onBack}>
                <div className="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center glow-blue">
                   <span className="text-white font-bold text-lg">{configs.siteName.charAt(0)}</span>
                </div>
                <span className="text-xl font-bold tracking-tight">{configs.siteName.split(' ')[0]}<span className="text-brand-blue">{configs.siteName.split(' ').slice(1).join(' ').toUpperCase()}</span></span>
             </div>
          </div>

          {/* Header */}
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3 tracking-tight">
              {isForgotPassword 
                ? "Reset Password" 
                : isLogin 
                  ? "Welcome Back" 
                  : "Create Account"}
            </h2>
            <p className="text-gray-500 font-medium text-sm">
              {isForgotPassword 
                ? "Enter your registered email address to receive a secure password reset link on your Gmail." 
                : isLogin 
                  ? "Enter your credentials to access your account" 
                  : configs.userRegistration 
                    ? `Join the most advanced AI-powered trading platform`
                    : "User registration is currently disabled."}
            </p>
          </div>

          <form onSubmit={isForgotPassword ? handleForgotPasswordSubmit : handleAuth} className="space-y-6">
            {isForgotPassword ? (
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-brand-blue transition-colors">
                    <Mail size={18} />
                  </div>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-[#0c0d10] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all font-medium placeholder:text-gray-700"
                  />
                </div>
              </div>
            ) : (
              <>
                <AnimatePresence mode="wait">
                  {!isLogin && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-2"
                    >
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Username</label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-brand-blue transition-colors">
                          <User size={18} />
                        </div>
                        <input 
                          type="text" 
                          required={!isLogin}
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="johndoe"
                          className="w-full bg-[#0c0d10] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all font-medium placeholder:text-gray-700"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Email Address</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-brand-blue transition-colors">
                      <Mail size={18} />
                    </div>
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-[#0c0d10] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all font-medium placeholder:text-gray-700"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Password</label>
                    {isLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotPassword(true);
                          setError(null);
                          setSuccess(null);
                        }}
                        className="text-[11px] text-brand-blue font-bold hover:underline tracking-wide transition-all"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-brand-blue transition-colors">
                      <Lock size={18} />
                    </div>
                    <input 
                      type="password" 
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#0c0d10] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all font-medium placeholder:text-gray-700"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-bold"
                >
                  <AlertCircle size={18} />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success Message */}
            <AnimatePresence>
              {success && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-bold"
                >
                  <CheckCircle2 size={18} />
                  {success}
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              type="submit"
              disabled={isLoading || (!isForgotPassword && !isLogin && !configs.userRegistration)}
              className="w-full bg-brand-blue text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-blue/90 hover:glow-blue transition-all disabled:opacity-50 disabled:cursor-not-allowed group text-lg"
            >
              {isLoading ? (
                <Loader2 size={24} className="animate-spin" />
              ) : (
                <>
                  {isForgotPassword ? "Send Reset Link" : isLogin ? "Sign In" : "Sign Up"}
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-white/5 text-center">
            {isForgotPassword ? (
              <button 
                onClick={() => {
                  setIsForgotPassword(false);
                  setError(null);
                  setSuccess(null);
                }}
                className="text-brand-blue font-bold hover:underline transition-all"
              >
                Back to Sign In
              </button>
            ) : (
              <>
                <p className="text-gray-500 font-bold mb-4 uppercase tracking-widest text-[11px]">
                  {isLogin ? `New to ${configs.siteName}?` : "Already have an account?"}
                </p>
                {(!isLogin || (isLogin && configs.userRegistration)) && (
                  <button 
                    onClick={() => {
                      setIsLogin(!isLogin);
                      setError(null);
                      setSuccess(null);
                    }}
                    className="text-brand-blue font-bold hover:underline transition-all"
                  >
                    {isLogin ? "Create account" : "Log in to your account"}
                  </button>
                )}
                {isLogin && !configs.userRegistration && (
                  <p className="text-xs text-gray-500 italic">Account creation is currently disabled.</p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
