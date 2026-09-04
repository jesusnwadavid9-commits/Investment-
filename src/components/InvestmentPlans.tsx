import React from "react";
import { motion } from "motion/react";
import { CheckCircle2, TrendingUp, Zap, Crown, Rocket } from "lucide-react";

interface Plan {
  id: string;
  name: string;
  icon: React.ReactNode;
  minDeposit: string;
  roi: string;
  period: string;
  features: string[];
  recommended?: boolean;
}

const plans: Plan[] = [
  {
    id: "basic",
    name: "Basic Plan",
    icon: <Zap className="w-6 h-6 text-brand-blue" />,
    minDeposit: "$100",
    roi: "5%",
    period: "Weekly",
    features: ["Standard Support", "Manual Withdrawals", "Basic Market Analysis"],
  },
  {
    id: "pro",
    name: "Professional Plan",
    icon: <TrendingUp className="w-6 h-6 text-brand-blue" />,
    minDeposit: "$1,000",
    roi: "12%",
    period: "Weekly",
    features: ["Priority Support", "Automated Withdrawals", "Personal Manager", "Advanced Market Analysis"],
    recommended: true,
  },
  {
    id: "premium",
    name: "Premium Plan",
    icon: <Crown className="w-6 h-6 text-brand-blue" />,
    minDeposit: "$5,000",
    roi: "20%",
    period: "Weekly",
    features: ["24/7 Premium Support", "Instant Withdrawals", "Senior Account Executive", "Exclusive Signals"],
  },
  {
    id: "vip",
    name: "VIP Elite Plan",
    icon: <Rocket className="w-6 h-6 text-brand-blue" />,
    minDeposit: "$10,000",
    roi: "35%",
    period: "Weekly",
    features: ["Direct Line to Head of Trading", "Unlimited Instant Withdrawals", "Bespoke Portfolio Management", "Early Access"],
  }
];

interface InvestmentPlansProps {
  onAuthClick?: () => void;
  user?: any;
}

export default function InvestmentPlans({ onAuthClick, user }: InvestmentPlansProps) {
  return (
    <section className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Investment Plans</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Choose a plan that fits your trading style and start growing your portfolio with AI-powered insights.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`relative group glass rounded-[2.5rem] p-8 flex flex-col border border-white/5 transition-all hover:scale-[1.02] hover:border-brand-blue/30 ${
                plan.recommended ? "ring-2 ring-brand-blue/50 bg-brand-blue/5 shadow-[0_0_40px_rgba(37,99,235,0.1)]" : ""
              }`}
            >
              {plan.recommended && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-blue text-white text-xs font-bold px-4 py-1 rounded-full uppercase tracking-widest shadow-lg">
                  Most Popular
                </div>
              )}

              <div className="flex items-center gap-3 mb-6">
                <div className={`p-3 rounded-2xl ${plan.recommended ? "bg-brand-blue/20" : "bg-white/5"}`}>
                  {plan.icon}
                </div>
                <h3 className="text-xl font-bold">{plan.name}</h3>
              </div>

              <div className="mb-8">
                <div className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-2">Minimum Deposit</div>
                <div className="text-4xl font-bold mb-4">{plan.minDeposit}</div>
                
                <div className="glass bg-white/5 rounded-2xl p-4 border border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm">Profit Return</span>
                    <span className="text-brand-blue font-bold text-lg">{plan.roi}</span>
                  </div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-widest mt-1">ROI {plan.period}</div>
                </div>
              </div>

              <div className="flex-1 space-y-4 mb-10">
                {plan.features.map((feature, j) => (
                  <div key={j} className="flex items-center gap-3 text-sm text-gray-400">
                    <CheckCircle2 className="w-4 h-4 text-brand-blue flex-shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => {
                  if (user && user.emailVerified) {
                    window.location.href = "/#/dashboard";
                  } else if (onAuthClick) {
                    onAuthClick();
                  }
                }}
                className={`w-full py-4 rounded-2xl font-bold transition-all cursor-pointer ${
                  plan.recommended 
                    ? "bg-brand-blue hover:bg-brand-blue/90 text-white shadow-lg shadow-brand-blue/20" 
                    : "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                }`}
              >
                {user && user.emailVerified ? "Invest in Dashboard" : "Get Started"}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
