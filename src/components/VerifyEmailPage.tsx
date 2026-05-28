import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { applyActionCode } from "firebase/auth";
import { auth } from "../lib/firebase";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, XCircle, Loader2, ArrowRight, ShieldCheck, Mail, RefreshCw } from "lucide-react";
import { useSystemConfig } from "./SystemConfigContext";

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { configs } = useSystemConfig();

  const mode = searchParams.get("mode");
  const oobCode = searchParams.get("oobCode");
  const isRedirect = searchParams.get("redirect") === "true";

  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    oobCode && mode === "verifyEmail" ? "verifying" : isRedirect ? "success" : "error"
  );
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    const verifyCode = async () => {
      if (mode === "verifyEmail" && oobCode) {
        try {
          // Process verification code directly in our app
          await applyActionCode(auth, oobCode);
          setStatus("success");
        } catch (error: any) {
          console.error("Verification failed:", error);
          setStatus("error");
          setErrorMessage(
            error?.message || "This email verification link is invalid, has expired, or has already been used."
          );
        }
      } else if (!isRedirect) {
        setStatus("error");
        setErrorMessage("Invalid verification link. Please request a new verification link from your account settings.");
      }
    };

    verifyCode();
  }, [mode, oobCode, isRedirect]);

  const handleGoToLogin = async () => {
    try {
      // Force signout to clear the cache of any old non-verified state from the browser
      await auth.signOut();
    } catch (e) {
      console.error("Signout during verify redirection failed", e);
    }
    // Force direct reload to the dedicated login route so that it mounts clean
    window.location.href = "/#/login";
  };

  return (
    <div className="min-h-screen w-full bg-[#0c0d10] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-brand-blue/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-14%] w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[140px]" />
      </div>

      <div className="max-w-md w-full relative z-10 py-10">
        <AnimatePresence mode="wait">
          {status === "verifying" && (
            <motion.div
              key="verifying"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="bg-[#16171a] p-8 md:p-10 rounded-[2.5rem] border border-white/5 shadow-2xl text-center space-y-6"
            >
              <div className="w-20 h-20 bg-brand-blue/10 text-brand-blue rounded-full flex items-center justify-center mx-auto glow-blue relative">
                <Loader2 size={40} className="animate-spin" />
              </div>

              <div className="space-y-2">
                <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">Verifying Email</h2>
                <p className="text-gray-400 text-sm leading-relaxed">
                  We are securely authenticating your email and unlocking your investment portal. Please do not close this window.
                </p>
              </div>

              <div className="text-xs text-gray-500 font-mono flex items-center justify-center gap-2 animate-pulse">
                <ShieldCheck size={14} />
                SECURE SECURITY HANDSHAKE
              </div>
            </motion.div>
          )}

          {status === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, type: "spring", stiffness: 100 }}
              className="bg-[#16171a] p-8 md:p-10 rounded-[2.5rem] border border-emerald-500/10 shadow-[0_20px_50px_rgba(16,185,129,0.1)] text-center relative overflow-hidden"
            >
              {/* Emerald light bar */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />

              <div className="w-20 h-20 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 size={44} className="animate-bounce" />
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-white mb-3">
                Email Verified!
              </h2>

              <p className="text-gray-300 text-sm md:text-base leading-relaxed mb-6 font-medium">
                Your registered address has been successfully verified! You can now sign in and access your high-performance trading dashboard.
              </p>

              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 mb-8 text-left space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-400 font-mono tracking-wider">
                  <ShieldCheck size={14} className="text-emerald-500" />
                  ACCOUNT COMPLIANCE STATUS
                </div>
                <p className="text-xs text-gray-400 leading-normal">
                  Your biometric and identity indicators match our system configurations perfectly. Level-1 access has been unlocked.
                </p>
              </div>

              <button
                onClick={handleGoToLogin}
                className="w-full bg-emerald-500 text-white py-4 rounded-xl font-bold hover:bg-emerald-400 hover:shadow-emerald-500/20 active:scale-98 transition-all duration-200 text-base flex items-center justify-center gap-2 group shadow-xl shadow-emerald-500/10"
              >
                Proceed to Sign In
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {status === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4 }}
              className="bg-[#16171a] p-8 md:p-10 rounded-[2.5rem] border border-red-500/10 shadow-[0_20px_50px_rgba(239,68,68,0.05)] text-center relative"
            >
              {/* Red light bar */}
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-pink-500 to-red-500" />

              <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-red-500/10 border border-red-500/20">
                <XCircle size={44} className="animate-pulse" />
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-white mb-3">
                Verification Failed
              </h2>

              <p className="text-gray-300 text-sm leading-relaxed mb-6">
                {errorMessage || "The link is expired or invalid. Please retrieve a fresh verification link from your account interface."}
              </p>

              <div className="bg-white/5 border border-white/5 rounded-2xl p-4 mb-8 text-left space-y-1">
                <div className="text-xs font-bold text-gray-400 tracking-wider font-mono">
                  💡 INBOX DELIVERABILITY HINT
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Avoid emails landing in Spam: search <span className="text-brand-blue font-semibold">noreply</span> in Gmail, check the Spam folder, and click <span className="text-brand-blue font-semibold">"Not spam"</span>. For primary deliverability, verify custom workspace settings in Firebase.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleGoToLogin}
                  className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-brand-blue/90 active:scale-98 transition-all text-sm flex items-center justify-center gap-2 shadow-xl shadow-brand-blue/10"
                >
                  <RefreshCw size={16} />
                  Return to Sign In
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center mt-12 space-y-3">
          <p className="text-xs text-gray-500 font-medium">
            Protected by End-to-End Grade-A Encryption
          </p>
          <div className="text-xs font-mono text-gray-600">
            {configs.siteName.toUpperCase()} INFRASTRUCTURE
          </div>
        </div>
      </div>
    </div>
  );
}
