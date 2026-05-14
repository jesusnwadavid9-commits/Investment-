import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowLeft, Wallet } from "lucide-react";
import DepositForm from "../components/DepositForm";

export default function DepositPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0c0d10] text-white">
      {/* Header */}
      <header className="sticky top-0 z-[200] bg-[#0c0d10]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors font-bold text-sm uppercase tracking-widest"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
              <ArrowLeft size={18} />
            </div>
            Back to Dashboard
          </button>
          
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-brand-blue/20">
               A
             </div>
             <span className="hidden sm:inline font-bold tracking-tight">AITrade</span>
          </div>
        </div>
      </header>

      <main className="p-6 md:p-10 max-w-full mx-auto px-4 sm:px-10 lg:px-20 py-16">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#16171a] rounded-[2.5rem] border border-white/5 p-8 md:p-16 shadow-2xl relative overflow-hidden"
        >
          <div className="relative z-10">
            <div className="max-w-[1400px] mx-auto">
              <div className="text-center mb-12">
                <div className="w-20 h-20 bg-brand-blue/10 text-brand-blue rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl border border-brand-blue/20">
                  <Wallet size={40} />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">Deposit Funds</h1>
                <p className="text-gray-500 font-medium max-w-md mx-auto leading-relaxed">
                  Select your preferred cryptocurrency and enter the amount you wish to deposit into your secure trading wallet.
                </p>
              </div>
              
              <DepositForm />
            </div>
          </div>
          
          {/* Decorative side graphics */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-blue/5 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />
        </motion.div>

        <div className="mt-12 text-center">
          <p className="text-gray-600 text-sm font-medium">
            Need help? Contact our <span className="text-brand-blue cursor-pointer hover:underline">24/7 support team</span>
          </p>
        </div>
      </main>

      {/* Global Background Elements */}
      <div className="fixed inset-0 pointer-events-none -z-20">
        <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] bg-brand-blue/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] bg-brand-blue/5 rounded-full blur-[120px]" />
      </div>
    </div>
  );
}
