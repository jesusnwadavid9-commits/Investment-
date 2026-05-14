import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Copy, Check, Wallet, Info, AlertTriangle, X } from "lucide-react";
import { useSystemConfig } from "./SystemConfigContext";

export default function DepositForm() {
  const { configs } = useSystemConfig();
  const [selectedMethod, setSelectedMethod] = useState<any>(null);
  const [amount, setAmount] = useState<string>("");
  const [isGenerated, setIsGenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cardDetails, setCardDetails] = useState({ number: "", expiry: "", cvc: "" });

  const activeGateways = configs.gateways.filter(g => g.enabled);

  const handleCopy = () => {
    if (selectedMethod?.address) {
      navigator.clipboard.writeText(selectedMethod.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    const minLimit = selectedMethod?.minLimit || 10;
    if (amount && parseFloat(amount) >= minLimit) {
      setIsGenerated(true);
    }
  };

  return (
    <div className="space-y-8">
      {!isGenerated ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="space-y-4">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Select Payment Method</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
              {activeGateways.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method)}
                  className={`flex flex-col items-center justify-center p-6 rounded-3xl border transition-all ${
                    selectedMethod?.id === method.id 
                      ? "bg-brand-blue/10 border-brand-blue text-white shadow-lg shadow-brand-blue/10" 
                      : "bg-[#0c0d10] border-white/5 text-gray-500 hover:border-white/20"
                  }`}
                >
                  <div className={`w-14 h-14 rounded-full border border-gray-800 flex items-center justify-center bg-[#1a1b20] shadow-sm overflow-hidden p-2 mb-3 ${
                    selectedMethod?.id === method.id ? "ring-2 ring-brand-blue ring-offset-2 ring-offset-[#0c0d10]" : ""
                  }`}>
                    <img src={method.image} alt={method.name} className="w-full h-full object-contain" />
                  </div>
                  <div className="text-sm font-bold">{method.name}</div>
                  <div className="text-[10px] uppercase font-bold tracking-widest opacity-60 mt-1">
                    {method.type === 'automatic' ? 'INSTANT' : 'MANUAL'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Deposit Amount (USD)</label>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-brand-blue transition-colors">
                  <span className="font-bold text-lg">{configs.currencySymbol}</span>
                </div>
                <input
                  type="number"
                  required
                  min={selectedMethod?.minLimit || 10}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-[#0c0d10] border border-white/5 rounded-2xl py-5 pl-12 pr-6 text-white text-xl outline-none focus:border-brand-blue transition-all font-bold placeholder:text-gray-800"
                />
              </div>
              <p className="text-[10px] text-gray-600 font-bold uppercase tracking-wider ml-1 mt-2">
                Minimum deposit: {configs.currencySymbol}{selectedMethod?.minLimit || 10.00} {configs.currency}
              </p>
            </div>

            <button
              type="submit"
              disabled={!selectedMethod || !amount || parseFloat(amount) < (selectedMethod?.minLimit || 10)}
              className="w-full bg-brand-blue text-white py-5 rounded-2xl font-bold hover:glow-blue transition-all disabled:opacity-50 disabled:cursor-not-allowed text-lg shadow-xl shadow-brand-blue/30"
            >
              Continue to {selectedMethod?.type === "automatic" ? "Payment" : "Deposit"}
            </button>
          </form>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-8"
        >
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setIsGenerated(false)}
              className="text-gray-500 hover:text-white font-bold text-xs uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                ←
              </div>
              Back to selection
            </button>
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-bold uppercase tracking-widest">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              {selectedMethod?.type === "automatic" ? "Redirecting..." : "Awaiting Payment"}
            </div>
          </div>

          <div className="bg-[#0c0d10] p-12 rounded-[2rem] border border-white/5 space-y-10">
             <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-xl p-3">
                  <img src={selectedMethod.image} alt={selectedMethod.name} className="w-full h-full object-contain" />
                </div>
                <div>
                  <h4 className="text-xl font-bold">{selectedMethod.name}</h4>
                  <p className="text-gray-500 font-medium text-sm">
                    {selectedMethod.type === 'automatic' 
                      ? "Automatic payment gateway. Instant processing." 
                      : "Manual payment method. Payment will be verified by admin."}
                  </p>
                </div>
              </div>

              {selectedMethod.type === 'manual' ? (
                <>
                  <div className="bg-[#16171a] p-6 rounded-2xl border border-white/5 space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-widest px-1">
                      <span>Amount to pay</span>
                      <span className="text-white">${parseFloat(amount).toLocaleString()} USD</span>
                    </div>
                    <div className="h-[1px] bg-white/5 w-full" />
                    <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-widest px-1">
                      <span>Fee</span>
                      <span className="text-brand-blue">{selectedMethod.charge || '0.00%'}</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="p-10 bg-[#16171a] rounded-2xl border border-dashed border-white/10">
                      <h5 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Payment Instructions</h5>
                      <p className="text-[15px] text-gray-300 leading-loose whitespace-pre-wrap">
                        {selectedMethod.id === 'bank' 
                          ? "Please transfer the money to our bank account:\nBank Name: Global Commerce Bank\nAcc Name: Admin\nAcc Number: 1234567890\nRouting: 0987654321"
                          : selectedMethod.id === 'btc-manual'
                          ? "Please send BTC to the following address:\nAddress: bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh\nNetwork: BTC"
                          : selectedMethod.id === 'usdt-trc20'
                          ? "Please send USDT to the following address:\nAddress: TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t\nNetwork: TRC20"
                          : "Please follow the instructions provided by the admin for this manual payment method."}
                      </p>
                    </div>

                    <div className="space-y-2">
                       <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">Upload Payment Proof</label>
                       <div className="w-full bg-[#16171a] border border-dashed border-white/10 rounded-2xl py-10 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-white/5 transition-all">
                          <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center">
                             <Copy size={20} className="text-gray-500" />
                          </div>
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Select Image or PDF</span>
                       </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-[#16171a] p-10 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center space-y-6">
                   <div className="w-20 h-20 bg-brand-blue/20 rounded-full flex items-center justify-center animate-pulse">
                      <Wallet size={40} className="text-brand-blue" />
                   </div>
                   <div>
                      <h4 className="text-lg font-bold text-white">Redirecting to {selectedMethod.name}</h4>
                      <p className="text-gray-500 text-sm mt-1">Please do not close this window while we process your request.</p>
                   </div>
                   <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-1/2 h-full bg-brand-blue shadow-[0_0_15px_rgba(99,102,241,0.5)]"
                      />
                   </div>
                </div>
              )}

            <div className="p-4 bg-amber-500/10 rounded-2xl border border-amber-500/20 flex gap-4">
              <AlertTriangle className="text-amber-500 shrink-0" size={20} />
              <p className="text-xs text-amber-200/70 font-medium leading-relaxed">
                {selectedMethod?.type === "automatic" 
                  ? "Your payment is processed through a secure international gateway. We do not store your credentials on our servers." 
                  : "Manual payments may take up to 24 hours to be verified. Please ensure the payment proof is clearly legible."}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button className="flex-1 bg-brand-blue text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-brand-blue/20 flex items-center justify-center gap-2">
              <Check size={18} />
              {selectedMethod?.type === "automatic" ? "Proceed to Payment" : "Verify Payment"}
            </button>
            <button 
              onClick={() => setIsGenerated(false)}
              className="flex-1 bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 border border-white/10"
            >
              <X size={18} />
              Cancel Deposit
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
